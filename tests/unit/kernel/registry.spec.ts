import { describe, it, expect } from 'vitest';
import type { RouteRecordRaw } from 'vue-router';
import {
    assertUniqueRoutes,
    collectModuleLoadingKeys,
    collectModuleNavigation,
    collectModuleAuditFlags,
    collectModuleAuditTargets,
    collectModuleEventTargets,
    collectModuleLocaleOverrides,
    collectModuleNotices,
    collectModuleRecordRoutes,
    collectModuleRoutes,
    collectModuleSession,
    collectModuleTours,
    groupNavigation,
    sortNavigation
} from '@/kernel/registry';
import type { AppModule, AppNavigationEntry } from '@/kernel/registry';
import type { SessionCredential } from '@/infrastructure/session';

/**
 * The registry decides what "this build" means, so its failures have to be loud and specific. A
 * misconfiguration that starts and then shows a blank page on one navigation is strictly worse
 * than one that refuses to start with the offending path named.
 *
 * Mirrors `<paired-backend>/tests/unit/kernel/registry.test.ts` in the backend boilerplate: same cases, same
 * field names, different runtime.
 */

const makeRoute = (name: string): RouteRecordRaw => ({
    path: name,
    name,
    component: { template: '<div />' }
});

/** A placeholder for `AppNavigationEntry.icon`, required and otherwise irrelevant here. */
const STUB_ICON = { template: '<svg />' };

/** Builds a module with one route named after it. */
const makeModule = (name: string): AppModule => ({
    name,
    routes: [makeRoute(name)]
});

/** Builds a module with one route and the given navigation entries. */
const withNav = (name: string, navigation: AppNavigationEntry[]): AppModule => ({
    name,
    routes: [makeRoute(name)],
    navigation
});

describe('collectModuleRoutes', () => {
    it('concatenates the route records of every enabled module', () => {
        const routes = collectModuleRoutes([makeModule('products'), makeModule('cart')]);

        expect(routes.map((route) => route.name)).toEqual(['products', 'cart']);
    });

    it('refuses two modules declaring the same route name', () => {
        /**
         * Both `makeModule` calls below happen to reuse 'cart' as both name and path — the bug
         * is exactly that vue-router would keep only the later one, silently.
         */
        expect(() =>
            collectModuleRoutes([makeModule('cart'), makeModule('wishlist'), makeModule('cart')])
        ).toThrow('Two routes declare the same name: "cart".');
    });
});

describe('assertUniqueRoutes', () => {
    it('passes routes through unremarked when every name and path is unique', () => {
        expect(() => assertUniqueRoutes([makeRoute('products'), makeRoute('cart')])).not.toThrow();
    });

    it('refuses two routes sharing a name even with different paths', () => {
        const clashing: RouteRecordRaw = { ...makeRoute('cart'), path: 'basket' };

        expect(() => assertUniqueRoutes([makeRoute('cart'), clashing])).toThrow(
            'Two routes declare the same name: "cart".'
        );
    });

    it('refuses two routes sharing a normalised path even with different names', () => {
        const clashing: RouteRecordRaw = { ...makeRoute('basket'), path: '/cart/' };

        expect(() => assertUniqueRoutes([makeRoute('cart'), clashing])).toThrow(
            'Two routes declare the same path: "cart".'
        );
    });

    it('checks a nested route against its ancestors and its siblings, by full path', () => {
        const parent: RouteRecordRaw = {
            path: 'account',
            name: 'Account',
            component: { template: '<div />' },
            children: [makeRoute('profile'), { ...makeRoute('billing'), path: 'profile' }]
        };

        expect(() => assertUniqueRoutes([parent])).toThrow(
            'Two routes declare the same path: "account/profile".'
        );
    });
});

