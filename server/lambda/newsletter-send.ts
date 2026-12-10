// Lambda belépési pont – a logika: ../handlers/newsletter-send.ts
import { configFromEnv } from '../lib/config';
import { dynamoStore, sesMailer } from '../lib/aws';
import { makeNewsletterSend } from '../handlers/newsletter-send';

let run: ReturnType<typeof makeNewsletterSend> | undefined;
export const handler = (event: Record<string, unknown>) => {
  if (!run) {
    const config = configFromEnv();
    run = makeNewsletterSend({
      config,
      mailer: sesMailer(config.mailFrom),
      store: dynamoStore(process.env['TABLE_NAME']!),
      pause: () => new Promise((resolve) => setTimeout(resolve, 100)), // ~10 levél/mp, a SES-keret alatt
    });
  }
  return run(event);
};
