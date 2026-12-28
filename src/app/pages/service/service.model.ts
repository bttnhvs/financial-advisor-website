import type { FaqItem } from '../../shared/faq/faq';

/** Egy szolgáltatásoldal oldalanként eltérő tartalma. A közös szövegek a sablonban vannak. */
export interface ServiceContent {
  /** URL-szegmens, pl. `lakas-vagyonbiztositas`. */
  slug: string;
  /** Morzsamenü és eyebrow: „Magánszemélyeknek” vagy „Vállalati ügyfeleknek”. */
  group: 'private' | 'business';
  /** Az űrlap chipje, amit a „Kérek ajánlatot” gomb előválaszt (`?erdeklodes=`). */
  interestId: string;
  title: string;
  lead: string;
  image: { src: string; alt: string };
  /** Interaktív szekció a hero után (3. lépésben készül el). */
  feature?: 'kgfb-reminder' | 'tax-calculator';
  /** „Miben segítek?” – az összefoglaló oldal kártyái, mindegyik a téma saját oldalára (`slug`) visz. */
  offerings?: readonly { slug: string; title: string; text: string }[];
  /** „Kinek ajánlom?” – 4 kártya (a két témát összevonó Bankszámla, hitel oldalon 6). */
  audience: readonly { title: string; text: string }[];
  /** „Erre figyeljen a döntés előtt” – 5 pont. */
  watchOut: readonly string[];
  faq: readonly FaqItem[];
  /** „Ez is érdekelheti” – 3 másik szolgáltatásoldal slugja. */
  related: readonly string[];
}

export const GROUP_LABEL: Record<ServiceContent['group'], string> = {
  private: 'Magánszemélyeknek',
  business: 'Vállalati ügyfeleknek',
};
