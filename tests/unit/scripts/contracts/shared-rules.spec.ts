/**
 * `scripts/contracts/shared-rules/*` — the frontend's rules registry: every YAML under
 * `shared/rules/` obeys its schema, and the browser-storage merge refuses each way the backend's
 * cookie list and the frontend's display order can disagree.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { buildBrowserStorage } from '../../../../scripts/contracts/shared-rules/browser-storage';
import {
    SHARED_RULES,
    browserStorageSchema,
    buildCopyTerms,
    buildStaticPages,
    copyTermsSchema,
    syncedCookiesSchema
} from '../../../../scripts/contracts/shared-rules/rules';
import type { LoadRules } from '../../../../scripts/contracts/shared-rules/rules';

/** Parses a repo file with a schema, as `generate-shared-rules.ts` does. */
const load: LoadRules = (relative, schema) => schema.parse(parse(readFileSync(relative, 'utf8')));

describe('the registry', () => {
    it.each(Object.entries(SHARED_RULES))('%s: the committed YAML obeys its schema', (_n, rule) => {
        expect(() => load(rule.source, rule.schema)).not.toThrow();
    });

    it('lists the three rules, so an emptied registry cannot pass', () => {
        expect(Object.keys(SHARED_RULES).toSorted()).toEqual([
            'browser-storage',
            'copy-terms',
            'static-pages'
        ]);
    });

    it('writes each rule to a distinct generated file', () => {
        const outs = Object.values(SHARED_RULES).map(({ generate }) => generate.out);

        expect(new Set(outs).size).toBe(outs.length);
    });
});

describe('the copy-terms schema', () => {
    it('refuses a locale with no term, a term replaced by itself, and a word that is not plain', () => {
        expect(copyTermsSchema.safeParse({ terms: { en: {} } }).success).toBe(false);
        expect(copyTermsSchema.safeParse({ terms: { en: { click: 'click' } } }).success).toBe(
            false
        );
        expect(copyTermsSchema.safeParse({ terms: { en: { Click: 'select' } } }).success).toBe(
            false
        );
        expect(copyTermsSchema.safeParse({ terms: { english: { click: 'select' } } }).success).toBe(
            false
        );
    });

    it('takes a multi-word term', () => {
        expect(copyTermsSchema.safeParse({ terms: { en: { 'log in': 'sign in' } } }).success).toBe(
            true
        );
    });
});

/** A fake file system: the parsed YAML by repo-relative path, read through the real schema. */
const reading =
    (files: Record<string, unknown>): LoadRules =>
    (relative, schema) =>
        schema.parse(files[relative]);

/** The shell's own list, as the fake file system holds it. */
const shared = { 'shared/rules/static-pages.yaml': { pages: ['terms', 'privacy'] } };

/** The fake file system with one module's fragment added to the shell's list. */
const withFragment = (fragment: unknown): LoadRules =>
    reading({ ...shared, 'src/modules/alpha/static-pages.yaml': fragment });

describe('buildStaticPages', () => {
    it("lists the shell's pages, then each module's by the order modulesWith gives", () => {
        const load = reading({
            ...shared,
            'src/modules/alpha/static-pages.yaml': { pages: ['about'] },
            'src/modules/beta/static-pages.yaml': { pages: ['faq', 'help'] }
        });

        expect(buildStaticPages(load, () => ['alpha', 'beta'])).toEqual({
            pages: ['terms', 'privacy', 'about', 'faq', 'help']
        });
    });

    it('is how the registry builds the static-pages rule', () => {
        const load = reading({
            ...shared,
            'src/modules/alpha/static-pages.yaml': { pages: ['about'] }
        });

        expect(SHARED_RULES['static-pages'].derive(load, () => ['alpha'])).toEqual({
            pages: ['terms', 'privacy', 'about']
        });
    });

    it('is the shared file alone when no module carries a fragment', () => {
        expect(buildStaticPages(reading(shared), () => [])).toEqual(
            shared['shared/rules/static-pages.yaml']
        );
    });

    it('asks only for the fragment file name', () => {
        const asked: string[] = [];

        buildStaticPages(reading(shared), (file) => {
            asked.push(file);
            return [];
        });

        expect(asked).toEqual(['static-pages.yaml']);
    });

    it('refuses a page the shell and a module both declare, and one two modules declare', () => {
        const both = withFragment({ pages: ['terms'] });
        const twoModules = reading({
            ...shared,
            'src/modules/alpha/static-pages.yaml': { pages: ['about'] },
            'src/modules/beta/static-pages.yaml': { pages: ['about'] }
        });

        expect(() => buildStaticPages(both, () => ['alpha'])).toThrow(
            'static-pages: terms is declared twice'
        );
        expect(() => buildStaticPages(twoModules, () => ['alpha', 'beta'])).toThrow(
            'static-pages: about is declared twice'
        );
    });

    it('refuses a fragment that is not the shared shape', () => {
        expect(() => buildStaticPages(withFragment({ pages: [] }), () => ['alpha'])).toThrow();
        expect(() =>
            buildStaticPages(withFragment({ pages: ['About'] }), () => ['alpha'])
        ).toThrow();
        expect(() =>
            buildStaticPages(withFragment({ pages: ['faq'], extra: 1 }), () => ['alpha'])
        ).toThrow();
    });
});

