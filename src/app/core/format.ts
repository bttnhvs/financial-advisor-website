/** 10000 → „10 000 Ft” (nem törő szóközzel, ahogy a hu-HU locale csoportosít). */
export function formatFt(value: number): string {
  return `${Math.round(value).toLocaleString('hu-HU')} Ft`;
}

/** Date → „2027. március 14.” */
export function formatDateHu(date: Date): string {
  return date.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' });
}

/**
 * Évszám -ban/-ben raggal, a kiejtett utolsó tag hangrendje szerint:
 * 2026 → „2026-ban”, 2027 → „2027-ben”, 2030 → „2030-ban”, 2000 → „2000-ben”.
 */
export function yearWithInessive(year: number): string {
  const back = { units: [3, 6, 8], tens: [2, 3, 6, 8] }; // három, hat, nyolc; húsz, harminc, hatvan, nyolcvan
  const units = year % 10;
  const tens = Math.floor(year / 10) % 10;
  const hundreds = Math.floor(year / 100) % 10;
  let isBack: boolean;
  if (units) isBack = back.units.includes(units);
  else if (tens) isBack = back.tens.includes(tens);
  else if (hundreds) isBack = true; // száz
  else isBack = false; // ezer
  return `${year}-${isBack ? 'ban' : 'ben'}`;
}

/** Date → „2027-03-14” (helyi idő szerint; ezt várja a Brevo dátum-attribútum). */
export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
