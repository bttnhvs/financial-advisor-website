import { buildCallbackMessage, findInterest, INTERESTS } from './interests';

describe('interests', () => {
  it('has the options in order', () => {
    expect(INTERESTS.map((i) => i.id)).toEqual([
      'lakas', 'auto', 'hitel', 'nyugdij', 'egeszseg', 'megtakaritas', 'vallalati',
      'vallalati-biztositas', 'csoportos-baleset', 'szerzodes-audit', 'tamogatas', 'tarsashaz', 'egyeb',
    ]);
  });

  it('leaves out the name sentence when the name is empty or blank', () => {
    expect(buildCallbackMessage('', 'lakas')).toBe('Jó napot kívánok! Szeretnék tájékoztatást kérni a lakásbiztosítással kapcsolatban. Kérem, hívjon vissza.');
    expect(buildCallbackMessage('   ', 'hitel')).toBe('Jó napot kívánok! Szeretnék tájékoztatást kérni a lakossági bankszámlával vagy hitellel kapcsolatban. Kérem, hívjon vissza.');
  });

  it('uses the trimmed name and the phrase of the chosen interest', () => {
    expect(buildCallbackMessage(' Kiss Péter ', 'vallalati')).toBe(
      'Jó napot kívánok! Kiss Péter vagyok. Szeretnék tájékoztatást kérni a vállalati bankszámlával vagy hitellel kapcsolatban. Kérem, hívjon vissza.',
    );
  });

  it('is general when no interest (or an unknown one) is chosen', () => {
    expect(buildCallbackMessage('', null)).toBe('Jó napot kívánok! Szeretnék tájékoztatást kérni. Kérem, hívjon vissza.');
    expect(buildCallbackMessage('Anna', 'nincs-ilyen')).toBe('Jó napot kívánok! Anna vagyok. Szeretnék tájékoztatást kérni. Kérem, hívjon vissza.');
    expect(findInterest('nincs-ilyen')).toBeUndefined();
  });
});
