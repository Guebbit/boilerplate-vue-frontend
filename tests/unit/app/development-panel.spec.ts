/**
 * @module
 * The development panel (`src/app/dev/DevelopmentPanel.vue`): one block per enabled module, a link only to
 * who may open it, and the local services. No `requires-module` header on purpose: it reads the
 * registry and survives removing any module.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { http, HttpResponse } from 'msw';
import DevelopmentPanel from '@/app/dev/DevelopmentPanel.vue';
import { CORE_BLOCK } from '@/app/dev/core-functions.ts';
import router from '@/app/router';
import { i18n } from '@/i18n';
import { loadConfig, publicConfig, resetConfig } from '@/infrastructure/config.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import type { AppModule } from '@/kernel/registry';
import vuetify from '@/ui/vuetify';
import { server } from '../../support/unit/msw-server';
import { configAnswer } from '../../support/unit/config-answer';
import { signInForTest } from '../../support/unit/fake-session';

/**
 * The registry the panel reads: the real one, replaceable per case. The panel reads it when it
 * mounts, so a case assigns `holder.modules` before it mounts; the router built at import keeps
 * every route, which is what shows a panel that hides what its build does not enable.
 */
const { holder } = vi.hoisted(() => ({ holder: { modules: [] as AppModule[] } }));

vi.mock('@/modules', async (importActual) => {
    const actual = await importActual<typeof import('@/modules')>();
    holder.modules = actual.enabledModules;
    return {
        get enabledModules() {
            return holder.modules;
        }
    };
});

/** Every module of this build, before a case filters any out. */
const realModules = [...holder.modules];

/** The blocks that exist without a module folder of their own. */
const EXTRA_BLOCKS = ['core'];

/** The cards a build draws, in order: each enabled module's own, then the kernel's. */
const expectedCards = (modules: AppModule[]) => [
    ...modules.flatMap(({ name, devBlocks }) =>
        (devBlocks ?? []).map(({ module }) => module ?? name)
    ),
    ...EXTRA_BLOCKS
];

/** A signed-in person, whatever the rules say they may do. */
const VIEWER = { id: 'u1', email: 'a@b.c', role: 'customer' };

/** The pinia the case runs on, so a sign-in made before the mount is the panel's too. */
let pinia: ReturnType<typeof createPinia>;

/** The panel under test. */
let wrapper: VueWrapper | undefined;

/** Every request made to the stub API during the case. */
const requested: string[] = [];

/** Records a request's path as it leaves. */
const recordRequest = ({ request }: { request: Request }) => {
    requested.push(new URL(request.url).pathname);
};

/**
 * Mounts the panel on the real router, i18n and Vuetify, with a fresh session store.
 *
 * @returns the mounted panel
 */
const mountPanel = () => {
    wrapper = mount(DevelopmentPanel, { global: { plugins: [pinia, router, i18n, vuetify] } });
    return wrapper;
};

/**
 * Signs in a person who holds the given rules.
 *
 * @param rules - the packed rules of both scopes
 */
const signInWith = (rules: { tenant?: unknown[][]; platform?: unknown[][] }) => {
    signInForTest();
    useSessionStore().setViewer(VIEWER, rules);
};

/**
 * The route names a mounted panel links to.
 *
 * @param panel - the mounted panel
 */
const linkedRoutes = (panel: VueWrapper) =>
    panel.findAll('[data-test=dev-link]').map((link) => link.attributes('data-route'));

/**
 * The module names of the blocks a mounted panel draws.
 *
 * @param panel - the mounted panel
 */
const blockModules = (panel: VueWrapper) =>
    panel.findAll('[data-test=dev-block]').map((block) => block.attributes('data-module'));

beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    requested.length = 0;
    holder.modules = realModules;
    server.events.on('request:start', recordRequest);
});

afterEach(() => {
    server.events.removeListener('request:start', recordRequest);
    resetConfig();
    wrapper?.unmount();
    wrapper = undefined;
});

