import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LeadError, LeadService } from '../../core/lead.service';
import { SubscriptionActionPage } from './subscription-action';

describe('SubscriptionActionPage', () => {
  async function render(mode: 'confirm' | 'unsubscribe', token: string | undefined, lead: Partial<LeadService>) {
    await TestBed.configureTestingModule({
      imports: [SubscriptionActionPage],
      providers: [provideRouter([]), { provide: LeadService, useValue: lead }],
    }).compileComponents();
    const fixture = TestBed.createComponent(SubscriptionActionPage);
    fixture.componentRef.setInput('mode', mode);
    fixture.componentRef.setInput('token', token);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const click = async () => {
      el.querySelector<HTMLButtonElement>('.submit')!.click();
      await fixture.whenStable();
    };
    return { el, click };
  }

  it('csak gombnyomásra erősít meg (a linkellenőrzők miatt), és kiírja az emlékeztető napját', async () => {
    const confirm = vi.fn().mockResolvedValue({ kind: 'kgfb', remindOn: '2027-01-28' });
    const { el, click } = await render('confirm', 'tok-123', { confirm });
    expect(confirm).not.toHaveBeenCalled();
    expect(el.querySelector('h1')?.textContent).toBe('Feliratkozás megerősítése');
    await click();
    expect(confirm).toHaveBeenCalledWith('tok-123');
    expect(el.querySelector('.success')?.textContent).toContain('2027. január 28. körül');
  });

  it('hírlevél megerősítése', async () => {
    const { el, click } = await render('confirm', 'tok', { confirm: vi.fn().mockResolvedValue({ kind: 'newsletter' }) });
    await click();
    expect(el.querySelector('.success')?.textContent).toContain('feliratkozás megerősítve');
  });

  it('lejárt linknél elmagyarázza, mi történt', async () => {
    const { el, click } = await render('confirm', 'tok', { confirm: vi.fn().mockRejectedValue(new LeadError('not-found')) });
    await click();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('már nem érvényes');
  });

  it('leiratkozás', async () => {
    const unsubscribe = vi.fn().mockResolvedValue(undefined);
    const { el, click } = await render('unsubscribe', 'tok', { unsubscribe });
    await click();
    expect(unsubscribe).toHaveBeenCalledWith('tok');
    expect(el.querySelector('.success')?.textContent).toContain('az adatait töröltük');
  });

  it('hálózati hibánál a gomb megmarad, újrapróbálható', async () => {
    const { el, click } = await render('unsubscribe', 'tok', { unsubscribe: vi.fn().mockRejectedValue(new LeadError('network')) });
    await click();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Nem sikerült');
    expect(el.querySelector('.submit')).not.toBeNull();
  });

  it('token nélkül nem mutat gombot', async () => {
    const { el } = await render('unsubscribe', undefined, {});
    expect(el.querySelector('.submit')).toBeNull();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('hiányzik az azonosító');
  });
});
