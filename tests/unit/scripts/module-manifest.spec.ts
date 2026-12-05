/**
 * `scripts/module-manifest.ts` — the loader of every module's tier and `dependsOn`, and the
 * graph walk. A scratch `src/modules` tree drives the loader's refusals; a fixture graph drives
 * the cycle check. The real tree is asserted in the module-groups cross-cutting spec, and
 * its graph is walked at lint time by `eslint.config.ts`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
    assertAcyclicModuleEdges,
    loadModuleManifest,
    moduleDependsOn
} from '../../../scripts/module-manifest';

/** The scratch `src/modules` root, fresh per case. */
let root: string;

/** Creates a module folder, with a `module.yaml` when `yaml` is given. */
const addModule = (name: string, yaml?: string): void => {
    mkdirSync(path.join(root, name), { recursive: true });
    if (yaml !== undefined) writeFileSync(path.join(root, name, 'module.yaml'), yaml);
};

beforeEach(() => {
    root = mkdtempSync(path.join(os.tmpdir(), 'module-manifest-'));
});

afterEach(() => {
    rmSync(root, { recursive: true, force: true });
});

describe('loadModuleManifest', () => {
    it('reads the tier and dependsOn, and leaves a module with no dependsOn out of the edges', () => {
        addModule('cart', 'tags: [tier:shop]\ndependsOn:\n    - products\n    - addresses\n');
        addModule('account', 'tags: [tier:core]\n');

        const manifest = loadModuleManifest(root);

        expect(manifest.tiers).toEqual({ cart: 'shop', account: 'core' });
        expect(manifest.edges).toEqual({ cart: ['products', 'addresses'] });
        expect(manifest.problems).toEqual([]);
    });

    it('accepts free-form tags beside the tier and reports a non-string one', () => {
        addModule('account', 'tags:\n    - tier:core\n    - auth\n');
        addModule('cart', 'tags:\n    - tier:shop\n    - 1\n');

        const manifest = loadModuleManifest(root);

        expect(manifest.tiers).toEqual({ account: 'core' });
        expect(manifest.problems).toEqual([
            'Module "cart" has a "tags" that is not a list of strings.'
        ]);
    });

    it('accepts tier:empty', () => {
        addModule('keys', 'tags: [tier:empty]\n');

        expect(loadModuleManifest(root).tiers).toEqual({ keys: 'empty' });
    });

    it('reports a module with no module.yaml', () => {
        addModule('cart');

        const manifest = loadModuleManifest(root);

        expect(manifest.problems).toEqual(['Module "cart" has no module.yaml.']);
        expect(manifest.tiers).toEqual({});
    });

    it.each([
        ['an unknown tier', 'tags: [tier:retail]\n'],
        ['no tier tag', 'tags: [auth]\n'],
        ['no tags at all', 'dependsOn:\n    - account\n'],
        ['two tier tags', 'tags: [tier:core, tier:shop]\n']
    ])('reports %s', (_case, yaml) => {
        addModule('cart', yaml);

        const manifest = loadModuleManifest(root);

        expect(manifest.problems).toEqual([
            'Module "cart" must have exactly one tier tag in its module.yaml tags (tier:empty | tier:core | tier:shop).'
        ]);
        expect(manifest.tiers).toEqual({});
    });
});

describe('assertAcyclicModuleEdges', () => {
    it('passes the real dependsOn graph', () => {
        expect(() => assertAcyclicModuleEdges(moduleDependsOn)).not.toThrow();
    });

    it('refuses a direct cycle between two modules', () => {
        expect(() => assertAcyclicModuleEdges({ cart: ['orders'], orders: ['cart'] })).toThrow(
            'dependsOn has a cycle'
        );
    });

    it('refuses a longer cycle, not only a direct one', () => {
        expect(() => assertAcyclicModuleEdges({ a: ['b'], b: ['c'], c: ['a'] })).toThrow(
            'dependsOn has a cycle'
        );
    });

    it('allows a value naming no FE folder of its own — a backend-only module', () => {
        // `account: ['addresses']` in production: `addresses` owns no `src/modules/addresses`.
        expect(() => assertAcyclicModuleEdges({ account: ['addresses'] })).not.toThrow();
    });

    it('allows a diamond — two modules sharing a dependency is not a cycle', () => {
        expect(() =>
            assertAcyclicModuleEdges({ orders: ['cart', 'payments'], cart: ['payments'] })
        ).not.toThrow();
    });
});
