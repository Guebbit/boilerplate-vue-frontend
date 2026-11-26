/**
 * @module
 * `LayoutDefault.vue` — the shell the router now mounts once, as the layout for every
 * route, reading the hero's title/opt-out/centering straight off the matched route's own `meta`
 * instead of props a view used to pass it. The chrome components (`AppNavigation`, the health and
 * consent banners, the dialog host) are stubbed: none of that is this file's own behaviour, already proven by
 * their own specs.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory } from 'vue-router';
import LayoutDefault from '@/app/layouts/LayoutDefault.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { SLOTS_KEY } from '@/kernel/slots';
import type { Slots } from '@/kernel/slots';
import { STATIC_PAGES, staticPageRouteName } from '@/app/utils/static-pages.ts';
import type { Ref } from 'vue';
import { publicConfig } from '@/infrastructure/config.ts';
import { configAnswer } from '../../support/unit/config-answer.ts';

vi.mock('@/infrastructure/config.ts', async () => {
    const { ref } = await import('vue');
    return {
        publicConfig: ref(),
        loadConfig: vi.fn(() => Promise.resolve()),
        resetConfig: vi.fn()
    };
});

/**
 * Makes `GET /config` read as this answer. `publicConfig` is a plain ref under the mock above, and
 * the real one is a readonly view of the same shape; the single cast bridges that.
 */
const answerConfig = (answer: ReturnType<typeof configAnswer> | undefined): void => {
    (publicConfig as Ref<unknown>).value = answer;
};

/** A trivial leaf component, so `<RouterView />` has something real to render. */
const leaf = (text: string) => ({ template: `<p>${text}</p>` });

/** Memory-history router the layout mounts under. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        {
            path: '/plain',
            name: 'Plain',
            meta: { title: 'home-page.page-title' },
            component: leaf('plain content')
        },
        {
            path: '/custom',
            name: 'Custom',
            meta: { title: 'home-page.page-title', customHero: true, centered: true },
            component: leaf('custom content')
        },
        {
            path: '/no-title',
            name: 'NoTitle',
            component: leaf('untitled content')
        },
        /**
         * LayoutDefault's own footer cross-links the four prose pages by name — real routes the
         * real router declares, needed here purely so `RouterLink` has something to resolve.
         */
        ...STATIC_PAGES.map((page) => ({
            path: `/${page}`,
            name: staticPageRouteName(page),
            component: leaf(page)
        }))
    ]
});

/** The layout's chrome components, stubbed so only the shell itself is under test. */
const CHROME_STUBS = {
    AppNavigation: true,
    AppHealthBanner: true,
    AppAnalyticsConsentBanner: true,
    DialogHost: true
};

/**
 * Mounts the layout with the real i18n, Vuetify and router.
 *
 * @param slots - What modules contribute to the shell's `app-banners` and `app-dialogs` slots.
 */
const mountLayout = (slots: Slots = {}) =>
    mount(LayoutDefault, {
        global: {
            plugins: [vuetify, i18n, router],
            stubs: CHROME_STUBS,
            provide: { [SLOTS_KEY as symbol]: slots }
        }
    });

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('LayoutDefault — the hero', () => {
    it("renders the matched route's title, translated, when it opts into nothing special", () =>
        router.push('/plain').then(() => {
            const wrapper = mountLayout();

            expect(wrapper.get('h1').text()).toBe('Home');
        }));

    it('renders no generic hero at all for a route that opted out (customHero)', () =>
        router.push('/custom').then(() => {
            const wrapper = mountLayout();

            expect(wrapper.find('h1').exists()).toBe(false);
        }));

    it('renders no hero for a route with no title at all', () =>
        router.push('/no-title').then(() => {
            const wrapper = mountLayout();

            expect(wrapper.find('h1').exists()).toBe(false);
        }));
});

describe('LayoutDefault — the matched view', () => {
    it('renders whichever route actually matched, through its own RouterView', () =>
        router.push('/plain').then(() => {
            expect(mountLayout().text()).toContain('plain content');
        }));

    it('centers the content column only when the route asks for it', () =>
        router.push('/custom').then(() => {
            const wrapper = mountLayout();

            expect(wrapper.text()).toContain('custom content');
            expect(wrapper.html()).toContain('min-h-[60dvh]');
        }));

    it('does not center an ordinary route', () =>
        router.push('/plain').then(() => {
            expect(mountLayout().html()).not.toContain('min-h-[60dvh]');
        }));
});

