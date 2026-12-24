import { describe, expect, it } from 'vitest';
import { normalizeEstablishmentTypes, publicEstablishmentTypes } from './establishment-types.js';

describe('establishment types of a business profile', () => {
  it('gives a code from the French label and keeps a code already given', () => {
    expect(
      normalizeEstablishmentTypes([
        { labels: { fr: ' Pharmacie d’hôpital ', en: 'Hospital pharmacy' } },
        { code: 'COMMUNITY', labels: { fr: 'Officine de quartier' } },
      ]),
    ).toEqual([
      { code: 'PHARMACIE_D_HOPITAL', labels: { fr: 'Pharmacie d’hôpital', en: 'Hospital pharmacy', sw: '' } },
      { code: 'COMMUNITY', labels: { fr: 'Officine de quartier', en: '', sw: '' } },
    ]);
  });

  it.each([
    ['not a list', {}],
    ['a type without French', [{ labels: { en: 'Hotel' } }]],
    ['twice the same type', [{ labels: { fr: 'Hôtel' } }, { labels: { fr: 'Hotel' } }]],
    ['a label too long', [{ labels: { fr: 'x'.repeat(81) } }]],
    ['too many types', Array.from({ length: 41 }, (_, i) => ({ labels: { fr: `T${i}` } }))],
  ])('refuses %s', (_name, value) => {
    expect(() => normalizeEstablishmentTypes(value)).toThrow();
  });

  it('reads the asked language, French when the translation is missing, nothing when unset', () => {
    const metadata = {
      establishmentTypes: [
        { code: 'A', labels: { fr: 'Auberge', en: 'Inn', sw: '' } },
        { code: 'B', labels: {} },
        null,
      ],
    };
    expect(publicEstablishmentTypes(metadata, 'en-US')).toEqual([{ code: 'A', label: 'Inn' }]);
    expect(publicEstablishmentTypes(metadata, 'sw')).toEqual([{ code: 'A', label: 'Auberge' }]);
    expect(publicEstablishmentTypes({}, 'fr')).toEqual([]);
  });
});
