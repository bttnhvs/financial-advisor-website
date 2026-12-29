import { calcKgfbDates, parseIsoDate } from './kgfb.calc';

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);
const iso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

describe('parseIsoDate', () => {
  it('parses a valid date input value', () => {
    expect(iso(parseIsoDate('2024-03-14')!)).toBe('2024-03-14');
  });

  it.each(['', '2024-02-30', '2023-02-29', '1800-01-01', '14.03.2024', '2024-13-01'])('rejects %s', (v) => {
    expect(parseIsoDate(v)).toBeNull();
  });
});

describe('calcKgfbDates', () => {
  it('matches the design example (start 2024-03-14, today 2026-12-08)', () => {
    const r = calcKgfbDates(d(2024, 3, 14), d(2026, 12, 8));
    expect(iso(r.anniversary)).toBe('2027-03-14');
    expect(iso(r.deadline)).toBe('2027-02-11');
    expect(r.daysLeft).toBe(65);
    expect(iso(r.remindOn)).toBe('2027-01-28');
    expect(r.skippedToNextYear).toBe(false);
  });

  it('matches the official example: January 1 start must be cancelled by December 1', () => {
    const r = calcKgfbDates(d(2024, 1, 1), d(2027, 5, 10));
    expect(iso(r.anniversary)).toBe('2028-01-01');
    expect(iso(r.deadline)).toBe('2027-12-01');
  });

  it('uses this year when the anniversary and deadline are still ahead', () => {
    const r = calcKgfbDates(d(2020, 9, 1), d(2026, 5, 10));
    expect(iso(r.anniversary)).toBe('2026-09-01');
    expect(iso(r.deadline)).toBe('2026-08-01');
    expect(iso(r.remindOn)).toBe('2026-07-18');
  });

  it('moves to next year when the anniversary is today', () => {
    const r = calcKgfbDates(d(2020, 6, 15), d(2026, 6, 15));
    expect(iso(r.anniversary)).toBe('2027-06-15');
  });

  it('skips to the following anniversary when this year’s deadline has passed', () => {
    const r = calcKgfbDates(d(2020, 6, 15), d(2026, 6, 1));
    expect(r.skippedToNextYear).toBe(true);
    expect(iso(r.anniversary)).toBe('2027-06-15');
    expect(iso(r.deadline)).toBe('2027-05-15');
  });

  it('keeps the current anniversary when the deadline is exactly today', () => {
    const r = calcKgfbDates(d(2020, 6, 15), d(2026, 5, 15));
    expect(r.skippedToNextYear).toBe(false);
    expect(iso(r.deadline)).toBe('2026-05-15');
    expect(r.daysLeft).toBe(0);
  });

  it('sends the reminder today when 45 days before the anniversary is already past', () => {
    const r = calcKgfbDates(d(2020, 6, 15), d(2026, 5, 10));
    expect(iso(r.anniversary)).toBe('2026-06-15');
    expect(iso(r.remindOn)).toBe('2026-05-10');
    expect(r.daysLeft).toBe(5);
  });

  it('uses February 28 in non-leap years for a February 29 start', () => {
    const r = calcKgfbDates(d(2024, 2, 29), d(2026, 1, 10));
    expect(iso(r.anniversary)).toBe('2026-02-28');
    expect(iso(r.deadline)).toBe('2026-01-28');
  });

  it('uses February 29 in leap years for a February 29 start', () => {
    const r = calcKgfbDates(d(2024, 2, 29), d(2027, 12, 1));
    expect(iso(r.anniversary)).toBe('2028-02-29');
    expect(iso(r.deadline)).toBe('2028-01-29');
  });

  it('is not shifted by the daylight-saving change', () => {
    // 30 napos visszaszámlálás a márciusi óraátállításon keresztül.
    const r = calcKgfbDates(d(2020, 4, 10), d(2026, 1, 5));
    expect(iso(r.deadline)).toBe('2026-03-10');
    expect(iso(r.remindOn)).toBe('2026-02-24');
  });

  it('never returns the start date itself as an anniversary for a future start', () => {
    const r = calcKgfbDates(d(2027, 3, 1), d(2026, 12, 9));
    expect(iso(r.anniversary)).toBe('2028-03-01');
  });
});
