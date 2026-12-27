/**
 * @module
 * `LayoutDefault.vue` — the shell the router now mounts once, as the layout for every
 * route, reading the hero's title/opt-out/centering straight off the matched route's own `meta`
 * instead of props a view used to pass it. The chrome components (`AppNavigation`, the health and
 * consent banners, the dialog host) are stubbed: none of that is this file's own behaviour, already proven by
 * their own specs. That the consent banner is in the shell at all is checked here, unstubbed.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import LayoutDefault from '@/app/layouts/LayoutDefault.vue';
import { loadFreshPageWhenNobody } from '@/app/router/fresh-page.ts';
import { i18n, loadLocale, translate } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { deleteCookie } from '@guebbit/js-toolkit';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { SLOTS_KEY } from '@/kernel/slots';
import type { Slots } from '@/kernel/slots';
import { STATIC_PAGES, staticPageRouteName } from '@/infrastructure/static-pages.ts';
import { signInForTest, signOutForTest } from '../../support/unit/fake-session.ts';
import { asStub } from '../../support/stub.ts';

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
 * @param slots - What modules contribute to the shell's slots (banners, dialogs, footer).
 * @param usedRouter - The router the layout mounts under; the one declaring every prose page by default.
 * @param stubs - Which chrome components are stubbed; all of them by default.
 */
const mountLayout = (
    slots: Slots = {},
    usedRouter: Router = router,
    stubs: Record<string, boolean> = CHROME_STUBS
) =>
    mount(LayoutDefault, {
        global: {
            plugins: [vuetify, i18n, usedRouter],
            stubs,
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

            signOutForTest();

            return flushPromises().then(() => {
                expect(replace).not.toHaveBeenCalled();
            });
        }));
});

/** Mounts the layout with the notice and another toast showing; returns the texts still shown. */
const mountWithNotice = () => {
    const wrapper = mountLayout();
    const notifications = useNotificationsStore();
    notifications.addMessage(translate('generic.fix-errors'));
    notifications.addMessage('Note created');
    return { wrapper, shown: () => notifications.messages.map(({ message }) => message) };
};

describe('LayoutDefault — the "fix the errors" notice', () => {
    it('goes when a form is sent again, before the form answers', async () => {
        await router.push('/plain');
        const { wrapper, shown } = mountWithNotice();
        const form = document.createElement('form');
        document.body.append(form);
        // The form answering as a real one does: still wrong, so it raises the notice afresh.
        form.addEventListener('submit', () => {
            useNotificationsStore().addMessage(translate('generic.fix-errors'));
        });

        form.dispatchEvent(new Event('submit', { bubbles: true }));

        // The old notice went first: hidden after the answer, the fresh one would be gone too.
        expect(shown()).toEqual(['Note created', translate('generic.fix-errors')]);
        form.remove();
        wrapper.unmount();
    });

    it('goes when the page is left', async () => {
        await router.push('/plain');
        const { wrapper, shown } = mountWithNotice();

        await router.push('/custom');

        expect(shown()).toEqual(['Note created']);
        wrapper.unmount();
    });
});

/** Where the footer's links lead, in the order they stand. */
const footerHrefs = (wrapper: ReturnType<typeof mountLayout>) =>
    wrapper
        .get('footer')
        .findAll('a')
        .map((link) => link.attributes('href'));

