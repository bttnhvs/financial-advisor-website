import { RULES } from './rules';

describe('RULES', () => {
  it('keeps the derived monthly maximum consistent with rate and cap', () => {
    const { rate, annualCap, monthlyForFullCap } = RULES.pensionTaxCredit;
    expect(monthlyForFullCap).toBe(annualCap / rate / 12);
  });

  it('has been checked against the law within the last 13 months', () => {
    const ageDays = (Date.now() - new Date(RULES.lastChecked).getTime()) / 86_400_000;
    // Ha ez elbukik: ellenőrizd az SZJA- és KGFB-szabályokat, majd frissítsd a lastChecked-et.
    expect(ageDays).toBeLessThan(400);
  });
});