describe('collectModuleNavigation', () => {
    it('concatenates the navigation entries of every enabled module', () => {
        const entries = collectModuleNavigation([
            withNav('products', [
                { name: 'ProductsList', label: 'products', order: 60, icon: STUB_ICON }
            ]),
            withNav('cart', [{ name: 'Cart', label: 'cart', order: 80, icon: STUB_ICON }])
        ]);

        expect(entries.map(({ name }) => name)).toEqual(['ProductsList', 'Cart']);
    });

    it('skips a module that contributes none, rather than yielding a hole', () => {
        const entries = collectModuleNavigation([
            makeModule('orders'),
            withNav('cart', [{ name: 'Cart', label: 'cart', icon: STUB_ICON }])
        ]);

        expect(entries).toHaveLength(1);
    });

    it('returns nothing for a build with no modules at all', () => {
        // The event-portal end state: every domain deleted, the shell still renders its own menu.
        expect(collectModuleNavigation([])).toEqual([]);
    });
});

describe('sortNavigation', () => {
    it('ranks by order regardless of module registration order', () => {
        const sorted = sortNavigation([
            { name: 'Cart', label: 'cart', order: 80, icon: STUB_ICON },
            { name: 'Home', label: 'home', order: 10, icon: STUB_ICON },
            { name: 'Admin', label: 'admin', order: 40, icon: STUB_ICON }
        ]);

        expect(sorted.map(({ name }) => name)).toEqual(['Home', 'Admin', 'Cart']);
    });

    it('puts an entry with no order last, so an unconsidered module cannot jump the menu', () => {
        const sorted = sortNavigation([
            { name: 'Unranked', label: 'unranked', icon: STUB_ICON },
            { name: 'Home', label: 'home', order: 10, icon: STUB_ICON }
        ]);

        expect(sorted.map(({ name }) => name)).toEqual(['Home', 'Unranked']);
    });

    it('does not mutate its argument', () => {
        const entries: AppNavigationEntry[] = [
            { name: 'Cart', label: 'cart', order: 80, icon: STUB_ICON },
            { name: 'Home', label: 'home', order: 10, icon: STUB_ICON }
        ];

        sortNavigation(entries);

        expect(entries.map(({ name }) => name)).toEqual(['Cart', 'Home']);
    });
});

describe('groupNavigation', () => {
    it('buckets entries by section, defaulting an unplaced one to main', () => {
        const groups = groupNavigation([
            { name: 'Profile', label: 'profile', order: 70, section: 'account', icon: STUB_ICON },
            { name: 'Home', label: 'home', order: 10, icon: STUB_ICON },
            { name: 'Admin', label: 'admin', order: 40, section: 'admin', icon: STUB_ICON }
        ]);

        expect(groups.main.map(({ name }) => name)).toEqual(['Home']);
        expect(groups.account.map(({ name }) => name)).toEqual(['Profile']);
        expect(groups.admin.map(({ name }) => name)).toEqual(['Admin']);
    });

    it('keeps every section present, so a consumer can index an empty one without a guard', () => {
        expect(groupNavigation([])).toEqual({ main: [], account: [], admin: [] });
    });

    it('ranks inside each section by order, not by registration order', () => {
        const groups = groupNavigation([
            { name: 'Cart', label: 'cart', order: 80, section: 'account', icon: STUB_ICON },
            { name: 'Profile', label: 'profile', order: 70, section: 'account', icon: STUB_ICON },
            { name: 'Unranked', label: 'unranked', section: 'account', icon: STUB_ICON }
        ]);

        expect(groups.account.map(({ name }) => name)).toEqual(['Profile', 'Cart', 'Unranked']);
    });

    it('does not mutate its argument', () => {
        const entries: AppNavigationEntry[] = [
            { name: 'Cart', label: 'cart', order: 80, icon: STUB_ICON },
            { name: 'Home', label: 'home', order: 10, icon: STUB_ICON }
        ];

        groupNavigation(entries);

        expect(entries.map(({ name }) => name)).toEqual(['Cart', 'Home']);
    });
});

