/**
 * eu-central-1 (Frankfurt): minden, ami személyes adatot kezel vagy tárol.
 * - S3 + CloudFront a statikus Angular oldalnak,
 * - API Gateway HTTP API + Lambdák (server/),
 * - DynamoDB (feliratkozások, rate limit), EventBridge Scheduler (KGFB-emlékeztető),
 * - SES: küldés (DKIM, SPF, DMARC) és az info@ címre érkező levelek fogadása + továbbítása.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import cdk from 'aws-cdk-lib';
import apigw from 'aws-cdk-lib/aws-apigatewayv2';
import integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type acm from 'aws-cdk-lib/aws-certificatemanager';
import cloudfront from 'aws-cdk-lib/aws-cloudfront';
import origins from 'aws-cdk-lib/aws-cloudfront-origins';
import dynamodb from 'aws-cdk-lib/aws-dynamodb';
import iam from 'aws-cdk-lib/aws-iam';
import lambda from 'aws-cdk-lib/aws-lambda';
import nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import logs from 'aws-cdk-lib/aws-logs';
import route53 from 'aws-cdk-lib/aws-route53';
import targets from 'aws-cdk-lib/aws-route53-targets';
import s3 from 'aws-cdk-lib/aws-s3';
import s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import s3n from 'aws-cdk-lib/aws-s3-notifications';
import scheduler from 'aws-cdk-lib/aws-scheduler';
import ses from 'aws-cdk-lib/aws-ses';
import sesActions from 'aws-cdk-lib/aws-ses-actions';
import cr from 'aws-cdk-lib/custom-resources';
import type { Construct } from 'constructs';

export interface SiteStackProps extends cdk.StackProps {
  domain: string;
  zone: route53.IHostedZone;
  /** us-east-1-es tanúsítvány (CertStack). */
  certificate: acm.ICertificate;
  /** Balázs Gmail-címe: ide továbbítjuk az info@ címre érkező leveleket. */
  forwardTo: string;
  /** A CloudFront → API Gateway titkos fejléc értéke (és az IP-hash kulcsa). */
  originSecret: string;
  /** A repó gyökere (server/, dist/). */
  repoRoot: string;
}

const SCHEDULE_GROUP = 'babarczibalazs-kgfb';

export class SiteStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: SiteStackProps) {
    super(scope, id, props);
    const { domain, zone, repoRoot } = props;
    const siteUrl = `https://${domain}`;

