/**
 * Érdeklődési területek a visszahívás-kérő űrlaphoz.
 * id → query param (`?erdeklodes=lakas`), label → felirat a legördülőben, phrase → mondatrész az üzenetben,
 * group → oszlop a legördülőben (mint a fejléc „Szolgáltatások” paneljén).
 */
export interface Interest {
  id: string;
  label: string;
  phrase: string;
  group: InterestGroup;
}

export type InterestGroup = 'private' | 'business' | 'other';

/** A legördülő oszlopcímei. */
export const INTEREST_GROUPS: readonly { id: InterestGroup; label: string }[] = [
  { id: 'private', label: 'Magánszemélyeknek' },
  { id: 'business', label: 'Vállalkozásoknak' },
  { id: 'other', label: 'Egyéb' },
];

export const INTERESTS: readonly Interest[] = [
  { id: 'lakas', label: 'Lakásbiztosítás', phrase: 'a lakásbiztosítással', group: 'private' },
  { id: 'auto', label: 'Gépjármű-biztosítás', phrase: 'a gépjármű-biztosítással', group: 'private' },
  { id: 'hitel', label: 'Bankszámla, hitel', phrase: 'a lakossági bankszámlával vagy hitellel', group: 'private' },
  { id: 'nyugdij', label: 'Önkéntes nyugdíjpénztár', phrase: 'az önkéntes nyugdíjpénztárral', group: 'private' },
  { id: 'egeszseg', label: 'Egészségpénztár', phrase: 'az egészségpénztárral', group: 'private' },
  { id: 'megtakaritas', label: 'Megtakarítás', phrase: 'a megtakarítási lehetőségekkel', group: 'private' },
  { id: 'vallalati', label: 'Vállalati bankszámla / hitel', phrase: 'a vállalati bankszámlával vagy hitellel', group: 'business' },
  { id: 'vallalati-biztositas', label: 'Vállalati biztosítás', phrase: 'a vállalati biztosítással', group: 'business' },
  { id: 'csoportos-baleset', label: 'Csoportos balesetbiztosítás', phrase: 'a csoportos balesetbiztosítással', group: 'business' },
  { id: 'szerzodes-audit', label: 'Biztosítási szerződés audit', phrase: 'a biztosítási szerződések átnézésével', group: 'business' },
  { id: 'tamogatas', label: 'Adókedvezmény, állami támogatás', phrase: 'az adókedvezményekkel és állami támogatásokkal', group: 'business' },
  { id: 'tarsashaz', label: 'Társasház-biztosítás', phrase: 'a társasház-biztosítással', group: 'business' },
  { id: 'egyeb', label: 'Egyéb', phrase: 'egy személyes pénzügyi tanácsadással', group: 'other' },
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

/** Query param, amivel a szolgáltatásoldalak előválasztják a területet: `?erdeklodes=lakas`. */
export const INTEREST_QUERY_PARAM = 'erdeklodes';
