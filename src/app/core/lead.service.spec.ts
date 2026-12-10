import { TestBed } from '@angular/core/testing';
import { API } from './integrations';
import { LEAD_CONFIG, LeadConfig, LeadError, LeadService } from './lead.service';

const callback = {
  name: 'Kovács Anna',
  phone: '+36 30 123 4567',
  email: '',
  interestLabel: 'Lakásbiztosítás',
  message: 'Helló',
  honeypot: '',
};

function setup(config: Partial<LeadConfig> = {}) {
  TestBed.configureTestingModule({
    providers: [{ provide: LEAD_CONFIG, useValue: { api: API, simulate: false, ...config } satisfies LeadConfig }],
  });
  return TestBed.inject(LeadService);
}

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe('LeadService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('a visszahívás-kérést a saját /api/contact végpontra küldi, hozzájárulással', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ ok: true }));
    await setup().sendCallback(callback);

    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('/api/contact');
    expect(JSON.parse(init!.body as string)).toEqual({
      name: 'Kovács Anna',
      phone: '+36 30 123 4567',
      email: '',
      interest: 'Lakásbiztosítás',
      message: 'Helló',
      consent: true,
      website: '',
    });
  });

  it('a csapdamezős (robot) beküldést csendben eldobja', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    await setup().sendCallback({ ...callback, honeypot: 'spam' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('a szerver hibakódját továbbadja', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ ok: false, error: 'rate-limited' }, 429));
    await expect(setup().sendCallback(callback)).rejects.toEqual(new LeadError('rate-limited'));
  });

  it('ismeretlen válaszra „rejected”', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('<html>', { status: 502 }));
    await expect(setup().sendCallback(callback)).rejects.toEqual(new LeadError('rejected'));
  });

  it('hálózati hibára „network”', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
    await expect(setup().sendCallback(callback)).rejects.toEqual(new LeadError('network'));
  });

  it('hírlevél és KGFB: a megfelelő végpontokra, csak a szükséges adatokkal', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => reply({ ok: true }));
    const lead = setup();
    await lead.subscribeNewsletter({ email: 'a@b.hu', honeypot: '' });
    await lead.requestKgfbReminder({ name: 'Anna', email: 'a@b.hu', start: '2024-03-14', honeypot: '' });
    const calls = fetchSpy.mock.calls.map(([url, init]) => [url, JSON.parse(init!.body as string)]);
    expect(calls).toEqual([
      ['/api/subscribe', { email: 'a@b.hu', consent: true, website: '' }],
      ['/api/kgfb', { name: 'Anna', email: 'a@b.hu', start: '2024-03-14', consent: true, website: '' }],
    ]);
  });

  it('megerősítés és leiratkozás tokennel', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(reply({ ok: true, kind: 'kgfb', remindOn: '2027-01-28' }))
      .mockResolvedValueOnce(reply({ ok: true }));
    const lead = setup();
    expect(await lead.confirm('tok')).toEqual({ kind: 'kgfb', remindOn: '2027-01-28' });
    await lead.unsubscribe('tok');
    expect(fetchSpy.mock.calls.map(([url]) => url)).toEqual(['/api/confirm', '/api/unsubscribe']);
  });

  it('fejlesztői módban nem küld semmit', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    vi.spyOn(console, 'info').mockImplementation(() => {});
    await setup({ simulate: true }).sendCallback(callback);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
