/** A kimenő levelek szövegei (sima szöveg, magázva). */
import { formatDateHu } from '../../src/app/core/format';
import { parseIsoDate } from '../../src/app/features/kgfb-reminder/kgfb.calc';
import { CONTACT } from '../../src/app/core/site';
import { PENDING_DAYS } from './config';
import type { KgfbSubscription, MailMessage } from './ports';

const SIGNATURE = `Üdvözlettel:
Babarczi Balázs
pénzügyi tanácsadó, Szeged
${CONTACT.phoneDisplay} · ${CONTACT.email}`;

/** ÉÉÉÉ-HH-NN → „2027. március 14.” */
export function huDate(iso: string): string {
  const date = parseIsoDate(iso);
  return date ? formatDateHu(date) : iso;
}

export function confirmUrl(siteUrl: string, token: string): string {
  return `${siteUrl}/megerosites?token=${token}`;
}

export function unsubscribeUrl(siteUrl: string, token: string): string {
  return `${siteUrl}/leiratkozas?token=${token}`;
}

/** A levelekben lévő egy kattintásos leiratkozás (RFC 8058) – az API-t hívja közvetlenül. */
export function oneClickUnsubscribeUrl(siteUrl: string, token: string): string {
  return `${siteUrl}/api/unsubscribe?token=${token}`;
}

const NOT_YOU = `Ha nem Ön adta meg ezt a címet, nincs teendője: a kérés ${PENDING_DAYS} nap után lejár, és utána automatikusan töröljük.`;

export function newsletterConfirmMail(to: string, siteUrl: string, token: string): MailMessage {
  return {
    to,
    subject: 'Kérjük, erősítse meg a feliratkozását',
    text: `Tisztelt Feliratkozó!

Köszönöm, hogy feliratkozott a hírlevelemre a babarczibalazs.hu oldalon.
A feliratkozás megerősítéséhez nyissa meg ezt a linket:

${confirmUrl(siteUrl, token)}

${NOT_YOU}

${SIGNATURE}
`,
  };
}

export function kgfbConfirmMail(item: KgfbSubscription, siteUrl: string): MailMessage {
  return {
    to: item.email,
    subject: 'Kérjük, erősítse meg a KGFB-emlékeztetőt',
    text: `Kedves ${item.name}!

Köszönöm, hogy beállította a KGFB-emlékeztetőt. A megadott adatok alapján:

  Következő évforduló:      ${huDate(item.anniversary)}
  Felmondás határideje:     ${huDate(item.deadline)} (eddig kell beérkeznie)
  Emlékeztető e-mail:       ${huDate(item.remindOn)}

Az emlékeztető bekapcsolásához nyissa meg ezt a linket:

${confirmUrl(siteUrl, item.token)}

Ha meggondolta magát, itt bármikor lemondhatja (később is):
${unsubscribeUrl(siteUrl, item.token)}

${NOT_YOU}

${SIGNATURE}
`,
  };
}

export function kgfbReminderMail(item: KgfbSubscription, siteUrl: string): MailMessage {
  return {
    to: item.email,
    subject: `Közeleg a kötelező biztosítása évfordulója (${huDate(item.anniversary)})`,
    text: `Kedves ${item.name}!

Ahogy kérte, szólok: ${huDate(item.anniversary)} a kötelező gépjármű-felelősségbiztosítása évfordulója.
Ha váltani szeretne, a felmondásnak legkésőbb eddig a napig be kell érkeznie a biztosítóhoz: ${huDate(item.deadline)}

Szívesen összehasonlítom Önnek több biztosító ajánlatát – díjmentesen, kötelezettség nélkül.
Kérjen visszahívást: ${siteUrl}/kapcsolat?erdeklodes=auto
vagy hívjon: ${CONTACT.phoneDisplay}

Ez egyszeri emlékeztető volt: az adatait a levél elküldésével töröltük.

${SIGNATURE}
`,
  };
}

/** Hírlevél: a szöveg alá a leiratkozó link, a fejlécbe a levelezőprogramok leiratkozás gombja kerül. */
export function newsletterMail(to: string, token: string, subject: string, body: string, siteUrl: string): MailMessage {
  return {
    to,
    subject,
    text: `${body.trimEnd()}

${SIGNATURE}

—
Azért kapja ezt a levelet, mert feliratkozott a hírlevelemre a babarczibalazs.hu oldalon.
Leiratkozás egy kattintással: ${unsubscribeUrl(siteUrl, token)}
`,
    headers: {
      'List-Unsubscribe': `<${oneClickUnsubscribeUrl(siteUrl, token)}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  };
}

export interface ContactRequest {
  name: string;
  phone: string;
  email: string;
  interest: string;
  message: string;
}

export function contactMail(req: ContactRequest, to: string): MailMessage {
  return {
    to,
    subject: req.interest ? `Visszahívás-kérés: ${req.interest} – ${req.name}` : `Visszahívás-kérés – ${req.name}`,
    replyTo: req.email || undefined,
    text: `Új visszahívás-kérés érkezett a weboldalról.

Név:       ${req.name}
Telefon:   ${req.phone}
E-mail:    ${req.email || '(nem adta meg)'}
Terület:   ${req.interest || '(nem választott)'}

Üzenet:
${req.message || '(nincs)'}

A küldő elfogadta az adatkezelési tájékoztatót. A weboldal ezt a kérést nem tárolja,
csak ez a levél őrzi – a megőrzési időt az adatkezelési tájékoztató szerint kezelje.
`,
  };
}
