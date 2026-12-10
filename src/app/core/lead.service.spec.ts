import { TestBed } from '@angular/core/testing';
import { LEAD_CONFIG, LeadConfig, LeadError, LeadService } from './lead.service';

const callback = {
  name: 'Kovács Anna',
  phone: '+36 30 123 4567',
  email: '',
  interestLabel: 'Lakásbiztosítás',
  message: 'Helló',
  honeypot: '',
  turnstileToken: 'tok',
};

function setup(config: Partial<LeadConfig> = {}) {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: LEAD_CONFIG,
        useValue: {
          web3formsEndpoint: 'https://w3f.test/submit',
          web3formsAccessKey: 'key-123',
          subscribeEndpoint: '/api/subscribe',
          simulate: false,
          ...config,
        } satisfies LeadConfig,
      },
    ],
  });
  return TestBed.inject(LeadService);
}

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

describe('LeadService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('posts the callback request to Web3Forms with the access key and Turnstile token', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({ success: true }));
    await setup().sendCallback(callback);

    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('https://w3f.test/submit');
    const body = JSON.parse(init!.body as string);
    expect(body).toMatchObject({
      access_key: 'key-123',
      subject: 'Visszahívás-kérés: Lakásbiztosítás – Kovács Anna',
      phone: '+36 30 123 4567',
      'cf-turnstile-response': 'tok',
    });
    expect(body).not.toHaveProperty('email');
  });

  it('silently drops honeypot submissions', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    await setup().sendCallback({ ...callback, honeypot: 'spam' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('refuses to send without an access key', async () => {
    await expect(setup({ web3formsAccessKey: null }).sendCallback(callback)).rejects.toEqual(new LeadError('not-configured'));
  });

  it('reports a rejected submission', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({ success: false }));
    await expect(setup().sendCallback(callback)).rejects.toEqual(new LeadError('rejected'));
  });

  it('reports a network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
    await expect(setup().sendCallback(callback)).rejects.toEqual(new LeadError('network'));
  });

  it('posts subscriptions to the Pages Function without the honeypot field', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({ ok: true }));
    await setup().subscribe({ type: 'newsletter', email: 'a@b.hu', honeypot: '', turnstileToken: 'tok' });
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('/api/subscribe');
    expect(JSON.parse(init!.body as string)).toEqual({ type: 'newsletter', email: 'a@b.hu', turnstileToken: 'tok', consent: true });
  });

  it('only simulates in development mode', async () => {
    vi.useFakeTimers();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const done = setup({ simulate: true }).sendCallback(callback);
    await vi.runAllTimersAsync();
    await done;
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});
