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
  { id: 'lakas', label: 'Lakásbiztosítás', phrase: 'a lakásbiztosítással' },
  { id: 'auto', label: 'Gépjármű-biztosítás', phrase: 'a gépjármű-biztosítással' },
  { id: 'hitel', label: 'Hitel', phrase: 'a hitellehetőségekkel' },
  { id: 'nyugdij', label: 'Önkéntes nyugdíjpénztár', phrase: 'az önkéntes nyugdíjpénztárral' },
  { id: 'egeszseg', label: 'Egészségpénztár', phrase: 'az egészségpénztárral' },
  { id: 'megtakaritas', label: 'Megtakarítás', phrase: 'a megtakarítási lehetőségekkel' },
  { id: 'vallalati', label: 'Vállalati bankszámla / hitel', phrase: 'a vállalati bankszámlával vagy hitellel' },
  { id: 'tarsashaz', label: 'Társasház-biztosítás', phrase: 'a társasház-biztosítással' },
  { id: 'egyeb', label: 'Egyéb', phrase: 'egy személyes pénzügyi tanácsadással' },
];

export function findInterest(id: string | null | undefined): Interest | undefined {
  return INTERESTS.find((i) => i.id === id);
}

/**
 * Az üzenet mező előtöltése:
 * „Jó napot kívánok! {név} vagyok. Szeretnék tájékoztatást kérni {phrase} kapcsolatban. Kérem, hívjon vissza.”
 * Név nélkül a „{név} vagyok.” mondat kimarad. Amíg nincs terület választva, általános:
 * „Jó napot kívánok! Szeretnék tájékoztatást kérni. Kérem, hívjon vissza.”
 */
export function buildCallbackMessage(name: string, interestId: string | null): string {
  const who = name.trim();
  const interest = findInterest(interestId);
  const intro = who ? ` ${who} vagyok.` : '';
  const topic = interest ? ` ${interest.phrase} kapcsolatban` : '';
  return `Jó napot kívánok!${intro} Szeretnék tájékoztatást kérni${topic}. Kérem, hívjon vissza.`;
}
