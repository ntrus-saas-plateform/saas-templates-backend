import 'reflect-metadata';
import { describe, expect, it } from 'vitest';
import { EDGE_PERMISSIONS_KEY, IS_PUBLIC_KEY } from '../../../../shared/auth/decorators.js';
import { AcquisitionController } from './acquisition.controller.js';
import { EdgeCommercialController } from './commercial.controller.js';
import { EdgeBusinessProfilesController } from './catalog.controller.js';
import { EdgeExperienceController } from './experience.controller.js';

describe('get-started console admin surface authz', () => {
  const cases: Array<{
    label: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    proto: any;
    method: string;
    permission: string;
  }> = [
    {
      label: 'business profile PATCH',
      proto: EdgeBusinessProfilesController.prototype,
      method: 'updateProfile',
      permission: 'platform:profiles:manage',
    },
    {
      label: 'package PATCH',
      proto: EdgeCommercialController.prototype,
      method: 'updatePackageEndpoint',
      permission: 'platform:commercial:packages:manage',
    },
    {
      label: 'addon PATCH',
      proto: EdgeCommercialController.prototype,
      method: 'updateAddonEndpoint',
      permission: 'platform:commercial:addons:manage',
    },
    {
      label: 'form publications GET',
      proto: AcquisitionController.prototype,
      method: 'getFormPublications',
      permission: 'platform:acquisition:read',
    },
    {
      label: 'form publications PATCH',
      proto: AcquisitionController.prototype,
      method: 'patchFormPublication',
      permission: 'platform:acquisition:forms:manage',
    },
    {
      label: 'experience application PATCH',
      proto: EdgeExperienceController.prototype,
      method: 'updateApplicationEndpoint',
      permission: 'platform:experience:manage',
    },
  ];

  for (const { label, proto, method, permission } of cases) {
    it(`${label} requires ${permission}`, () => {
      expect(typeof proto[method]).toBe('function');
      const perms = Reflect.getMetadata(EDGE_PERMISSIONS_KEY, proto[method]);
      expect(perms).toContain(permission);
      expect(Reflect.getMetadata(IS_PUBLIC_KEY, proto[method])).toBeFalsy();
    });
  }
});
