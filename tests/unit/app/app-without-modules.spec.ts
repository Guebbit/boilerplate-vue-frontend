/**
 * @module
 * The app with ZERO modules: `App` mounted on the real router, pinia, i18n and Vuetify, in the
 * order `src/main.ts` installs them, with `enabledModules` empty.
 *
 * This is the shell's own contract: whatever a module contributes, the shell works without it.
 * It carries no `requires-module` / `requires-any-module` header on purpose — it must survive a
 * strip of every module (`docs/understand/modules-adding-and-deleting.md#a-build-with-zero-modules`).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { http, HttpResponse } from 'msw';
import { VueQueryPlugin } from '@tanstack/vue-query';
import App from '@/App.vue';
import router from '@/app/router';
import { bundledLocales, i18n, supportedLanguages } from '@/i18n';
import { loadConfig, resetConfig } from '@/infrastructure/config.ts';
import { mergeRemoteLocales } from '@/infrastructure/locale-overrides.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { SLOTS_KEY } from '@/kernel/slots';
import { collectModuleSlots } from '@/kernel/registry';
import vuetify from '@/ui/vuetify';
import { server } from '../../support/unit/msw-server';
import { configAnswer } from '../../support/unit/config-answer';
import { wireModulesIntoCore } from '../../support/unit/wire-modules';

vi.mock('@/modules', () => ({ enabledModules: [] }));

/** Who runs the site, as `GET /config` answers it; a module-owned footer line would print it. */
const OPERATOR_NAME = 'Zero Modules Operator Srl';

/** The first path segments a module owns the calls for; none may be asked in a zero-module build. */
const MODULE_PATHS = ['/account', '/locales', '/antibot', '/analytics'];

/** Every request the app made to the stub API during the test. */
const requested: string[] = [];

/** Records each request's path as it leaves; an unanswered one is refused by the shared server. */
const recordRequest = ({ request }: { request: Request }) => {
    requested.push(new URL(request.url).pathname);
};

/**
 * Mounts the whole app, as `main.ts` does, and waits for the first navigation.
 *
 * @param path - the address the visitor opens
 */
const mountApp = (path: string) => {
    const pinia = createPinia();
    setActivePinia(pinia);
    wireModulesIntoCore();
    const wrapper = mount(App, {
        attachTo: document.body,
        global: {
            plugins: [pinia, router, i18n, vuetify, [VueQueryPlugin, { queryClient }]],
            provide: { [SLOTS_KEY as symbol]: collectModuleSlots([]) }
        }
    });
    // The boot read of the language manifest `main.ts` makes before mounting: nothing to ask here.
    return (
        mergeRemoteLocales()
            // The public config carries the operator. A module's setup asks for it in a real build,
            // so a footer that drew the operator itself would find it here.
            .then(() => loadConfig())
            .then(() => router.push(path))
            .then(() => router.isReady())
            .then(() => flushPromises())
            .then(() => wrapper)
    );
};

describe('the app with zero modules', () => {
    let wrapper: VueWrapper | undefined;

    beforeEach(() => {
        requested.length = 0;
        // jsdom has no `scrollTo`; the router's scroll behaviour calls it on every navigation.
        vi.spyOn(globalThis, 'scrollTo').mockImplementation(() => {});
        server.events.on('request:start', recordRequest);
        server.use(
            http.get('*/config', () =>
                HttpResponse.json(configAnswer({ operator: { legalName: OPERATOR_NAME } }))
            )
        );
    });

    afterEach(() => {
        resetConfig();
        vi.restoreAllMocks();
        server.events.removeListener('request:start', recordRequest);
        wrapper?.unmount();
        wrapper = undefined;
    });

    it('renders the home page with no contribution, and asks no module for anything', async () => {
        wrapper = await mountApp('/en');

        expect(wrapper.find('#home-page').exists()).toBe(true);
        expect(
            requested.filter((path) => MODULE_PATHS.some((prefix) => path.startsWith(prefix)))
        ).toEqual([]);
    });

    it('offers no sign-in, sign-up or sign-out entry', async () => {
        wrapper = await mountApp('/en');

        expect(wrapper.find('[data-test=nav-login-link]').exists()).toBe(false);
        expect(wrapper.find('[data-test=nav-login-link-mobile]').exists()).toBe(false);
        expect(wrapper.find('[data-test=logout]').exists()).toBe(false);
        expect(router.hasRoute('Login')).toBe(false);
        expect(router.hasRoute('Signup')).toBe(false);
    });

    it('draws the footer without the operator line', async () => {
        wrapper = await mountApp('/en');

        expect(requested).toContain('/config');
        expect(wrapper.find('footer').exists()).toBe(true);
        expect(document.body.textContent).not.toContain(OPERATOR_NAME);
    });

    it('sends an unknown path to the 404 page', async () => {
        wrapper = await mountApp('/en/nowhere-at-all');

        expect(router.currentRoute.value.name).toBe('Error');
        expect(router.currentRoute.value.params.status).toBe('404');
        expect(wrapper.find('#error-page').exists()).toBe(true);
    });

    it('offers the bundled languages only', async () => {
        wrapper = await mountApp('/en');

        expect(supportedLanguages).toEqual(bundledLocales);
        expect(requested.filter((path) => path.startsWith('/locales'))).toEqual([]);
    });
});