describe('LayoutDefault — the footer links', () => {
    it('links the Legal notice page next to the other prose pages', () =>
        router.push('/plain').then(() => {
            expect(mountLayout().get('footer').text()).toContain('Legal notice');
        }));

    it('follow a change of language', () => {
        const localized = createRouter({
            history: createMemoryHistory(),
            routes: [
                { path: '/:locale/plain', name: 'Plain', component: leaf('plain content') },
                ...(['privacy', 'legal'] as const).map((page) => ({
                    path: `/:locale/${page}`,
                    name: staticPageRouteName(page),
                    component: leaf(page)
                }))
            ]
        });
        return localized.push('/en/plain').then(() => {
            const wrapper = mountLayout({}, localized);
            expect(footerHrefs(wrapper)).toEqual(['/en/privacy', '/en/legal']);

            // The layout stays mounted across the switch, as it does in the app.
            return loadLocale('it')
                .then(flushPromises)
                .then(() => {
                    expect(footerHrefs(wrapper)).toEqual(['/it/privacy', '/it/legal']);
                });
        });
    });

    it('links only the prose pages this build routes', () => {
        // A build without `account` and `site`: the terms, privacy and legal routes are not there.
        const shellOnly = createRouter({
            history: createMemoryHistory(),
            routes: [
                { path: '/plain', name: 'Plain', component: leaf('plain content') },
                ...(['terms'] as const).map((page) => ({
                    path: `/${page}`,
                    name: staticPageRouteName(page),
                    component: leaf(page)
                }))
            ]
        });

        return shellOnly.push('/plain').then(() => {
            const links = mountLayout({}, shellOnly)
                .get('footer')
                .findAll('a')
                .map((link) => link.text());

            expect(links).toEqual(['Terms of service']);
        });
    });
});

