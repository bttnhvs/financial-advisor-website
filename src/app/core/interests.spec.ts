import { buildCallbackMessage, findInterest, INTERESTS } from './interests';

describe('interests', () => {
  it('has the 9 options from the spec', () => {
    expect(INTERESTS.map((i) => i.id)).toEqual([
      'lakas', 'auto', 'hitel', 'nyugdij', 'egeszseg', 'megtakaritas', 'vallalati', 'tarsashaz', 'egyeb',
    ]);
  });

  it('uses XY when the name is empty or blank', () => {
    expect(buildCallbackMessage('', 'lakas')).toBe('Helló, XY vagyok, érdekelne a lakásbiztosítás.');
    expect(buildCallbackMessage('   ', 'hitel')).toBe('Helló, XY vagyok, érdekelne egy hitel.');
  });

  it('uses the trimmed name and the phrase of the chosen interest', () => {
    expect(buildCallbackMessage(' Kiss Péter ', 'vallalati')).toBe(
      'Helló, Kiss Péter vagyok, érdekelne a vállalati bankszámla vagy hitel.',
    );
  });

  it('falls back to the default interest for an unknown id', () => {
    expect(buildCallbackMessage('Anna', 'nincs-ilyen')).toBe('Helló, Anna vagyok, érdekelne a lakásbiztosítás.');
    expect(findInterest('nincs-ilyen')).toBeUndefined();
  });
});
