/**
 * Érdeklődési területek a visszahívás-kérő űrlaphoz.
 * id → query param (`?erdeklodes=lakas`), label → chip felirat, phrase → mondatrész az üzenetben.
 */
export interface Interest {
  id: string;
  label: string;
  phrase: string;
}

export const INTERESTS: readonly Interest[] = [
  { id: 'lakas', label: 'Lakásbiztosítás', phrase: 'a lakásbiztosítás' },
  { id: 'auto', label: 'Gépjármű-biztosítás', phrase: 'a gépjármű-biztosítás' },
  { id: 'hitel', label: 'Hitel', phrase: 'egy hitel' },
  { id: 'nyugdij', label: 'Önkéntes nyugdíjpénztár', phrase: 'az önkéntes nyugdíjpénztár' },
  { id: 'egeszseg', label: 'Egészségpénztár', phrase: 'az egészségpénztár' },
  { id: 'megtakaritas', label: 'Megtakarítás', phrase: 'egy megtakarítás' },
  { id: 'vallalati', label: 'Vállalati bankszámla / hitel', phrase: 'a vállalati bankszámla vagy hitel' },
  { id: 'tarsashaz', label: 'Társasház-biztosítás', phrase: 'a társasház-biztosítás' },
  { id: 'egyeb', label: 'Egyéb', phrase: 'egy személyes pénzügyi tanácsadás' },
];

export const DEFAULT_INTEREST_ID = 'lakas';

export function findInterest(id: string | null | undefined): Interest | undefined {
  return INTERESTS.find((i) => i.id === id);
}

/** Az üzenet mező előtöltése: „Helló, {név || 'XY'} vagyok, érdekelne {phrase}.” */
export function buildCallbackMessage(name: string, interestId: string): string {
  const who = name.trim() || 'XY';
  const interest = findInterest(interestId) ?? findInterest(DEFAULT_INTEREST_ID)!;
  return `Helló, ${who} vagyok, érdekelne ${interest.phrase}.`;
}
