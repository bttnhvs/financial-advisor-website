import { calcTaxRefund, parseMonthlyInput } from './tax-refund.calc';

describe('calcTaxRefund', () => {
  it('computes 20% of the yearly payment below the cap', () => {
    const r = calcTaxRefund(10_000);
    expect(r.yearly).toBe(120_000);
    expect(r.refund).toBe(24_000);
    expect(r.tenYears).toBe(240_000);
    expect(r.capUsedPct).toBe(16);
    expect(r.missingMonthly).toBe(52_500);
    expect(r.atCap).toBe(false);
    expect(r.overCap).toBe(false);
  });

  it('reaches the full 150 000 Ft cap at 62 500 Ft a month', () => {
    const r = calcTaxRefund(62_500);
    expect(r.refund).toBe(150_000);
    expect(r.capUsedPct).toBe(100);
    expect(r.missingMonthly).toBe(0);
    expect(r.atCap).toBe(true);
    expect(r.overCap).toBe(false);
  });

  it('caps the refund above 62 500 Ft a month', () => {
    const r = calcTaxRefund(100_000);
    expect(r.yearly).toBe(1_200_000);
    expect(r.refund).toBe(150_000);
    expect(r.tenYears).toBe(1_500_000);
    expect(r.overCap).toBe(true);
  });

  it('treats invalid input as zero', () => {
    expect(calcTaxRefund(Number.NaN).refund).toBe(0);
    expect(calcTaxRefund(-5000).refund).toBe(0);
  });
});

describe('parseMonthlyInput', () => {
  it('keeps only the digits of what was typed', () => {
    expect(parseMonthlyInput('12 500', 1_000_000)).toBe(12_500);
    expect(parseMonthlyInput('12\u00a0500 Ft', 1_000_000)).toBe(12_500);
    expect(parseMonthlyInput('12.500', 1_000_000)).toBe(12_500);
  });

  it('caps at the maximum and returns null for empty input', () => {
    expect(parseMonthlyInput('9999999', 1_000_000)).toBe(1_000_000);
    expect(parseMonthlyInput('', 1_000_000)).toBeNull();
    expect(parseMonthlyInput('Ft', 1_000_000)).toBeNull();
  });
});
