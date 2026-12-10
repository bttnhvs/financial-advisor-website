// Lambda belépési pont – a logika: ../handlers/contact.ts
import type { ApiEvent } from '../lib/http';
import { apiDeps } from '../lib/aws';
import { makeContact } from '../handlers/contact';

let run: ReturnType<typeof makeContact> | undefined;
export const handler = (event: ApiEvent) => (run ??= makeContact(apiDeps()))(event);
