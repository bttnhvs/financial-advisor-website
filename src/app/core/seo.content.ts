/**
 * Keresőben megjelenő címek és leírások. Cím: a névvel együtt lehetőleg 60 karakter alatt,
 * leírás: 110–160 karakter. A CLAUDE.md tartalmi szabályai itt is élnek (nincs OVB, „alkusz”, ígért olcsóbb ár).
 */
export const HOME_DESCRIPTION =
  'Pénzügyi tanácsadás Szegeden és online: biztosítás, megtakarítás, nyugdíj, hitel és vállalati pénzügyek. A tanácsadás díja 0 Ft, kötelezettség nélkül.';

/**
 * Szolgáltatásoldalak: útvonal → fülcím eleje, leírás és megosztási kép. A kép ugyanaz, mint az oldalé
 * (service.content.ts) – itt azért ismételjük, hogy az oldalak teljes szövege ne kerüljön az induló csomagba.
 */
export const SERVICE_SEO: Readonly<Record<string, { title: string; description: string; image: string }>> = {
  'lakas-vagyonbiztositas': {
    title: 'Lakásbiztosítás',
    image: 'images/lakas-kulcsatadas.jpg',
    description:
      'Lakásbiztosítás Szegeden és online: több biztosító ajánlatát hasonlítom össze, hogy a szerződés valóban fedezze, amire szüksége van. Díjmentes tanácsadás.',
  },
  'gepjarmu-biztositas': {
    title: 'Kötelező biztosítás és CASCO',
    image: 'images/gepjarmu-autoszalon.jpg',
    description:
      'Kötelező (KGFB) és CASCO biztosítás: összehasonlítom az ajánlatokat, és ingyenes e-mail-emlékeztetőt kérhet, hogy ne csússzon le az évfordulóról.',
  },
  'elet-balesetbiztositas': {
    title: 'Élet- és balesetbiztosítás',
    image: 'images/elet-csalad.jpg',
    description:
      'Élet- és balesetbiztosítás Szegeden és online: segítek megtalálni azt a védelmet, amely a családja anyagi biztonságához és az élethelyzetéhez illik.',
  },
  megtakaritas: {
    title: 'Megtakarítások',
    image: 'images/megtakaritas-malacpersely.jpg',
    description:
      'Rendszeres vagy egyszeri megtakarítás, gyermekjövő, vagyonépítés: a céljaihoz és a kockázatvállalásához igazítva. Díjmentes tanácsadás Szegeden és online.',
  },
  nyugdij: {
    title: 'Nyugdíjpénztár, nyugdíjbiztosítás',
    image: 'images/nyugdij-konzultacio.jpg',
    description:
      'Nyugdíjpénztár, nyugdíjbiztosítás, NYESZ: számolja ki az adó-visszatérítést a kalkulátorral, és nézzük meg együtt, melyik forma illik Önhöz.',
  },
  egeszsegpenztar: {
    title: 'Egészségpénztár',
    image: 'images/egeszsegpenztar-orvos.jpg',
    description:
      'Egészségpénztár: gyógyszer, szemüveg, szűrések és magánorvos a pénztári egyenlegből, a befizetések után járó adó-visszatérítéssel. Megmutatom, mire figyeljen.',
  },
  hitel: {
    title: 'Lakáshitel, bankszámla',
    image: 'images/hitel-kulcs.jpg',
    description:
      'Lakáshitel, személyi kölcsön, lakossági bankszámla és állami támogatású konstrukciók: több bank ajánlatát nézzük át együtt, Szegeden vagy online.',
  },
  vallalkozasoknak: {
    title: 'Vállalkozásoknak',
    image: 'images/vallalkozasok-csapat.jpg',
    description:
      'Vállalati bankszámla, hitel, biztosítás és szerződésaudit egy kézben: egy kapcsolattartó a cég pénzügyeihez, Szegeden személyesen vagy online.',
  },
  'vallalati-bankszamla-hitel': {
    title: 'Vállalati bankszámla, hitel',
    image: 'images/ceges-bankszamla.jpg',
    description:
      'Vállalati bankszámla a cég forgalmához, és hitel beruházáshoz vagy a napi működéshez: több bank ajánlatát nézzük át együtt, Szegeden vagy online.',
  },
  'vallalati-biztositas': {
    title: 'Vállalati biztosítás',
    image: 'images/ceges-bankszamla.jpg',
    description:
      'Vagyon- és felelősségbiztosítás cégeknek, a tevékenységükhöz igazítva, hogy egy váratlan kár ne állítsa meg a működést. Tanácsadás Szegeden és online.',
  },
  'csoportos-balesetbiztositas': {
    title: 'Csoportos balesetbiztosítás',
    image: 'images/ceges-bankszamla.jpg',
    description:
      'Csoportos balesetbiztosítás cégeknek: a munkavállalók védelme egyetlen közös szerződésben. Segítek összehasonlítani az ajánlatokat, Szegeden és online.',
  },
  'biztositasi-szerzodes-audit': {
    title: 'Biztosítási szerződés audit',
    image: 'images/ceges-bankszamla.jpg',
    description:
      'Átnézem a cég meglévő biztosításait: mire terjednek ki, mi hiányzik belőlük, és hol fizet kétszer ugyanazért. Szegeden személyesen vagy online.',
  },
  'adokedvezmeny-allami-tamogatas': {
    title: 'Adókedvezmény cégeknek',
    image: 'images/ceges-bankszamla.jpg',
    description:
      'Megnézzük, milyen adókedvezmény vagy állami támogatású konstrukció jöhet szóba a cégénél, és mik a feltételei. Tanácsadás Szegeden és online.',
  },
  'tarsashaz-biztositas': {
    title: 'Társasház-biztosítás',
    image: 'images/tarsashaz.jpg',
    description:
      'Társasház-biztosítás közös képviselőknek és lakóközösségeknek: védelem az épületnek és a közös részeknek, összehasonlított ajánlatokkal, Szegeden és online.',
  },
};
