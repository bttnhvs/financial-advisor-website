// Lambda belépési pont – a logika: ../handlers/unsubscribe.ts
import type { ApiEvent } from '../lib/http';
import { apiDeps } from '../lib/aws';
import { makeUnsubscribe } from '../handlers/unsubscribe';

let run: ReturnType<typeof makeUnsubscribe> | undefined;
export const handler = (event: ApiEvent) => (run ??= makeUnsubscribe(apiDeps()))(event);