describe('LayoutDefault — a session that died on its own', () => {
    it('says so and re-enters the current route through the guard, forced past the duplicate check', () =>
        router.push('/plain?tab=1').then(() => {
            const replace = vi.spyOn(router, 'replace');
            mountLayout();

            useSessionStore().expiredSignal += 1;

            return flushPromises().then(() => {
                expect(useNotificationsStore().messages.map((entry) => entry.message)).toContain(
                    'Your session has expired. Please sign in again.'
                );
                expect(replace).toHaveBeenCalledWith(
                    expect.objectContaining({ path: '/plain', query: { tab: '1' }, force: true })
                );
            });
        }));

    it('does nothing for an explicit logout, which never bumps the signal', () =>
        router.push('/plain').then(() => {
            const replace = vi.spyOn(router, 'replace');
            replace.mockClear();
            mountLayout();

            useSessionStore().clearSession();

            return flushPromises().then(() => {
                expect(replace).not.toHaveBeenCalled();
            });
        }));
});

/** The identity the footer line prints. */
const OPERATOR = {
    legalName: 'Guebbit Demo Shop Srl',
    street: 'Via Roma 1',
    city: 'Milano',
    zip: '20100',
    country: 'IT',
    email: 'shop@example.com'
};

/** Mounts the layout once `GET /config` has answered with this operator. */
const mountWithOperator = (operator: Record<string, unknown>) => {
    answerConfig(configAnswer({ operator }));
    return router.push('/plain').then(() => {
        const wrapper = mountLayout();
        return flushPromises().then(() => wrapper);
    });
};

describe('LayoutDefault — the operator line', () => {
    beforeEach(() => answerConfig(undefined));

    it('is not drawn until the config has loaded', () => {
        return router.push('/plain').then(() => {
            expect(mountLayout().find('[data-test="footer-operator"]').exists()).toBe(false);
        });
    });

    it('prints the legal name and the VAT number on every page', () =>
        mountWithOperator({ ...OPERATOR, vatNumber: 'IT12345678901' }).then((wrapper) => {
            expect(wrapper.get('[data-test="footer-operator"]').text()).toBe(
                '© Guebbit Demo Shop Srl · VAT IT12345678901'
            );
        }));

    it('prints the name alone for an operator with no VAT number', () =>
        mountWithOperator(OPERATOR).then((wrapper) => {
            expect(wrapper.get('[data-test="footer-operator"]').text()).toBe(
                '© Guebbit Demo Shop Srl'
            );
        }));

    it('links the Legal notice page next to the other prose pages', () =>
        router.push('/plain').then(() => {
            expect(mountLayout().get('footer').text()).toContain('Legal notice');
        }));
});

describe('LayoutDefault — the privacy choices link', () => {
    it('is absent when neither Umami nor Faro is configured', () => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '');
        vi.stubEnv('VITE_FARO_URL', '');

        return router.push('/plain').then(() => {
            expect(mountLayout().find('[data-test="privacy-choices-link"]').exists()).toBe(false);
        });
    });

    it('reopens the consent banner of an answered visitor', () => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', 'site-1');
        vi.stubEnv('VITE_UMAMI_SRC', 'https://umami.example.com/script.js');
        useAnalyticsConsentStore().grant();
        expect(useAnalyticsConsentStore().promptOpen).toBe(false);

        return router
            .push('/plain')
            .then(() => mountLayout().get('[data-test="privacy-choices-link"]').trigger('click'))
            .then(() => {
                expect(useAnalyticsConsentStore().promptOpen).toBe(true);
            });
    });
});

describe('LayoutDefault — what modules contribute', () => {
    /** A banner and a dialog a module would contribute. */
    const slots: Slots = {
        'app-banners': [{ template: '<p data-test="a-banner">banner</p>' }],
        'app-dialogs': [{ template: '<p data-test="a-dialog">dialog</p>' }]
    };

    it('renders the banners and dialogs the modules contribute', () =>
        router.push('/plain').then(() => {
            const wrapper = mountLayout(slots);

            expect(wrapper.find('[data-test=a-banner]').exists()).toBe(true);
            expect(wrapper.find('[data-test=a-dialog]').exists()).toBe(true);
        }));

    it('renders no banner or dialog when no module contributes', () =>
        router.push('/plain').then(() => {
            const bare = mountLayout();
            const filled = mountLayout(slots);

            // What the two slots add is exactly their two elements: nothing else renders for them.
            expect(filled.findAll('*').length - bare.findAll('*').length).toBe(2);
            expect(bare.find('[data-test=a-banner]').exists()).toBe(false);
            expect(bare.find('[data-test=a-dialog]').exists()).toBe(false);
        }));
});
