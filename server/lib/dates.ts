import { calcKgfbDates, parseIsoDate } from '../../src/app/features/kgfb-reminder/kgfb.calc';
import { toIsoDate } from '../../src/app/core/format';

/** A mai nap Budapesten, ÉÉÉÉ-HH-NN formában (a Lambda UTC-ben fut). */
export function todayInBudapest(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Budapest' }).format(now);
}

export interface KgfbIsoDates {
  start: string;
  anniversary: string;
  deadline: string;
  remindOn: string;
}

/**
 * Ugyanaz a számítás, mint a böngészőben (kgfb.calc.ts) – a kliens által küldött dátumokban nem bízunk,
 * a szerver a kezdő dátumból maga számol. A naptári napok helyi éjféllel számolnak, ezért a „ma” is
 * budapesti dátumként kerül be.
 */
export function kgfbDates(startIso: string, now: Date): KgfbIsoDates | null {
  const start = parseIsoDate(startIso);
  const today = parseIsoDate(todayInBudapest(now));
  if (!start || !today) return null;
  const d = calcKgfbDates(start, today);
  return {
    start: startIso,
    anniversary: toIsoDate(d.anniversary),
    deadline: toIsoDate(d.deadline),
    remindOn: toIsoDate(d.remindOn),
  };
}
