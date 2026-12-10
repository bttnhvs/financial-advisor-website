// Lambda belépési pont – a logika: ../handlers/kgfb-reminder.ts
import type { ApiEvent } from '../lib/http';
import { apiDeps } from '../lib/aws';
import { makeKgfbReminder } from '../handlers/kgfb-reminder';

let run: ReturnType<typeof makeKgfbReminder> | undefined;
export const handler = (event: ApiEvent) => (run ??= makeKgfbReminder(apiDeps()))(event);