describe('LayoutDefault — the consent banner', () => {
    it('holds it for a visitor never asked', () => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', 'site-1');
        vi.stubEnv('VITE_UMAMI_SRC', 'https://umami.example.com/script.js');
        deleteCookie('analyticsConsent');

        return router.push('/plain').then(() => {
            const wrapper = mountLayout({}, router, {
                ...CHROME_STUBS,
                AppAnalyticsConsentBanner: false
            });

            expect(wrapper.find('[data-test=analytics-consent-banner]').exists()).toBe(true);
        });
    });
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

    it('renders what a module contributes under the footer links', () =>
        router.push('/plain').then(() => {
            const wrapper = mountLayout({
                'app-footer': [{ template: '<p data-test="a-footer-line">footer line</p>' }]
            });

            expect(wrapper.get('footer').find('[data-test=a-footer-line]').exists()).toBe(true);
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

/** Times the page was built, so a remount is a count and not a guess. */
const built = { leaf: 0, staff: 0 };

/** What the typed page renders. */
const renderTyped = () => h('input', { 'data-test': 'typed' });

/** A page with a typed value in it. */
const TypedLeaf = defineComponent({
    setup() {
        built.leaf += 1;
        return renderTyped;
    }
});

/** What the staff page renders. */
const renderStaff = () => h('p', { 'data-test': 'staff-page' }, 'staff');

/** A page holding unsaved work, guarded by the real leave guard (13 pages use it). */
const DirtyStaff = defineComponent({
    setup() {
        built.staff += 1;
        const session = useSessionStore();
        useLeaveGuard(ref(true), () => session.isAuth);
        return renderStaff;
    }
});

/** What a list store keeps while the tab lives. */
const kept = { filters: ref<{ text?: string }>({}), page: ref(1) };

/** What the list asked the server for, each time it was built. */
const asked: { text?: string; page: number }[] = [];

/** A staff list: its search lives in a store and in the URL. */
const StaffList = defineComponent({
    setup() {
        useListUrlState({ ...kept, params: { text: 'string' } });
        asked.push({ ...kept.filters.value, page: kept.page.value });
        return renderStaff;
    }
});

/** What the staff page asks of a person: the right to see notes. */
const NOTES = { tenant: [['readAll', 'Note']], platform: [] };

/** A router whose pages the layout can leave or keep, with the Home and Login it redirects to. */
const pagesRouter = () =>
    createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/:locale/leaf', name: 'Leaf', component: TypedLeaf },
            { path: '/:locale/list', name: 'List', component: StaffList },
            {
                path: '/:locale/private',
                name: 'Private',
                meta: { access: 'auth' },
                component: TypedLeaf
            },
            {
                path: '/:locale/staff',
                name: 'Staff',
                meta: { access: 'auth', can: ['readAll', 'Note'] },
                component: DirtyStaff
            },
            { path: '/:locale/home', name: 'Home', component: leaf('home') },
            { path: '/:locale/login', name: 'Login', component: leaf('login') },
            ...STATIC_PAGES.map((page) => ({
                path: `/:locale/${page}`,
                name: staticPageRouteName(page),
                component: leaf(page)
            }))
        ]
    });

/** Signs a person in the way a login does: the credential, then the viewer. */
const become = (id: string) => {
    signInForTest();
    useSessionStore().setViewer(asStub<SessionViewer>({ id, email: `${id}@x.y` }));
};

/** Mounts on the document, so focus is real. */
const mountOn = (usedRouter: Router) =>
    mount(LayoutDefault, {
        attachTo: document.body,
        global: {
            plugins: [vuetify, i18n, usedRouter],
            stubs: CHROME_STUBS,
            provide: { [SLOTS_KEY as symbol]: {} }
        }
    });

describe('LayoutDefault — the person on the page changes', () => {
    beforeEach(() => {
        built.leaf = 0;
        built.staff = 0;
        asked.length = 0;
        signOutForTest();
    });

    it('remounts the page when one person replaces another, and focus goes to the main content', async () => {
        const pages = pagesRouter();
        await pages.push('/en/leaf');
        become('a');
        const wrapper = mountOn(pages);
        const typed = wrapper.get<HTMLInputElement>('[data-test=typed]');
        await typed.setValue('A typed this');
        typed.element.focus();
        expect(built.leaf).toBe(1);

        become('b');
        await flushPromises();

        expect(built.leaf).toBe(2);
        expect(wrapper.get<HTMLInputElement>('[data-test=typed]').element.value).toBe('');
        expect(document.activeElement).toBe(document.querySelector('main[data-main-content]'));
        wrapper.unmount();
    });

    it('brings the page back without the search of the person who was replaced', async () => {
        const pages = pagesRouter();
        await pages.push('/en/list?text=smith&page=3');
        become('a');
        const wrapper = mountOn(pages);
        expect(asked).toEqual([{ text: 'smith', page: 3 }]);

        become('b');

        await vi.waitFor(() => expect(asked).toEqual([{ text: 'smith', page: 3 }, { page: 1 }]));
        expect(pages.currentRoute.value.fullPath).toBe('/en/list');
        wrapper.unmount();
    });

    it('takes the page off while the end of a session is pending, and puts it back on a silent site', async () => {
        setActivePinia(createPinia());
        const site = Promise.withResolvers<{ status: number }>();
        vi.stubGlobal('fetch', () => site.promise);
        const pages = pagesRouter();
        await pages.push('/en/leaf');
        loadFreshPageWhenNobody(pages);
        become('a');
        const wrapper = mountOn(pages);

        signOutForTest();
        await flushPromises();
        expect(wrapper.find('[data-test=typed]').exists()).toBe(false);

        site.resolve({ status: 502 });
        await flushPromises();
        expect(wrapper.find('[data-test=typed]').exists()).toBe(true);
        wrapper.unmount();
        vi.unstubAllGlobals();
    });

    it('does not remount for a first sign-in, a sign-out or a refresh of the same person', async () => {
        const pages = pagesRouter();
        await pages.push('/en/leaf');
        const wrapper = mountOn(pages);

        become('a');
        await flushPromises();
        useSessionStore().setViewer(asStub<SessionViewer>({ id: 'a', email: 'new@x.y' }));
        await flushPromises();
        signOutForTest();
        await flushPromises();

        expect(built.leaf).toBe(1);
        wrapper.unmount();
    });

    it('takes a page the new person may not be on off the screen, and replaces to the verdict', async () => {
        const pages = pagesRouter();
        become('a');
        useSessionStore().setAbilities(NOTES);
        await pages.push('/en/staff');
        const wrapper = mountOn(pages);
        expect(wrapper.find('[data-test=staff-page]').exists()).toBe(true);
        useSessionStore().setAbilities({ tenant: [], platform: [] });

        become('b');
        await flushPromises();

        expect(wrapper.find('[data-test=staff-page]').exists()).toBe(false);
        await vi.waitFor(() => expect(pages.currentRoute.value.name).toBe('Home'));
        expect(built.staff).toBe(1);
        wrapper.unmount();
    });

    it('asks the new person nothing about the values of a page they may not be on', async () => {
        const pages = pagesRouter();
        become('a');
        useSessionStore().setAbilities(NOTES);
        await pages.push('/en/staff');
        const wrapper = mountOn(pages);
        useSessionStore().setAbilities({ tenant: [], platform: [] });

        become('b');
        await flushPromises();

        expect(useDialogStore().queue).toHaveLength(0);
        await vi.waitFor(() => expect(pages.currentRoute.value.name).toBe('Home'));
        wrapper.unmount();
    });

    it('closes the question the rules change asked, in the order a token refresh gives', async () => {
        const pages = pagesRouter();
        become('a');
        useSessionStore().setAbilities(NOTES);
        await pages.push('/en/staff');
        const wrapper = mountOn(pages);

        // `jwt` sets the next person's rules and signals BEFORE the viewer moves.
        useSessionStore().setAbilities({ tenant: [], platform: [] });
        useSessionStore().signalAbilitiesChanged();
        await flushPromises();
        expect(useDialogStore().queue).toHaveLength(1);

        become('b');
        await flushPromises();

        expect(useDialogStore().queue).toHaveLength(0);
        expect(wrapper.find('[data-test=staff-page]').exists()).toBe(false);
        await vi.waitFor(() => expect(pages.currentRoute.value.name).toBe('Home'));
        wrapper.unmount();
    });

    it('still asks the SAME person who loses the right on a dirty page, and Stay keeps it', async () => {
        const pages = pagesRouter();
        become('a');
        useSessionStore().setAbilities(NOTES);
        await pages.push('/en/staff');
        const wrapper = mountOn(pages);

        useSessionStore().setAbilities({ tenant: [], platform: [] });
        useSessionStore().signalAbilitiesChanged();
        await flushPromises();
        expect(useDialogStore().queue).toHaveLength(1);
        useDialogStore().answer(false);
        await flushPromises();

        expect(wrapper.find('[data-test=staff-page]').exists()).toBe(true);
        expect(pages.currentRoute.value.name).toBe('Staff');
        wrapper.unmount();
    });

    it('declines a question asked of the person who left, while their page is still there', async () => {
        const pages = pagesRouter();
        await pages.push('/en/leaf');
        become('a');
        const wrapper = mountOn(pages);
        const answer = useDialogStore().confirm({ message: 'Delete my account?' });

        become('b');

        await expect(answer).resolves.toBe(false);
        expect(useDialogStore().queue).toHaveLength(0);
        wrapper.unmount();
    });

    it('sends a signed-out visitor from a private page to sign-in when the rules change', async () => {
        const pages = pagesRouter();
        await pages.push('/en/private');
        become('a');
        const wrapper = mountOn(pages);

        signOutForTest();
        useSessionStore().signalAbilitiesChanged();
        await flushPromises();

        await vi.waitFor(() => expect(pages.currentRoute.value.name).toBe('Login'));
        wrapper.unmount();
    });

    it('leaves a signed-out visitor on a public page', async () => {
        const pages = pagesRouter();
        await pages.push('/en/leaf');
        become('a');
        const wrapper = mountOn(pages);

        signOutForTest();
        useSessionStore().signalAbilitiesChanged();
        await flushPromises();

        expect(pages.currentRoute.value.name).toBe('Leaf');
        wrapper.unmount();
    });
});
