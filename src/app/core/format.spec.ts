import { formatDateHu, formatFt, yearWithInessive } from './format';

describe('format', () => {
  it('formats forint amounts with Hungarian grouping', () => {
    expect(formatFt(120_000)).toBe('120\u00a0000 Ft');
    expect(formatFt(5000)).toBe('5000 Ft');
    expect(formatFt(24_000.4)).toBe('24\u00a0000 Ft');
  });

  it('formats dates the Hungarian way', () => {
    expect(formatDateHu(new Date(2027, 2, 14))).toBe('2027. március 14.');
  });

  it.each([
    [2026, '2026-ban'],
    [2027, '2027-ben'],
    [2028, '2028-ban'],
    [2029, '2029-ben'],
    [2030, '2030-ban'],
    [2040, '2040-ben'],
    [2100, '2100-ban'],
    [2000, '2000-ben'],
  ])('%i → %s', (year, expected) => {
    expect(yearWithInessive(year)).toBe(expected);
  });
});
