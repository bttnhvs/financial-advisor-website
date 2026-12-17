/** POST /api/contact – visszahívás-kérés → SES-levél az info@ címre. A kérést nem tárolja. */
import { type ApiDeps, apiHandler } from '../lib/api';
import { contactMail } from '../lib/emails';
import { fail, ok, parseJson } from '../lib/http';
import { email, isBot, phone, text } from '../lib/validate';

export function makeContact(deps: ApiDeps) {
  return apiHandler({ name: 'contact', perHour: 5 }, deps, async (event, { config, mailer }) => {
    const body = parseJson(event);
    if (!body) return fail('invalid');
    if (isBot(body)) return ok(); // robotnak „sikert” mutatunk, de nem küldünk semmit

    const req = {
      name: text(body['name'], 100),
      phone: phone(body['phone']),
      email: body['email'] ? email(body['email']) : '',
      interest: text(body['interest'], 60, { required: false }), // a látogató nem köteles területet választani
      message: text(body['message'], 2000, { required: false, multiline: true }),
    };
    if (body['consent'] !== true || Object.values(req).some((v) => v === null)) return fail('invalid');

    await mailer.send(contactMail(req as Record<keyof typeof req, string>, config.contactTo));
    return ok();
  });
}
