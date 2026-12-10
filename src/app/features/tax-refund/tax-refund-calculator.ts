import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatFt, yearWithInessive } from '../../core/format';
import { RULES } from '../../core/rules';
import { INTEREST_QUERY_PARAM } from '../../shared/callback-form/callback-form';
import { FeatureSection } from '../../shared/feature-section/feature-section';
import { calcTaxRefund } from './tax-refund.calc';

const { annualCap, monthlyForFullCap, rate } = RULES.pensionTaxCredit;

/** Adó-visszatérítés kalkulátor (/nyugdij#kalkulator) – design/pages/06-nyugdij.html */
@Component({
  selector: 'app-tax-refund-calculator',
  imports: [RouterLink, FeatureSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tax-refund-calculator.html',
  styleUrl: './tax-refund-calculator.scss',
})
export class TaxRefundCalculator {
  protected readonly min = 2000;
  protected readonly max = 100_000;
  protected readonly step = 500;
  protected readonly presets = [5000, 10_000, 20_000, monthlyForFullCap];

  protected readonly monthly = signal(10_000);
  protected readonly result = computed(() => calcTaxRefund(this.monthly()));

  protected readonly capText = computed(() => {
    const r = this.result();
    if (r.atCap) {
      return (
        `Kihasználja a teljes, évi ${formatFt(annualCap)}-os keretet.` +
        (r.overCap ? ` A havi ${formatFt(monthlyForFullCap)} feletti rész után már nem jár visszatérítés.` : '')
      );
    }
    return `A keret ${Math.round(r.capUsedPct)}%-át használja ki. Havi ${formatFt(r.missingMonthly)}-tal többel a teljes ${formatFt(annualCap)}-ot visszakaphatná.`;
  });

  protected readonly intro = {
    lead: `Az önkéntes nyugdíjpénztárba befizetett összeg ${rate * 100}%-át visszaigényelheti az adójából, évente legfeljebb ${formatFt(annualCap).replace(' Ft', '')} forintot. Ez a pénz a nyugdíjszámlájára érkezik, és tovább gyarapszik.`,
    points: [
      `A teljes keret kihasználásához évi ${formatFt(monthlyForFullCap * 12)} (havi ${formatFt(monthlyForFullCap)}) befizetés kell`,
      'Az év végéig befizetett összeg számít – decemberben még pótolható',
      'Segítek kiválasztani a pénztárat és beállítani a befizetést',
    ],
  };

  protected readonly finePrint = `Tájékoztató jellegű számítás a ${yearWithInessive(RULES.validForYear)} érvényes szabályok szerint. A visszatérítés nem lehet több a befizetett személyi jövedelemadónál, és a ${formatFt(annualCap)}-os keret közös az egészség- és önsegélyező pénztárral. A pénztár hozamát a számítás nem tartalmazza.`;

  protected readonly offerQuery = { [INTEREST_QUERY_PARAM]: 'nyugdij' };
  protected readonly ft = formatFt;
  protected readonly maxPreset = monthlyForFullCap;

  protected onSlide(event: Event): void {
    this.monthly.set(Number((event.target as HTMLInputElement).value));
  }
}
