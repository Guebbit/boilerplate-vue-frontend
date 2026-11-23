/**
 * `scripts/module-manifest.ts` — the loader of every module's `group` and `dependsOn`, and the
 * graph walk. A scratch `src/modules` tree drives the loader's refusals; a fixture graph drives
 * the cycle check. The real tree is asserted in `tests/cross-cutting/module-groups.spec.ts`, and
 * its graph is walked at lint time by `eslint.config.ts`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
    assertAcyclicModuleEdges,
    demoModuleNames,
    loadModuleManifest,
    moduleDependsOn,
    resolveStripModules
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
    it('reads group and dependsOn, and leaves a module with no dependsOn out of the edges', () => {
        addModule('cart', 'group: shop\ndependsOn:\n    - products\n    - addresses\n');
        addModule('account', 'group: core\n');

        const manifest = loadModuleManifest(root);

        expect(manifest.groups).toEqual({ cart: 'shop', account: 'core' });
        expect(manifest.edges).toEqual({ cart: ['products', 'addresses'] });
        expect(manifest.problems).toEqual([]);
    });

    it('accepts string tags and reports a non-string one', () => {
        addModule('account', 'group: core\ntags:\n    - auth\n');
        addModule('cart', 'group: shop\ntags:\n    - 1\n');

        const manifest = loadModuleManifest(root);

        expect(manifest.groups).toEqual({ account: 'core' });
        expect(manifest.problems).toEqual([
            'Module "cart" has a "tags" that is not a list of strings.'
        ]);
    });

    it('reports a module with no module.yaml', () => {
        addModule('cart');

        const manifest = loadModuleManifest(root);

        expect(manifest.problems).toEqual(['Module "cart" has no module.yaml.']);
        expect(manifest.groups).toEqual({});
    });

    it('reports an invalid or missing group', () => {
        addModule('cart', 'group: retail\n');
        addModule('users', 'dependsOn:\n    - account\n');

        const manifest = loadModuleManifest(root);

        expect(manifest.problems).toHaveLength(2);
        expect(manifest.groups).toEqual({});
    });
});

describe('demoModuleNames', () => {
    it('picks the shop and example groups, never core', () => {
        expect(demoModuleNames({ a: 'core', b: 'shop', c: 'example', d: 'core' })).toEqual([
            'b',
            'c'
        ]);
    });
});

describe('resolveStripModules', () => {
    const folders = ['users', 'cart', 'orders', 'example'];
    const edges = { orders: ['cart'] };

    it('takes the demo modules when the flag is absent', () => {
        expect(resolveStripModules([])).toEqual(demoModuleNames());
    });

    it('takes exactly the named modules, so `example` stays unless it is listed', () => {
        expect(resolveStripModules(['--modules', 'orders, cart,orders'], folders, edges)).toEqual([
            'orders',
            'cart'
        ]);
        expect(resolveStripModules(['--modules=cart,orders,example'], folders, edges)).toEqual([
            'cart',
            'orders',
            'example'
        ]);
    });

    it.each([
        ['a bare flag', ['--modules'], /names no module/u],
        ['an empty list', ['--modules='], /names no module/u],
        ['a folder that is not a module', ['--modules=cart,nope'], /no such module: nope/u],
        [
            'a list that keeps a module needing a stripped one',
            ['--modules=cart'],
            /orders depends on cart/u
        ]
    ])('refuses %s', (_case, argv, message) => {
        expect(() => resolveStripModules(argv, folders, edges)).toThrow(message);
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
