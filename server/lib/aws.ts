/** A ports.ts interfészeinek AWS-megvalósítása (csak a Lambdákban fut; a tesztek hamisítványt használnak). */
import { randomBytes } from 'node:crypto';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteObjectCommand, GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { CreateScheduleCommand, DeleteScheduleCommand, SchedulerClient } from '@aws-sdk/client-scheduler';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import type { ApiDeps } from './api';
import { configFromEnv } from './config';
import type {
  Mailer,
  NewsletterSubscription,
  RateLimiter,
  RawMailStore,
  ReminderScheduler,
  Subscription,
  SubscriptionStore,
} from './ports';

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Hiányzó környezeti változó: ${name}`);
  return value;
}

let doc: DynamoDBDocumentClient | undefined;
const dynamo = () => (doc ??= DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } }));

/**
 * „Babarczi Balázs <weboldal@…>” → a nem ASCII megjelenítendő nevet a SES csak MIME encoded-word
 * formában fogadja el (=?UTF-8?B?…?=).
 */
export function encodeFrom(from: string): string {
  const m = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(from);
  if (!m || /^[\x20-\x7e]*$/.test(m[1])) return from;
  return `=?UTF-8?B?${Buffer.from(m[1], 'utf8').toString('base64')}?= <${m[2]}>`;
}

export function sesMailer(sender: string): Mailer {
  const ses = new SESv2Client({});
  const from = encodeFrom(sender);
  return {
    async send(m) {
      await ses.send(
        new SendEmailCommand({
          FromEmailAddress: from,
          Destination: { ToAddresses: [m.to] },
          ReplyToAddresses: m.replyTo ? [m.replyTo] : undefined,
          Content: {
            Simple: {
              Subject: { Data: m.subject, Charset: 'UTF-8' },
              Body: { Text: { Data: m.text, Charset: 'UTF-8' } },
              Headers: m.headers ? Object.entries(m.headers).map(([Name, Value]) => ({ Name, Value })) : undefined,
            },
          },
        }),
      );
    },
    async sendRaw(to, raw) {
      await ses.send(new SendEmailCommand({ Destination: { ToAddresses: [to] }, Content: { Raw: { Data: raw } } }));
    },
  };
}

export function dynamoStore(table: string): SubscriptionStore {
  const db = dynamo();
  return {
    async get(pk) {
      const res = await db.send(new GetCommand({ TableName: table, Key: { pk } }));
      return (res.Item as Subscription | undefined) ?? null;
    },
    async getByToken(token) {
      const res = await db.send(
        new QueryCommand({
          TableName: table,
          IndexName: 'byToken',
          KeyConditionExpression: '#t = :t',
          ExpressionAttributeNames: { '#t': 'token' },
          ExpressionAttributeValues: { ':t': token },
          Limit: 1,
        }),
      );
      return (res.Items?.[0] as Subscription | undefined) ?? null;
    },
    async put(item) {
      await db.send(new PutCommand({ TableName: table, Item: item }));
    },
    async confirm(pk, confirmedAt) {
      await db.send(
        new UpdateCommand({
          TableName: table,
          Key: { pk },
          UpdateExpression: 'SET #s = :c, confirmedAt = :at REMOVE #ttl',
          ConditionExpression: 'attribute_exists(pk)',
          ExpressionAttributeNames: { '#s': 'status', '#ttl': 'ttl' },
          ExpressionAttributeValues: { ':c': 'confirmed', ':at': confirmedAt },
        }),
      );
    },
    async delete(pk) {
      await db.send(new DeleteCommand({ TableName: table, Key: { pk } }));
    },
    async confirmedNewsletter() {
      const items: NewsletterSubscription[] = [];
      let start: Record<string, unknown> | undefined;
      do {
        const res = await db.send(
          new ScanCommand({
            TableName: table,
            FilterExpression: 'begins_with(pk, :p) AND #s = :c',
            ExpressionAttributeNames: { '#s': 'status' },
            ExpressionAttributeValues: { ':p': 'newsletter#', ':c': 'confirmed' },
            ExclusiveStartKey: start,
          }),
        );
        items.push(...((res.Items ?? []) as NewsletterSubscription[]));
        start = res.LastEvaluatedKey;
      } while (start);
      return items;
    },
  };
}

/** Fix időablakos számláló: kulcs = művelet + hash-elt IP + óra; a sor TTL-lel törlődik. */
export function dynamoRateLimiter(table: string): RateLimiter {
  const db = dynamo();
  return {
    async hit(key, limit, windowSeconds) {
      const nowSec = Math.floor(Date.now() / 1000);
      const window = Math.floor(nowSec / windowSeconds);
      const res = await db.send(
        new UpdateCommand({
          TableName: table,
          Key: { pk: `${key}#${window}` },
          UpdateExpression: 'ADD #c :one SET #ttl = if_not_exists(#ttl, :exp)',
          ExpressionAttributeNames: { '#c': 'count', '#ttl': 'ttl' },
          ExpressionAttributeValues: { ':one': 1, ':exp': (window + 1) * windowSeconds + 60 },
          ReturnValues: 'UPDATED_NEW',
        }),
      );
      return Number(res.Attributes?.['count'] ?? 0) <= limit;
    },
  };
}

export function eventBridgeScheduler(group: string, targetArn: string, roleArn: string): ReminderScheduler {
  const client = new SchedulerClient({});
  return {
    async create(name, at, payload) {
      await client.send(
        new CreateScheduleCommand({
          Name: name,
          GroupName: group,
          ScheduleExpression: `at(${at.local})`,
          ScheduleExpressionTimezone: at.timeZone,
          FlexibleTimeWindow: { Mode: 'OFF' },
          ActionAfterCompletion: 'DELETE',
          Target: { Arn: targetArn, RoleArn: roleArn, Input: JSON.stringify(payload), RetryPolicy: { MaximumRetryAttempts: 10 } },
        }),
      );
    },
    async delete(name) {
      try {
        await client.send(new DeleteScheduleCommand({ Name: name, GroupName: group }));
      } catch (error) {
        if ((error as { name?: string }).name !== 'ResourceNotFoundException') throw error;
      }
    },
  };
}

export function s3RawMail(): RawMailStore {
  const s3 = new S3Client({});
  return {
    async get(bucket, key) {
      const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      return res.Body!.transformToByteArray();
    },
    async delete(bucket, key) {
      await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
  };
}

/** 128 bites véletlen token, URL-be tehető (22 karakter). */
export function newToken(): string {
  return randomBytes(16).toString('base64url');
}

export function apiDeps(): ApiDeps {
  const config = configFromEnv();
  return {
    config,
    mailer: sesMailer(config.mailFrom),
    store: dynamoStore(env('TABLE_NAME')),
    limiter: dynamoRateLimiter(env('RATE_TABLE_NAME')),
    scheduler: process.env['SCHEDULE_GROUP']
      ? eventBridgeScheduler(env('SCHEDULE_GROUP'), env('KGFB_SEND_ARN'), env('SCHEDULER_ROLE_ARN'))
      : { create: () => Promise.reject(new Error('nincs ütemező')), delete: () => Promise.reject(new Error('nincs ütemező')) },
    now: () => new Date(),
    newToken,
  };
}
