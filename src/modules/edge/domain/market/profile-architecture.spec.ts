import { describe, expect, it } from 'vitest';
import { DomainError, ErrorCode } from '../../../../core/domain/errors/domain-error.js';
import {
  assertValidArchitecture,
  deepMergeArchitecture,
  extractOrientation,
  parseProfileArchitecture,
  type ProfileArchitecture,
} from './profile-architecture.js';

const valid: ProfileArchitecture = {
  orientation: 'hybrid',
  status: 'target_to_validate',
  essentialDomains: {
    en: ['Sales', 'Stock'],
    fr: ['Vente', 'Stock'],
  },
  applications: [
    { applicationSlug: 'pos-pharmacy', fitment: 'required' },
    {
      applicationSlug: 'shared-device-infrastructure',
      fitment: 'optional',
      note: { en: 'Hardware dependent', fr: 'Selon le matériel' },
    },
  ],
  boundaryNotes: {
    en: 'POS covers counter sale.',
    fr: 'Le POS gère la vente au comptoir.',
  },
  provenance: {
    evidence: 'PROPOSED',
    source: 'portfolio-wide-business-profile-assessment',
  },
};

describe('profile-architecture', () => {
  it('parses a valid architecture payload', () => {
    expect(parseProfileArchitecture(valid)).toEqual(valid);
  });

  it('returns null for invalid orientation', () => {
    expect(
      parseProfileArchitecture({ ...valid, orientation: 'unknown' }),
    ).toBeNull();
  });

  it('validates application families, coverage, and explicit mobile support', () => {
    const extended: ProfileArchitecture = {
      ...valid,
      applications: [
        {
          applicationSlug: 'pos-pharmacy',
          family: 'pos',
          fitment: 'required',
          coverage: 'not_assessed',
          mobileSupport: {
            assessment: 'recommended',
            platforms: ['android', 'pwa'],
            capabilities: ['offline', 'barcode'],
          },
        },
      ],
    };
    expect(parseProfileArchitecture(extended)).toEqual(extended);
    expect(
      parseProfileArchitecture({
        ...extended,
        applications: [
          {
            ...extended.applications[0],
            mobileSupport: {
              assessment: 'recommended',
              platforms: ['android', 'android'],
              capabilities: [],
            },
          },
        ],
      }),
    ).toBeNull();
  });

  it('assertValidArchitecture throws DomainError', () => {
    expect(() => assertValidArchitecture({ orientation: 'hybrid' })).toThrow(
      DomainError,
    );
    try {
      assertValidArchitecture({ orientation: 'hybrid' });
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError);
      expect((error as DomainError).code).toBe(ErrorCode.VALIDATION_ERROR);
    }
  });

  it('deep-merges partial architecture patches', () => {
    const merged = deepMergeArchitecture(valid, {
      status: 'partially_validated',
      essentialDomains: { fr: ['Vente', 'Inventaire'] },
    });
    expect(merged.status).toBe('partially_validated');
    expect(merged.orientation).toBe('hybrid');
    expect(merged.essentialDomains.en).toEqual(['Sales', 'Stock']);
    expect(merged.essentialDomains.fr).toEqual(['Vente', 'Inventaire']);
    expect(merged.applications).toHaveLength(2);
  });

  it('extractOrientation reads metadata.architecture', () => {
    expect(extractOrientation({ architecture: valid })).toBe('hybrid');
    expect(extractOrientation({ slug: 'pharmacy' })).toBeNull();
  });
});
