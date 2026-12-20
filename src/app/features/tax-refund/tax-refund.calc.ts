import { RULES } from '../../core/rules';

export interface TaxRefundResult {
  monthly: number;
  yearly: number;
  /** Éves adó-visszatérítés, a kerettel korlátozva. */
  refund: number;
  /** 10 év visszatérítése, hozam nélkül. */
  tenYears: number;
  /** A keret kihasználtsága, 0–100. */
  capUsedPct: number;
  /** Ennyivel több havi befizetés kellene a teljes kerethez (0, ha megvan). */
  missingMonthly: number;
  atCap: boolean;
  /** A havi befizetés meghaladja a keretet kitöltő összeget. */
  overCap: boolean;
}

/**
 * A számmezőbe írt szöveg → forint. Minden nem-számjegyet eldob („12 500 Ft”, „12.500” → 12500),
 * a felső határra vág; üres vagy számjegy nélküli bemenetnél `null`.
 */
export function parseMonthlyInput(raw: string, max: number): number | null {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;
  return Math.min(Number(digits), max);
}

export function calcTaxRefund(monthly: number, rules = RULES.pensionTaxCredit): TaxRefundResult {
  const m = Number.isFinite(monthly) && monthly > 0 ? monthly : 0;
  const yearly = m * 12;
  const refund = Math.min(yearly * rules.rate, rules.annualCap);
  const capUsedPct = Math.min(100, (refund / rules.annualCap) * 100);
  return {
    monthly: m,
    yearly,
    refund,
    tenYears: refund * 10,
    capUsedPct,
    missingMonthly: Math.max(0, rules.monthlyForFullCap - m),
    atCap: refund >= rules.annualCap,
    overCap: m > rules.monthlyForFullCap,
  };
}