describe('collectModuleLoadingKeys', () => {
    it('flattens the prefixes of the modules that opt in and skips the rest', () => {
        const modules: AppModule[] = [
            { ...makeModule('account'), loadingKeys: ['account'] },
            makeModule('observability'),
            { ...makeModule('webhooks'), loadingKeys: ['webhooks', 'hooks-extra'] }
        ];

        expect(collectModuleLoadingKeys(modules)).toEqual(['account', 'webhooks', 'hooks-extra']);
    });
});

/** One tour step with throwaway copy. */
const tourStep = (tour: string, id: string) => ({
    tour,
    id,
    target: id,
    title: `${id}-title`,
    body: `${id}-body`
});

describe('collectModuleTours', () => {
    it('concatenates the tour steps of every module that has some', () => {
        const steps = collectModuleTours([
            {
                ...makeModule('cart'),
                tours: [tourStep('checkout', 'lines'), tourStep('checkout', 'total')]
            },
            makeModule('orders'),
            { ...makeModule('inventory'), tours: [tourStep('stock-board', 'board')] }
        ]);

        expect(steps.map(({ id }) => id)).toEqual(['lines', 'total', 'board']);
    });

    it('returns nothing for a build with no modules', () => {
        expect(collectModuleTours([])).toEqual([]);
    });
});

describe('collectModuleNotices', () => {
    const entry = { describe: () => 'text' };

    it('merges the notices of every module that declares some, by code', () => {
        const notices = collectModuleNotices([
            { ...makeModule('tasks'), notices: { 'notifications.a': entry } },
            makeModule('orders'),
            { ...makeModule('webhooks'), notices: { 'notifications.b': entry } }
        ]);

        expect(Object.keys(notices)).toEqual(['notifications.a', 'notifications.b']);
    });

    it('refuses a code two modules both declare, naming it', () => {
        expect(() =>
            collectModuleNotices([
                { ...makeModule('tasks'), notices: { 'notifications.a': entry } },
                { ...makeModule('orders'), notices: { 'notifications.a': entry } }
            ])
        ).toThrow('Notice code "notifications.a" is declared by more than one module.');
    });

    it('returns nothing for a build with no modules', () => {
        expect(collectModuleNotices([])).toEqual({});
    });
});

describe('collectModuleRecordRoutes', () => {
    it('merges the record routes of every module that declares some, by link type', () => {
        const routes = collectModuleRecordRoutes([
            { ...makeModule('tasks'), recordRoutes: { user: 'UserTarget' } },
            makeModule('quiet'),
            { ...makeModule('other'), recordRoutes: { thing: 'ThingTarget' } }
        ]);

        expect(routes).toEqual({ user: 'UserTarget', thing: 'ThingTarget' });
    });

    it('refuses a link type two modules both declare, naming it', () => {
        expect(() =>
            collectModuleRecordRoutes([
                { ...makeModule('tasks'), recordRoutes: { user: 'UserTarget' } },
                { ...makeModule('other'), recordRoutes: { user: 'OtherTarget' } }
            ])
        ).toThrow('Record link type "user" is declared by more than one module.');
    });
});

describe('collectModuleAuditTargets', () => {
    it('merges the audit targets of every module that declares some, by target type', () => {
        const targets = collectModuleAuditTargets([
            { ...makeModule('users'), auditTargets: { user: 'UserTarget' } },
            makeModule('quiet'),
            { ...makeModule('other'), auditTargets: { thing: 'ThingTarget' } }
        ]);

        expect(targets).toEqual({ user: 'UserTarget', thing: 'ThingTarget' });
    });

    it('refuses a target type two modules both declare, naming it', () => {
        expect(() =>
            collectModuleAuditTargets([
                { ...makeModule('users'), auditTargets: { user: 'UserTarget' } },
                { ...makeModule('other'), auditTargets: { user: 'OtherTarget' } }
            ])
        ).toThrow('Audit target type "user" is declared by more than one module.');
    });
});