    // ───────────── Adatok ─────────────
    const subscriptions = new dynamodb.Table(this, 'Subscriptions', {
      partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: 'ttl',
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      // Szándékosan nincs point-in-time recovery: a törölt (leiratkozott) adat ne éljen tovább mentésben.
    });
    subscriptions.addGlobalSecondaryIndex({
      indexName: 'byToken',
      partitionKey: { name: 'token', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    const rateLimits = new dynamodb.Table(this, 'RateLimits', {
      partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: 'ttl',
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // ───────────── E-mail (SES) ─────────────
    // Easy DKIM + saját MAIL FROM aldomain (SPF-illeszkedés); a DNS-rekordokat a CDK hozza létre a zónában.
    const identity = new ses.EmailIdentity(this, 'Domain', {
      identity: ses.Identity.publicHostedZone(zone),
      mailFromDomain: `mail.${domain}`,
    });
    new route53.TxtRecord(this, 'Dmarc', {
      zone,
      recordName: `_dmarc.${domain}`,
      values: ['v=DMARC1; p=quarantine; adkim=r; aspf=r'],
    });
    // Bejövő levelek: info@ → SES receiving (eu-central-1).
    new route53.MxRecord(this, 'Mx', {
      zone,
      values: [{ priority: 10, hostName: `inbound-smtp.${this.region}.amazonaws.com` }],
    });

    /** Csak a saját domainről küldhet (homokozóban a címzettet is ellenőrzi az IAM, ezért identity/*). */
    const sendMail = (fn: lambda.IFunction, raw = false) =>
      fn.addToRolePolicy(
        new iam.PolicyStatement({
          actions: raw ? ['ses:SendEmail', 'ses:SendRawEmail'] : ['ses:SendEmail'],
          resources: [`arn:${this.partition}:ses:${this.region}:${this.account}:identity/*`],
          conditions: { StringLike: { 'ses:FromAddress': `*@${domain}` } },
        }),
      );

    // ───────────── Lambdák ─────────────
    const common: Record<string, string> = {
      SITE_URL: siteUrl,
      MAIL_FROM: `Babarczi Balázs <weboldal@${domain}>`,
      CONTACT_TO: `info@${domain}`,
      FORWARD_FROM: `tovabbitas@${domain}`,
      FORWARD_TO: props.forwardTo,
      ORIGIN_SECRET: props.originSecret,
      TABLE_NAME: subscriptions.tableName,
      RATE_TABLE_NAME: rateLimits.tableName,
    };

    const fn = (name: string, extra: Partial<nodejs.NodejsFunctionProps> = {}) =>
      new nodejs.NodejsFunction(this, `Fn-${name}`, {
        functionName: `babarczibalazs-${name}`,
        entry: join(repoRoot, 'server', 'lambda', `${name}.ts`),
        projectRoot: repoRoot,
        depsLockFilePath: join(repoRoot, 'package-lock.json'),
        runtime: lambda.Runtime.NODEJS_24_X,
        architecture: lambda.Architecture.ARM_64,
        memorySize: 256,
        timeout: cdk.Duration.seconds(10),
        environment: common,
        // A naplóba csak hibakód kerül (server/lib/api.ts), és az is csak 2 hétig marad.
        logGroup: new logs.LogGroup(this, `Logs-${name}`, {
          logGroupName: `/aws/lambda/babarczibalazs-${name}`,
          retention: logs.RetentionDays.TWO_WEEKS,
          removalPolicy: cdk.RemovalPolicy.DESTROY,
        }),
        bundling: { minify: true, sourceMap: false, target: 'node24', format: nodejs.OutputFormat.ESM },
        ...extra,
      });

    /** Pontosan a szükséges DynamoDB-műveletek (least privilege). */
    const ddb = (f: lambda.IFunction, table: dynamodb.ITable, actions: string[], index = false) =>
      f.addToRolePolicy(
        new iam.PolicyStatement({
          actions: actions.map((a) => `dynamodb:${a}`),
          resources: index ? [table.tableArn, `${table.tableArn}/index/byToken`] : [table.tableArn],
        }),
      );

    const contact = fn('contact');
    const subscribe = fn('subscribe');
    const kgfbReminder = fn('kgfb-reminder');
    const kgfbSend = fn('kgfb-send');
    const confirm = fn('confirm');
    const unsubscribe = fn('unsubscribe');
    const newsletterSend = fn('newsletter-send', { timeout: cdk.Duration.minutes(15) });

    for (const f of [contact, subscribe, kgfbReminder, confirm, unsubscribe]) ddb(f, rateLimits, ['UpdateItem']);
    for (const f of [contact, subscribe, kgfbReminder, kgfbSend, newsletterSend]) sendMail(f);
    ddb(subscribe, subscriptions, ['GetItem', 'PutItem']);
    ddb(kgfbReminder, subscriptions, ['PutItem']);
    ddb(confirm, subscriptions, ['Query', 'UpdateItem'], true);
    ddb(unsubscribe, subscriptions, ['Query', 'DeleteItem'], true);
    ddb(kgfbSend, subscriptions, ['GetItem', 'DeleteItem']);
    ddb(newsletterSend, subscriptions, ['Scan']);

    // KGFB-emlékeztető ütemezése: a Scheduler a saját szerepkörével hívja a kgfb-send Lambdát.
    new scheduler.CfnScheduleGroup(this, 'KgfbSchedules', { name: SCHEDULE_GROUP });
    const schedulerRole = new iam.Role(this, 'SchedulerRole', {
      assumedBy: new iam.ServicePrincipal('scheduler.amazonaws.com', {
        conditions: { StringEquals: { 'aws:SourceAccount': this.account } },
      }),
    });
    kgfbSend.grantInvoke(schedulerRole);
    const scheduleArn = `arn:${this.partition}:scheduler:${this.region}:${this.account}:schedule/${SCHEDULE_GROUP}/*`;
    confirm.addToRolePolicy(new iam.PolicyStatement({ actions: ['scheduler:CreateSchedule'], resources: [scheduleArn] }));
    confirm.addToRolePolicy(new iam.PolicyStatement({ actions: ['iam:PassRole'], resources: [schedulerRole.roleArn] }));
    unsubscribe.addToRolePolicy(new iam.PolicyStatement({ actions: ['scheduler:DeleteSchedule'], resources: [scheduleArn] }));
    for (const f of [confirm, unsubscribe]) {
      f.addEnvironment('SCHEDULE_GROUP', SCHEDULE_GROUP);
      f.addEnvironment('KGFB_SEND_ARN', kgfbSend.functionArn);
      f.addEnvironment('SCHEDULER_ROLE_ARN', schedulerRole.roleArn);
    }

    // ───────────── Bejövő levelek: info@ → S3 → mail-forward → Gmail ─────────────
    const inbox = new s3.Bucket(this, 'Inbox', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      // Továbbítás után a Lambda törli; ha az elakad, legkésőbb 7 nap múlva magától törlődik.
      lifecycleRules: [{ expiration: cdk.Duration.days(7) }],
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });
    const mailForward = fn('mail-forward', { memorySize: 512, timeout: cdk.Duration.seconds(60) });
    inbox.grantRead(mailForward, 'bejovo/*');
    inbox.grantDelete(mailForward, 'bejovo/*');
    sendMail(mailForward, true);
    inbox.addEventNotification(s3.EventType.OBJECT_CREATED, new s3n.LambdaDestination(mailForward), { prefix: 'bejovo/' });

    const ruleSet = new ses.ReceiptRuleSet(this, 'InboundRules', {
      rules: [
        {
          recipients: [`info@${domain}`],
          scanEnabled: true, // spam- és vírusszűrés (X-SES-*-Verdict fejlécek)
          actions: [new sesActions.S3({ bucket: inbox, objectKeyPrefix: 'bejovo/' })],
        },
      ],
    });
    // Régiónként csak egy aktív szabálykészlet lehet: ezt kapcsoljuk be.
    new cr.AwsCustomResource(this, 'ActivateInboundRules', {
      onUpdate: {
        service: 'SES',
        action: 'setActiveReceiptRuleSet',
        parameters: { RuleSetName: ruleSet.receiptRuleSetName },
        physicalResourceId: cr.PhysicalResourceId.of('active-receipt-rule-set'),
      },
      onDelete: { service: 'SES', action: 'setActiveReceiptRuleSet', parameters: {} },
      policy: cr.AwsCustomResourcePolicy.fromStatements([
        new iam.PolicyStatement({ actions: ['ses:SetActiveReceiptRuleSet'], resources: ['*'] }),
      ]),
      installLatestAwsSdk: false,
    });

    // ───────────── API ─────────────
    const api = new apigw.HttpApi(this, 'Api', { apiName: 'babarczibalazs', createDefaultStage: false });
    new apigw.HttpStage(this, 'ApiStage', {
      httpApi: api,
      stageName: '$default',
      autoDeploy: true,
      // Globális fék a Lambdák előtt (az IP-nkénti limit a Lambdában van).
      throttle: { rateLimit: 10, burstLimit: 20 },
    });
    const routes: [string, lambda.IFunction][] = [
      ['/api/contact', contact],
      ['/api/subscribe', subscribe],
      ['/api/kgfb', kgfbReminder],
      ['/api/confirm', confirm],
      ['/api/unsubscribe', unsubscribe],
    ];
    for (const [path, handler] of routes) {
      api.addRoutes({
        path,
        methods: [apigw.HttpMethod.POST],
        integration: new integrations.HttpLambdaIntegration(`Int${path.replace(/\W/g, '')}`, handler),
      });
    }

    // ───────────── Statikus oldal: S3 + CloudFront ─────────────
    const siteBucket = new s3.Bucket(this, 'Site', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // Tiszta URL-ek (/hitel → /hitel/index.html) és www → apex átirányítás.
    const rewrite = new cloudfront.Function(this, 'Rewrite', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var req = event.request;
  var host = req.headers.host && req.headers.host.value;
  if (host === 'www.${domain}') {
    return { statusCode: 301, statusDescription: 'Moved Permanently',
      headers: { location: { value: 'https://${domain}' + req.uri } } };
  }
  if (req.uri.endsWith('/')) req.uri += 'index.html';
  else if (!req.uri.split('/').pop().includes('.')) req.uri += '/index.html';
  return req;
}`),
    });

    const securityHeaders = new cloudfront.ResponseHeadersPolicy(this, 'SecurityHeaders', {
      securityHeadersBehavior: {
        strictTransportSecurity: { accessControlMaxAge: cdk.Duration.days(730), includeSubdomains: true, override: true },
        contentTypeOptions: { override: true },
        frameOptions: { frameOption: cloudfront.HeadersFrameOption.DENY, override: true },
        referrerPolicy: { referrerPolicy: cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN, override: true },
      },
      customHeadersBehavior: {
        customHeaders: [{ header: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()', override: true }],
      },
    });

    // Az API-nak csak a valódi látogatói IP (CloudFront-Viewer-Address) és a Content-Type kell – süti, egyéb fejléc nem.
    const apiRequests = new cloudfront.OriginRequestPolicy(this, 'ApiRequests', {
      headerBehavior: cloudfront.OriginRequestHeaderBehavior.allowList('CloudFront-Viewer-Address', 'Content-Type'),
      queryStringBehavior: cloudfront.OriginRequestQueryStringBehavior.all(),
      cookieBehavior: cloudfront.OriginRequestCookieBehavior.none(),
    });

    const distribution = new cloudfront.Distribution(this, 'Cdn', {
      domainNames: [domain, `www.${domain}`],
      certificate: props.certificate,
      minimumProtocolVersion: cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(siteBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        responseHeadersPolicy: securityHeaders,
        functionAssociations: [{ function: rewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
      },
      additionalBehaviors: {
        '/api/*': {
          origin: new origins.HttpOrigin(`${api.apiId}.execute-api.${this.region}.amazonaws.com`, {
            customHeaders: { 'x-origin-verify': props.originSecret },
          }),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.HTTPS_ONLY,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          originRequestPolicy: apiRequests,
          responseHeadersPolicy: securityHeaders,
        },
      },
      // Nem létező oldal: az S3 (OAC, listázás nélkül) 403-at ad → főoldal 404-es státusszal (az Angular „**” route-ja kezeli).
      // Az API ezért sosem ad 403-at (server/lib/http.ts).
      errorResponses: [
        { httpStatus: 403, responseHttpStatus: 404, responsePagePath: '/index.html', ttl: cdk.Duration.minutes(5) },
      ],
    });

    for (const recordName of [domain, `www.${domain}`]) {
      const target = route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(distribution));
      new route53.ARecord(this, `A-${recordName}`, { zone, recordName, target });
      new route53.AaaaRecord(this, `AAAA-${recordName}`, { zone, recordName, target });
    }

    // A buildelt oldal feltöltése (npm run build után). Gyorsítótár: hash-elt fájlok 1 év, képek 30 nap, HTML mindig friss.
    const dist = join(repoRoot, 'dist', 'babarczi-balazs', 'browser');
    if (existsSync(dist)) {
      const upload = (id: string, include: string[], cacheControl: string, invalidate = false) =>
        new s3deploy.BucketDeployment(this, id, {
          sources: [s3deploy.Source.asset(dist)],
          destinationBucket: siteBucket,
          exclude: ['*'],
          include,
          prune: false,
          memoryLimit: 512,
          cacheControl: [s3deploy.CacheControl.fromString(cacheControl)],
          ...(invalidate ? { distribution, distributionPaths: ['/*'] } : {}),
        });
      const assets = upload('UploadAssets', ['*.js', '*.css', 'media/*', 'fonts/*'], 'public, max-age=31536000, immutable');
      const images = upload('UploadImages', ['images/*'], 'public, max-age=2592000');
      // A HTML az utolsó: mire az új oldal kimegy, a hivatkozott fájlok már fent vannak.
      const pages = upload('UploadPages', ['*.html', '*.xml', '*.txt', '*.ico', '*.svg', '*.png', '*.webmanifest'], 'no-cache', true);
      pages.node.addDependency(assets, images);
    } else {
      cdk.Annotations.of(this).addWarning(`Nincs build (${dist}) – az oldal feltöltése kimarad. Előbb: npm run build`);
    }

    new cdk.CfnOutput(this, 'Url', { value: siteUrl });
    new cdk.CfnOutput(this, 'CloudFrontDomain', { value: distribution.distributionDomainName });
    new cdk.CfnOutput(this, 'NewsletterSendFunction', { value: newsletterSend.functionName });
    new cdk.CfnOutput(this, 'SesIdentity', { value: identity.emailIdentityName });
  }
}
