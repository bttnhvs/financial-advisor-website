// Cloudflare Pages Function: POST /api/subscribe (hírlevél, KGFB-emlékeztető → Brevo).
// A logika és a tesztek: server/subscribe.ts. Beállítás: functions/README.md.
import { handleSubscribe, type Env } from '../../server/subscribe.ts';

export const onRequestPost = (context: { request: Request; env: Env }): Promise<Response> =>
  handleSubscribe(context.request, context.env);
