// Lambda belépési pont – a logika: ../handlers/subscribe.ts
import type { ApiEvent } from '../lib/http';
import { apiDeps } from '../lib/aws';
import { makeSubscribe } from '../handlers/subscribe';

let run: ReturnType<typeof makeSubscribe> | undefined;
export const handler = (event: ApiEvent) => (run ??= makeSubscribe(apiDeps()))(event);
