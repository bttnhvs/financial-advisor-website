// Lambda belépési pont – a logika: ../handlers/kgfb-send.ts
import { configFromEnv } from '../lib/config';
import { dynamoStore, sesMailer } from '../lib/aws';
import { makeKgfbSend } from '../handlers/kgfb-send';

let run: ReturnType<typeof makeKgfbSend> | undefined;
export const handler = (event: { pk?: unknown }) => {
  if (!run) {
    const config = configFromEnv();
    run = makeKgfbSend({ config, mailer: sesMailer(config.mailFrom), store: dynamoStore(process.env['TABLE_NAME']!) });
  }
  return run(event);
};
