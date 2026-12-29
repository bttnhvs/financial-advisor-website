/**
 * Jogszabályból eredő számok egy helyen (CLAUDE.md).
 *
 * ÉVENTE ELLENŐRIZNI (december–január): SZJA-törvény (önkéntes pénztári adójóváírás)
 * és a KGFB-törvény felmondási szabálya. Ellenőrzés után frissítsd a `lastChecked`-et
 * és a `validForYear`-t. A `rules.spec.ts` elbukik, ha a `lastChecked` 13 hónapnál régebbi.
 */
export const RULES = {
  /** Mikor vetették utoljára össze az értékeket a jogszabállyal (ÉÉÉÉ-HH-NN). */
  // 2026-12-28: Szja tv. 44/A–44/D. § és KGFB tv. (2009. évi LXII.) 7. § (njt.hu); a 2027-es módosítás
  // (2026. évi LXXVII. tv.) ezeket nem érinti.
  lastChecked: '2026-12-28',
  /** A kalkulátor apró betűjében: „a {validForYear}-ban érvényes szabályok szerint”. */
  validForYear: 2027,

  /** Önkéntes nyugdíjpénztári befizetés utáni adó-visszatérítés. */
  pensionTaxCredit: {
    /** A befizetés ennyi része jár vissza. */
    rate: 0.2,
    /** Évi felső határ forintban (közös az egészség- és önsegélyező pénztárral). */
    annualCap: 150_000,
    /** Ennyi havi befizetéssel használható ki a teljes keret: 150 000 / 20% / 12. */
    monthlyForFullCap: 62_500,
  },

  /** Kötelező gépjármű-felelősségbiztosítás (KGFB) váltása. */
  kgfb: {
    /** A felmondásnak legalább ennyi nappal a biztosítási időszak utolsó napja előtt be kell érkeznie. */
    noticeDays: 30,
    /** Az emlékeztető e-mail ennyi nappal az évforduló előtt megy ki. */
    reminderLeadDays: 45,
  },
} as const;
