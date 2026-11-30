// requires-any-module
/**
 * Every enabled module sits on the `core | shop` axis — the `tier:` tag in its own
 * `src/modules/<name>/module.yaml`, the FE mirror of the backend's tier tag,
 * read by `scripts/module-manifest.ts`.
 *
 * A module with no `module.yaml`, or tags without exactly one tier, fails here rather than defaulting
 * silently, which is what makes adding one a deliberate choice instead of an omission nobody
 * notices. `eslint.config.ts`'s `core-may-not-import-shop` rule reads the same tiers to
 * lock the direction in at import time; this spec is the completeness half of that guarantee.
 */

import { describe, expect, it } from 'vitest';
import { enabledModules } from '@/modules';
import {
    moduleFolderNames,
    moduleTiers,
    moduleManifestProblems
} from '../../scripts/module-manifest';

describe('every module sits on the core | shop axis', () => {
    it('gives every module folder a valid module.yaml tier', () => {
        expect(moduleManifestProblems).toEqual([]);
    });

    it('gives every enabled module a tier', () => {
        const missing = enabledModules
            .filter(({ name }) => !moduleTiers[name])
            .map(({ name }) => `Module "${name}" has no tier in src/modules/${name}/module.yaml.`);

        expect(missing).toEqual([]);
    });

    it('has a module folder for every enabled module and the other way round', () => {
        const names = enabledModules.map(({ name }) => name).toSorted();

        expect(names).toEqual([...moduleFolderNames].toSorted());
    });

    /**
     * The guard on the guard: an empty registry, or no module.yaml read at all, would satisfy
     * the checks above by checking nothing. A floor of 1 rather than this demo's module count —
     * deleting a domain must not also delete the canary.
     */
    it('is checking a non-empty set of modules and tiers', () => {
        expect(enabledModules.length).toBeGreaterThanOrEqual(1);
        expect(Object.keys(moduleTiers).length).toBeGreaterThanOrEqual(1);
    });
});
