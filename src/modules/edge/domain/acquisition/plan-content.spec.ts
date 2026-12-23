import { describe, expect, it } from 'vitest';
import { parsePlanContent, readPlanContent } from './plan-content.js';

const t = (fr: string, en = '', sw = '') => ({ fr, en, sw });

describe('parsePlanContent', () => {
  it('cleans texts, drops empty rows and falls back to French', () => {
    expect(
      parsePlanContent({
        segment: t(' Boutique  indépendante ', 'Independent shop'),
        capabilities: [t('Stocks', 'Stock', 'Akiba'), t(''), t('Caisse')],
      }),
    ).toEqual({
      segment: { fr: 'Boutique indépendante', en: 'Independent shop', sw: 'Boutique indépendante' },
      summary: { fr: '', en: '', sw: '' },
      capabilities: [
        { fr: 'Stocks', en: 'Stock', sw: 'Akiba' },
        { fr: 'Caisse', en: 'Caisse', sw: 'Caisse' },
      ],
    });
  });

  it('refuses a missing segment, no capability, a double or a text without French', () => {
    const capabilities = [t('Stocks')];
    expect(() => parsePlanContent({ capabilities })).toThrow('segment');
    expect(() => parsePlanContent({ segment: t('A'), capabilities: [] })).toThrow('At least one');
    expect(() =>
      parsePlanContent({ segment: t('A'), capabilities: [t('Stocks'), t('stocks')] }),
    ).toThrow('twice');
    expect(() => parsePlanContent({ segment: t('', 'Shop'), capabilities })).toThrow('French');
  });

  it('reads nothing from an unusable value', () => {
    expect(readPlanContent(null)).toBeNull();
    expect(readPlanContent({ segment: 'x' })).toBeNull();
  });
});