describe('collectModuleAuditFlags', () => {
    it('collects the flags of every module that declares some, in module order', () => {
        const flags = collectModuleAuditFlags([
            { ...makeModule('orders'), auditFlags: ['ownOrder', 'ownRefund'] },
            makeModule('quiet'),
            { ...makeModule('other'), auditFlags: ['thing'] }
        ]);

        expect(flags).toEqual(['ownOrder', 'ownRefund', 'thing']);
    });

    it('collects nothing when no module declares a flag', () => {
        expect(collectModuleAuditFlags([makeModule('quiet')])).toEqual([]);
    });

    it('refuses a flag two modules both declare, naming it', () => {
        expect(() =>
            collectModuleAuditFlags([
                { ...makeModule('orders'), auditFlags: ['ownOrder'] },
                { ...makeModule('other'), auditFlags: ['ownOrder'] }
            ])
        ).toThrow('Audit flag "ownOrder" is declared by more than one module.');
    });
});

describe('collectModuleEventTargets', () => {
    it('merges the event targets of every module, keeping a gone-record marker', () => {
        const targets = collectModuleEventTargets([
            {
                ...makeModule('users'),
                eventTargets: { user: 'UserTarget', 'user.erased': false }
            },
            makeModule('quiet'),
            { ...makeModule('other'), eventTargets: { thing: 'ThingTarget' } }
        ]);

        expect(targets).toEqual({
            user: 'UserTarget',
            'user.erased': false,
            thing: 'ThingTarget'
        });
    });

    it('refuses a family two modules both declare, naming it', () => {
        expect(() =>
            collectModuleEventTargets([
                { ...makeModule('users'), eventTargets: { user: 'UserTarget' } },
                { ...makeModule('other'), eventTargets: { user: 'OtherTarget' } }
            ])
        ).toThrow('Event target "user" is declared by more than one module.');
    });
});

describe('collectModuleLocaleOverrides', () => {
    /** The two reads a module declares, as a fixed source. */
    const source = {
        listLocales: () => Promise.resolve({ locales: [], default: 'en', fallback: 'en' }),
        getLocaleMessages: () => Promise.resolve({})
    };

    it('hands back the one module source', () => {
        expect(
            collectModuleLocaleOverrides([
                makeModule('quiet'),
                { ...makeModule('locales'), localeOverrides: source }
            ])
        ).toBe(source);
    });

    it('answers nothing when no module declares one', () => {
        expect(collectModuleLocaleOverrides([makeModule('quiet')])).toBeUndefined();
    });

    it('refuses two modules that both declare one', () => {
        expect(() =>
            collectModuleLocaleOverrides([
                { ...makeModule('locales'), localeOverrides: source },
                { ...makeModule('other'), localeOverrides: source }
            ])
        ).toThrow('Locale overrides are declared by more than one module.');
    });
});

describe('collectModuleSession', () => {
    /** A credential that holds nothing; only its identity matters here. */
    const credential: SessionCredential = {
        authorize: () => {},
        authorizeFetch: () => {},
        hasSession: () => false,
        restore: () => Promise.resolve(),
        onUnauthorized: (error) => Promise.reject(error),
        noteActivity: () => {}
    };

    it('hands back the one module credential', () => {
        expect(
            collectModuleSession([
                makeModule('quiet'),
                { ...makeModule('account'), session: credential }
            ])
        ).toBe(credential);
    });

    it('answers nothing when no module proves a session', () => {
        expect(collectModuleSession([makeModule('quiet')])).toBeUndefined();
    });

    it('refuses two modules that both declare one', () => {
        expect(() =>
            collectModuleSession([
                { ...makeModule('account'), session: credential },
                { ...makeModule('other'), session: credential }
            ])
        ).toThrow('A session credential is declared by more than one module.');
    });
});