/** The shared glossary, as the fake file system holds it. */
const sharedTerms = {
    'shared/rules/copy-terms.yaml': {
        terms: { en: { click: 'select' }, it: { clicca: 'seleziona' } }
    }
};

/** The fake file system with one module's glossary fragment added to the shared one. */
const withTerms = (fragment: unknown): LoadRules =>
    reading({ ...sharedTerms, 'src/modules/alpha/copy-terms.yaml': fragment });

describe('buildCopyTerms', () => {
    it("lists the shared terms, then each module's, per locale", () => {
        const load = reading({
            ...sharedTerms,
            'src/modules/alpha/copy-terms.yaml': { terms: { en: { basket: 'cart' } } },
            'src/modules/beta/copy-terms.yaml': {
                terms: { en: { cestino: 'bin' }, it: { cestino: 'carrello' } }
            }
        });

        const merged = buildCopyTerms(load, () => ['alpha', 'beta']);

        expect(merged).toEqual({
            terms: {
                en: { click: 'select', basket: 'cart', cestino: 'bin' },
                it: { clicca: 'seleziona', cestino: 'carrello' }
            }
        });
        expect(Object.keys(merged.terms.en ?? {})).toEqual(['click', 'basket', 'cestino']);
    });

    it('is how the registry builds the copy-terms rule', () => {
        const load = withTerms({ terms: { en: { basket: 'cart' } } });

        expect(SHARED_RULES['copy-terms'].derive(load, () => ['alpha'])).toEqual({
            terms: { en: { click: 'select', basket: 'cart' }, it: { clicca: 'seleziona' } }
        });
    });

    it('is the shared file alone when no module carries a fragment', () => {
        expect(buildCopyTerms(reading(sharedTerms), () => [])).toEqual(
            sharedTerms['shared/rules/copy-terms.yaml']
        );
    });

    it('asks only for the fragment file name', () => {
        const asked: string[] = [];

        buildCopyTerms(reading(sharedTerms), (file) => {
            asked.push(file);
            return [];
        });

        expect(asked).toEqual(['copy-terms.yaml']);
    });

    it('refuses a word the shared file and a module both declare, and one two modules declare', () => {
        const both = withTerms({ terms: { en: { click: 'press' } } });
        const twoModules = reading({
            ...sharedTerms,
            'src/modules/alpha/copy-terms.yaml': { terms: { it: { cestino: 'carrello' } } },
            'src/modules/beta/copy-terms.yaml': { terms: { it: { cestino: 'borsa' } } }
        });

        expect(() => buildCopyTerms(both, () => ['alpha'])).toThrow(
            'copy-terms: en "click" is declared twice'
        );
        expect(() => buildCopyTerms(twoModules, () => ['alpha', 'beta'])).toThrow(
            'copy-terms: it "cestino" is declared twice'
        );
    });

    it('refuses a fragment that is not the shared shape', () => {
        expect(() => buildCopyTerms(withTerms({ terms: { en: {} } }), () => ['alpha'])).toThrow();
        expect(() =>
            buildCopyTerms(withTerms({ terms: { en: { Basket: 'cart' } } }), () => ['alpha'])
        ).toThrow();
        expect(() =>
            buildCopyTerms(withTerms({ terms: { en: { basket: 'basket' } } }), () => ['alpha'])
        ).toThrow();
        expect(() =>
            buildCopyTerms(withTerms({ terms: { en: { basket: 'cart' } }, extra: 1 }), () => [
                'alpha'
            ])
        ).toThrow();
    });
});

/** One backend cookie row. */
const cookie = (name: string) => ({
    name,
    setter: 'backend' as const,
    kind: 'cookie' as const,
    necessity: 'necessary' as const
});