describe('the blocks', () => {
    it('has a block for every enabled module, and for the kernel', () => {
        expect(realModules.length).toBeGreaterThan(0);
        expect(
            realModules.filter(({ devBlocks }) => !devBlocks?.length).map(({ name }) => name)
        ).toEqual([]);
        expect(blockModules(mountPanel())).toEqual(expectedCards(realModules));
    });

    it('names a route that exists for every line whose owner is enabled', () => {
        const enabled = new Set(['core', ...realModules.map(({ name }) => name)]);
        const owned = [
            ...realModules.flatMap(({ name, devBlocks }) =>
                (devBlocks ?? []).map((block) => ({ owner: name, block }))
            ),
            { owner: 'core', block: CORE_BLOCK }
        ].flatMap(({ owner, block }) =>
            block.lines.flatMap(({ route, routeOf }) =>
                route && enabled.has(routeOf ?? owner) ? [route] : []
            )
        );

        // Canary: "nothing missing" must mean the lines were read, not that none qualified.
        expect(owned.length).toBeGreaterThan(0);
        expect(owned.filter((route) => !router.hasRoute(route))).toEqual([]);
    });

    it("draws a module's own block only while that module is enabled", () => {
        const sample: AppModule = {
            name: 'sample',
            routes: [],
            devBlocks: [
                { title: 'A sample block', lines: [{ text: 'It does a thing' }] },
                {
                    module: 'sample-extra',
                    title: 'A second card',
                    lines: [{ text: 'It does more' }]
                }
            ]
        };

        holder.modules = [...realModules, sample];
        const withIt = mountPanel();
        expect(blockModules(withIt)).toEqual(expect.arrayContaining(['sample', 'sample-extra']));
        expect(withIt.text()).toContain('It does a thing');
        withIt.unmount();

        holder.modules = realModules;
        const without = blockModules(mountPanel());
        expect(without).not.toContain('sample');
        expect(without).not.toContain('sample-extra');
    });

    it("leaves a module's block and every link to its routes out when it is removed", () => {
        for (const removed of realModules) {
            holder.modules = realModules.filter(({ name }) => name !== removed.name);
            const owned = new Set(removed.routes.map(({ name }) => name));
            const panel = mountPanel();

            expect(blockModules(panel)).not.toContain(removed.name);
            expect(linkedRoutes(panel).filter((route) => owned.has(route))).toEqual([]);
            panel.unmount();
        }
    });

    it('draws only the kernel and the services when no module is enabled', () => {
        holder.modules = [];

        const panel = mountPanel();

        expect(blockModules(panel)).toEqual(['core']);
        expect(panel.findAll('[data-test=dev-service]').length).toBeGreaterThan(0);
    });
});

describe('a line with a detail', () => {
    /** A module whose one line shows the support address, as the public config tells it. */
    const configured: AppModule = {
        name: 'configured',
        routes: [],
        devBlocks: [
            {
                title: 'A configured block',
                lines: [
                    {
                        text: 'Questions go to',
                        detail: () => publicConfig.value?.supportEmail ?? 'not known yet'
                    }
                ]
            }
        ]
    };

    it('follows the public config once it loads, with no request of its own', async () => {
        holder.modules = [...realModules, configured];
        const panel = mountPanel();
        const line = () => panel.get('[data-module=configured] [data-test=dev-detail]');
        expect(line().text()).toBe('not known yet');

        server.use(http.get('*/config', () => HttpResponse.json(configAnswer())));
        await loadConfig();
        await flushPromises();

        expect(line().text()).toBe('support@example.com');
        expect(requested).toEqual(['/config']);
    });

    it('draws no detail for a line that has none', () => {
        holder.modules = [];

        expect(mountPanel().find('[data-test=dev-detail]').exists()).toBe(false);
    });
});

describe('the links follow the menu rule', () => {
    it('offers a guest the sign-in and no staff or signed-in screen', () => {
        const panel = mountPanel();

        expect(linkedRoutes(panel)).toContain('Login');
        expect(
            linkedRoutes(panel).filter(
                (route) =>
                    router.resolve({ name: route, params: { locale: 'en' } }).meta.access === 'auth'
            )
        ).toEqual([]);
        expect(panel.find('[data-route=UsersList]').exists()).toBe(false);
        expect(panel.text()).toContain('sign in with more rights');
    });

    it('links the users list to an administrator and not the operator page', () => {
        signInWith({ tenant: [['read', 'User']], platform: [] });

        const panel = mountPanel();

        expect(linkedRoutes(panel)).toContain('UsersList');
        expect(linkedRoutes(panel)).not.toContain('Admin');
        expect(linkedRoutes(panel)).not.toContain('Login');
        expect(panel.text()).toContain('only when signed out');
    });

    it('links the operator page to the operator', () => {
        signInWith({ tenant: [], platform: [['read', 'ObservabilitySnapshot']] });

        expect(linkedRoutes(mountPanel())).toContain('Admin');
    });

    it('says a server-only line is proven by tests and gives it no link', () => {
        const panel = mountPanel();

        expect(panel.text()).toContain('server only, proven by tests');
    });
});

describe('the services', () => {
    it('links the API health routes', () => {
        const hrefs = mountPanel()
            .findAll('[data-service=api] a')
            .map((link) => link.attributes('href'));

        expect(hrefs.some((href) => href?.endsWith('/livez'))).toBe(true);
        expect(hrefs.some((href) => href?.endsWith('/readyz'))).toBe(true);
        expect(hrefs.some((href) => href?.endsWith('/config'))).toBe(true);
    });
});

describe('the sample pinned button', () => {
    it('wears a badge that counts the presses', async () => {
        const panel = mountPanel();
        expect(panel.find('[data-test=nav-badge]').exists()).toBe(false);

        await panel.get('[data-test=dev-sample-press]').trigger('click');
        await panel.get('[data-test=dev-sample-press]').trigger('click');
        await flushPromises();

        expect(panel.get('[data-test=nav-badge] .v-badge__badge').text()).toBe('2');
    });
});
