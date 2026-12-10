// Lambda belépési pont – a logika: ../handlers/mail-forward.ts
import type { S3Event } from 'aws-lambda';
import { configFromEnv } from '../lib/config';
import { s3RawMail, sesMailer } from '../lib/aws';
import { makeMailForward } from '../handlers/mail-forward';

let run: ReturnType<typeof makeMailForward> | undefined;
export const handler = (event: S3Event) => {
  if (!run) {
    const config = configFromEnv();
    run = makeMailForward({ config, mailer: sesMailer(config.forwardFrom), raw: s3RawMail() });
  }
  return run(event);
};
