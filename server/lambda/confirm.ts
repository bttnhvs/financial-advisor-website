// Lambda belépési pont – a logika: ../handlers/confirm.ts
import type { ApiEvent } from '../lib/http';
import { apiDeps } from '../lib/aws';
import { makeConfirm } from '../handlers/confirm';

let run: ReturnType<typeof makeConfirm> | undefined;
export const handler = (event: ApiEvent) => (run ??= makeConfirm(apiDeps()))(event);