/** One frontend row, in a group. */
const stored = (name: string, group: 'sign-in' | 'choices' | 'cart' | 'consent' = 'choices') => ({
    name,
    setter: 'frontend' as const,
    kind: 'localStorage' as const,
    necessity: 'necessary' as const,
    group
});

describe('buildBrowserStorage', () => {
    const synced = { cookies: { session: cookie('__Host-session') } };
    // `sign-in` and `choices` each hold a shell row AND a module row, so the order inside a group is exercised.
    const shell = {
        items: {
            theme: stored('theme'),
            shellKey: stored('shellKey', 'sign-in'),
            consent: stored('consent', 'consent')
        }
    };
    const modules = {
        cart: {
            items: { guestCart: stored('guestCart', 'cart'), cartHint: stored('cartHint') }
        },
        'admin-key': { items: { adminKey: stored('app:admin-key', 'sign-in') } }
    };

    it('lists the groups in order, and inside one the backend, then the shell, then each module', () => {
        const { items, names } = buildBrowserStorage(shell, modules, synced);

        expect(items.map(({ id }) => id)).toEqual([
            'session',
            'shellKey',
            'adminKey',
            'theme',
            'cartHint',
            'guestCart',
            'consent'
        ]);
        expect(names).toMatchObject({ session: '__Host-session', guestCart: 'guestCart' });
    });

    it('names who lists each row', () => {
        const { items } = buildBrowserStorage(shell, modules, synced);

        expect(items.map(({ id, owner }) => [id, owner])).toEqual([
            ['session', 'backend'],
            ['shellKey', 'shell'],
            ['adminKey', 'admin-key'],
            ['theme', 'shell'],
            ['cartHint', 'cart'],
            ['guestCart', 'cart'],
            ['consent', 'shell']
        ]);
    });

    it("drops a module's rows with the module", () => {
        const { items } = buildBrowserStorage(shell, { cart: modules.cart }, synced);

        expect(items.map(({ id }) => id)).not.toContain('adminKey');
        expect(items.map(({ id }) => id)).toContain('guestCart');
    });

    it('places a cookie the backend adds without being told where', () => {
        const grown = { cookies: { ...synced.cookies, extra: cookie('extra') } };

        expect(buildBrowserStorage(shell, modules, grown).items.map(({ id }) => id)).toContain(
            'extra'
        );
    });

    it('fails when an own row reuses a backend id', () => {
        const clash = { items: { session: stored('other') } };

        expect(() => buildBrowserStorage(clash, modules, synced)).toThrow(
            /session is also a backend cookie/
        );
    });

    it('fails when a module redeclares a shell row, naming both', () => {
        expect(() =>
            buildBrowserStorage(shell, { cart: { items: { theme: stored('other') } } }, synced)
        ).toThrow(/theme is declared by both shell and cart/);
    });

    it('fails when two rows share a stored name', () => {
        const twin = { items: { cart: stored('__Host-session') } };

        expect(() => buildBrowserStorage(twin, {}, synced)).toThrow(/share a stored name/);
    });

    it('is refused by the schema for a group it does not know, or a row with none', () => {
        const row = stored('x');

        expect(
            browserStorageSchema.safeParse({ items: { x: { ...row, group: 'misc' } } }).success
        ).toBe(false);
        expect(
            browserStorageSchema.safeParse({ items: { x: { ...row, group: undefined } } }).success
        ).toBe(false);
    });
});

describe('the real inventory', () => {
    const backend = load('contracts/cookies.yaml', syncedCookiesSchema);
    const shell = load('shared/rules/browser-storage.yaml', browserStorageSchema);
    // Every module of this tier that declares rows, read the way the generator reads them.
    const declared = Object.fromEntries(
        readdirSync('src/modules')
            .filter((module) => existsSync(`src/modules/${module}/browser-storage.yaml`))
            .map((module) => [
                module,
                load(`src/modules/${module}/browser-storage.yaml`, browserStorageSchema)
            ])
    );

    it('builds without a refusal, with every backend cookie and every module row in it', () => {
        const ids = Object.keys(backend.cookies);
        const built = buildBrowserStorage(shell, declared, backend);
        const moduleIds = Object.values(declared).flatMap(({ items }) => Object.keys(items));

        expect(ids.length).toBeGreaterThan(0);
        expect(moduleIds.length).toBeGreaterThan(0);
        expect(built.items.map(({ id }) => id)).toEqual(
            expect.arrayContaining([...ids, ...moduleIds])
        );
    });
});
