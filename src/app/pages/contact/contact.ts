import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon } from '../../shared/icon/icon';
import { HomeContact } from '../home/sections/contact-section';
import { HomeFaq } from '../home/sections/faq-section';

export const PROMISES = ['Ingyenes', 'Kötelezettség nélkül', 'Személyesen vagy online', 'Érthető nyelven, apróbetű nélkül'];

/** „Így zajlik az első beszélgetés”. A 30–45 perc Balázs megerősítésére vár (CLAUDE.md – hiányzó adatok). */
export const FIRST_MEETING: readonly { title: string; text: string }[] = [
  { title: 'Visszahívom', text: 'Munkanapokon 24 órán belül felhívom, és röviden megbeszéljük, miben segíthetek.' },
  {
    title: 'Időpontot egyeztetünk',
    text: 'Találkozhatunk személyesen Szegeden, Önnél otthon, vagy online, videóhívásban – ahogy Önnek kényelmes.',
  },
  {
    title: 'Átbeszéljük a helyzetét',
    text: 'Kb. 30–45 perc alatt megnézzük, mi a célja, mi van már meg, és hol lehet spórolni vagy biztonságosabbá tenni a dolgokat.',
  },
  { title: 'Javaslatot kap', text: 'Érthető, írásos javaslatot küldök. Nyugodtan átgondolhatja – nincs semmilyen kötelezettség.' },
];

/** Kapcsolat – referencia: design/pages/12-kapcsolat.html */
@Component({
  selector: 'app-contact-page',
  imports: [HomeContact, HomeFaq, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-home-contact [asPage]="true" />

    <section id="elso-beszelgetes" class="section section--light meeting" aria-labelledby="elso-cim">
      <div class="container stack">
        <div class="head">
          <span class="eyebrow">Mire számíthat?</span>
          <h2 id="elso-cim" class="title">Így zajlik az első beszélgetés</h2>
          <p class="lead-text">
            Nem kell felkészülnie, és semmit nem kell aláírnia. Az első beszélgetés arra való, hogy megismerjük egymást,
            és lássa, miben tudok segíteni.
          </p>
        </div>

        <ul class="promises" role="list">
          @for (p of promises; track p) {
            <li><app-icon name="check" [size]="16" [strokeWidth]="2.4" class="promises__icon" />{{ p }}</li>
          }
        </ul>

        <ol class="grid steps">
          @for (s of steps; track s.title; let i = $index) {
            <li class="card step">
              <span class="step__num" aria-hidden="true">{{ i + 1 }}</span>
              <h3 class="step__title">{{ s.title }}</h3>
              <p>{{ s.text }}</p>
            </li>
          }
        </ol>
      </div>
    </section>

    <app-home-faq />
  `,
  styles: `
    .meeting {
      padding-block: clamp(56px, 7vw, 88px);
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }
    .head {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-width: 720px;
    }
    .title {
      font-size: clamp(28px, 3.8vw, 40px);
      line-height: 1.15;
    }
    .lead-text {
      margin: 0;
      color: var(--muted);
      font-size: 17px;
      line-height: 1.6;
    }
    .promises {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 0;
      padding: 0;
      list-style: none;

      li {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--white);
        color: var(--navy);
        font-weight: 600;
        font-size: 14px;
      }
    }
    .promises__icon {
      color: var(--primary);
    }
    .steps {
      --grid-min: 230px;
      list-style: none;
      margin: 0;
      padding: 0;
      gap: 18px;
    }
    .step {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 24px;

      p {
        margin: 0;
        color: var(--muted);
        font-size: 15px;
        line-height: 1.6;
      }
    }
    .step__num {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--bordo-soft);
      color: var(--bordo);
      font-family: var(--font-heading);
      font-weight: 800;
      font-size: 18px;
    }
    .step__title {
      font-size: 18px;
    }
  `,
})
export class ContactPage {
  protected readonly promises = PROMISES;
  protected readonly steps = FIRST_MEETING;
}
