// Futtatás: npm run test:server (Node beépített tesztfuttatója, TypeScript-típusok lecsupaszításával).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { handleSubscribe, parseBody, type Env } from './subscribe.ts';

const env: Env = {
  BREVO_API_KEY: 'brevo-key',
  TURNSTILE_SECRET_KEY: 'ts-secret',
  BREVO_LIST_NEWSLETTER: '3',
  BREVO_LIST_KGFB: '7',
  BREVO_DOI_TEMPLATE_ID: '12',
  BREVO_DOI_REDIRECT_URL: 'https://babarczibalazs.hu/?feliratkozas=megerositve',
};

const kgfbBody = {
  type: 'kgfb',
  email: 'anna@pelda.hu',
  name: 'Kovács Anna',
  consent: true,
  turnstileToken: 'tok',
  kgfb: { start: '2024-03-14', anniversary: '2027-03-14', deadline: '2027-02-12', remindOn: '2027-01-28' },
};

const request = (body: unknown) =>
  new Request('https://x.test/api/subscribe', {
    method: 'POST',
    headers: { 'CF-Connecting-IP': '203.0.113.5' },
    body: JSON.stringify(body),
  });

function fakeFetch(turnstileOk: boolean, brevoStatus = 201) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fn = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    if (url.includes('turnstile')) return Response.json({ success: turnstileOk });
    return new Response(null, { status: brevoStatus });
  }) as unknown as typeof fetch;
  return { fn, calls };
}

describe('parseBody', () => {
  it('accepts a valid KGFB request', () => {
    assert.equal(parseBody(kgfbBody)?.type, 'kgfb');
  });

  it('rejects missing consent, bad e-mail, invalid dates and missing name', () => {
    assert.equal(parseBody({ ...kgfbBody, consent: false }), null);
    assert.equal(parseBody({ ...kgfbBody, email: 'nem-email' }), null);
    assert.equal(parseBody({ ...kgfbBody, kgfb: { ...kgfbBody.kgfb, deadline: '2027-02-30' } }), null);
    assert.equal(parseBody({ ...kgfbBody, name: '' }), null);
    assert.equal(parseBody({ ...kgfbBody, turnstileToken: '' }), null);
  });

  it('accepts a newsletter request without a name', () => {
    assert.deepEqual(parseBody({ type: 'newsletter', email: 'a@b.hu', consent: true, turnstileToken: 't' }), {
      type: 'newsletter',
      email: 'a@b.hu',
      name: undefined,
      turnstileToken: 't',
    });
  });
});

describe('handleSubscribe', () => {
  it('verifies Turnstile, then starts the Brevo double opt-in with the KGFB attributes', async () => {
    const { fn, calls } = fakeFetch(true);
    const res = await handleSubscribe(request(kgfbBody), env, fn);
    assert.equal(res.status, 200);

    const verify = calls[0].init.body as URLSearchParams;
    assert.equal(verify.get('secret'), 'ts-secret');
    assert.equal(verify.get('remoteip'), '203.0.113.5');

    assert.equal(calls[1].url, 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation');
    assert.equal((calls[1].init.headers as Record<string, string>)['api-key'], 'brevo-key');
    assert.deepEqual(JSON.parse(calls[1].init.body as string), {
      email: 'anna@pelda.hu',
      attributes: {
        NEV: 'Kovács Anna',
        KGFB_KEZDET: '2024-03-14',
        KGFB_EVFORDULO: '2027-03-14',
        KGFB_HATARIDO: '2027-02-12',
        KGFB_EMLEKEZTETO: '2027-01-28',
      },
      includeListIds: [7],
      templateId: 12,
      redirectionUrl: env.BREVO_DOI_REDIRECT_URL,
    });
  });

  it('uses the newsletter list for newsletter sign-ups', async () => {
    const { fn, calls } = fakeFetch(true, 204);
    const res = await handleSubscribe(
      request({ type: 'newsletter', email: 'a@b.hu', consent: true, turnstileToken: 't' }),
      env,
      fn,
    );
    assert.equal(res.status, 200);
    assert.deepEqual(JSON.parse(calls[1].init.body as string).includeListIds, [3]);
  });

  it('rejects a failed Turnstile check without calling Brevo', async () => {
    const { fn, calls } = fakeFetch(false);
    const res = await handleSubscribe(request(kgfbBody), env, fn);
    assert.equal(res.status, 403);
    assert.equal(calls.length, 1);
  });

  it('rejects invalid input', async () => {
    const { fn, calls } = fakeFetch(true);
    const res = await handleSubscribe(request({ ...kgfbBody, email: 'x' }), env, fn);
    assert.equal(res.status, 400);
    assert.equal(calls.length, 0);
  });

  it('reports missing configuration', async () => {
    const { fn } = fakeFetch(true);
    const res = await handleSubscribe(request(kgfbBody), { ...env, BREVO_API_KEY: '' }, fn);
    assert.equal(res.status, 500);
  });

  it('reports a Brevo failure as 502', async () => {
    const { fn } = fakeFetch(true, 400);
    const original = console.error;
    console.error = () => undefined;
    const res = await handleSubscribe(request(kgfbBody), env, fn);
    console.error = original;
    assert.equal(res.status, 502);
  });
});
