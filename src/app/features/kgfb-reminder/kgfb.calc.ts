import { RULES } from '../../core/rules';

export interface KgfbDates {
  /** A következő évforduló, amelyre még időben fel lehet mondani. */
  anniversary: Date;
  /** Eddig kell beérkeznie a felmondásnak. */
  deadline: Date;
  /** Napok a határidőig (0 = ma van a határidő). */
  daysLeft: number;
  /** Az emlékeztető e-mail tervezett napja (legkorábban ma). */
  remindOn: Date;
  /** Az idei határidő már lejárt, ezért a következő évfordulóval számolt. */
  skippedToNextYear: boolean;
}

/** ÉÉÉÉ-HH-NN (a `<input type="date">` értéke) → helyi idejű éjfél, vagy null. */
export function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  if (!match) return null;
  const [y, m, d] = match.slice(1).map(Number);
  if (y < 1900 || m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m - 1)) return null;
  return new Date(y, m - 1, d);
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/** Az adott évi évforduló. Február 29-i kezdetnél nem szökőévben február 28. */
function anniversaryIn(year: number, start: Date): Date {
  const month = start.getMonth();
  return new Date(year, month, Math.min(start.getDate(), daysInMonth(year, month)));
}

/** Naptári napokkal számol (nem ezredmásodperccel), így a nyári időszámítás nem csúsztatja el a dátumot. */
function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** A felmondásnak a biztosítási időszak utolsó napját (az évforduló előtti napot) kell ennyi nappal megelőznie. */
function noticeDeadline(anniversary: Date, noticeDays: number): Date {
  return addDays(anniversary, -1 - noticeDays);
}

/**
 * KGFB-évforduló, felmondási határidő és emlékeztető dátuma (CLAUDE.md):
 * - évforduló: a kezdet hónap/napja idén; ha ma vagy korábbi, jövőre;
 * - határidő: a biztosítási időszak utolsó napja (az évforduló előtti nap) − 30 nap, mert a törvény ettől számol
 *   (2009. évi LXII. tv. 7. § (1); január 1-jei kezdetnél december 1.); ha már elmúlt, a következő évfordulóval számol;
 * - emlékeztető: évforduló − 45 nap, de legkorábban ma.
 */
export function calcKgfbDates(start: Date, today: Date, rules = RULES.kgfb): KgfbDates {
  const now = startOfDay(today);
  // Az évforduló a mánál és a szerződés kezdeténél is későbbi (jövőbeli kezdetnél nem maga a kezdőnap).
  const notBefore = start > now ? start : now;

  let year = now.getFullYear();
  let anniversary = anniversaryIn(year, start);
  while (anniversary <= notBefore) anniversary = anniversaryIn(++year, start);

  let deadline = noticeDeadline(anniversary, rules.noticeDays);
  const skippedToNextYear = deadline < now;
  if (skippedToNextYear) {
    anniversary = anniversaryIn(++year, start);
    deadline = noticeDeadline(anniversary, rules.noticeDays);
  }

  const reminder = addDays(anniversary, -rules.reminderLeadDays);
  return {
    anniversary,
    deadline,
    daysLeft: Math.round((deadline.getTime() - now.getTime()) / 86_400_000),
    remindOn: reminder < now ? now : reminder,
    skippedToNextYear,
  };
}
