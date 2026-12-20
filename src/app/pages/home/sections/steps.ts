import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { STEPS } from '../home.content';

@Component({
  selector: 'app-home-steps',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section section--light steps" aria-labelledby="lepesek-cim">
      <div class="container stack">
        <h2 id="lepesek-cim" class="title">Így dolgozunk együtt</h2>
        <ol class="grid list">
          @for (s of steps; track s.title; let i = $index) {
            <li class="card step">
              <div class="step__num" aria-hidden="true">{{ i + 1 | number: '2.0-0' }}</div>
              <h3 class="step__title">{{ s.title }}</h3>
              <p class="step__text">{{ s.text }}</p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
  styles: `
    .steps {
      padding-block: clamp(56px, 7vw, 80px);
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }
    .title {
      font-size: clamp(28px, 3.4vw, 36px);
      text-align: center;
    }
    .list {
      list-style: none;
      margin: 0;
      padding: 0;
      // 4 lépés: egy sorban, középen 2 × 2, mobilon egymás alatt – sosem 3 + 1
      grid-template-columns: 1fr;

      @media (min-width: 560px) {
        grid-template-columns: repeat(2, 1fr);
      }
      @media (min-width: 900px) {
        grid-template-columns: repeat(4, 1fr);
      }
    }
    .step {
      padding: 28px;
    }
    .step__num {
      font-family: var(--font-heading);
      font-weight: 800;
      font-size: 32px;
      color: var(--bordo);
    }
    .step__title {
      margin: 8px 0 6px;
      font-size: 20px;
    }
    .step__text {
      margin: 0;
      color: var(--muted);
      font-size: 15px;
      line-height: 1.6;
    }
  `,
})
export class HomeSteps {
  protected readonly steps = STEPS;
}
