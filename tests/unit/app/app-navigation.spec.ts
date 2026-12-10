// requires-module: notes
/**
 * App navigation.
 *
 * Beyond rendering, this pins the property that makes the menu trustworthy: an entry is shown
 * exactly when the router would let the visitor enter the route it points at. The nav reads
 * `meta.access` off the resolved route rather than carrying its own visibility flags, so the two
 * cannot drift — and these cases are what would catch it if someone reintroduced a flag.
 *
 * ── Why the modules here are invented ────────────────────────────────────────────────────────
 * `AppNavigation` builds its list from `collectModuleNavigation(enabledModules)`. Asserting
 * against the REAL registry would mean naming `products`, `cart`, `admin`… in a platform spec —
 * the exact coupling the manifest removed from `src/`, moved into `tests/`. Deleting a domain
 * would then break a test that is not about that domain at all (see `docs/understand/modules.md`,
 * "Deleting a domain").
 *
 * So `@/modules` is mocked with three throwaway domains covering the three visibility classes.
 * What is under test is the mechanism — filter by the resolved route's `meta.access`, order by
 * `order` — and the mechanism is what breaks. That every real module's entry points at a route it
 * actually declares is a separate, registry-driven invariant: `tests/cross-cutting/registry.spec.ts`.
 *
 * The three domains also cover the three SECTIONS — the bar, the account menu, the admin menu —
 * so what folds where on desktop is asserted alongside who sees what. The member domain also
 * contributes a PINNED entry: lifted out of the account menu onto the bar, beside it, with its
 * count and its detail text — the cart's shape, without naming the cart.
 */
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { ref } from 'vue';
import { createPinia } from 'pinia';
import { deleteCookie } from '@guebbit/js-toolkit';
import { VBtn, VListItem } from 'vuetify/components';
import AppNavigation from '@/app/components/AppNavigation.vue';
import { supportedLanguages } from '@/i18n';
import { SLOTS_KEY } from '@/kernel/slots';
import type { Slots } from '@/kernel/slots';
import vuetify from '@/ui/vuetify';
import type { RouteAccess, RoutePermission } from '@/app/guards/authentications';

/**
 * The rules the mocked session answers with, as `"action subject"` strings — the nav asks the
 * store's `can`, and what is under test is the filtering, not CASL.
 */
const held = ref<string[]>([]);

/** The mocked session store: sign-in state, viewer and a `can` that reads {@link held}. */
const session = {
    isAuth: ref(false),
    viewer: ref<{ email: string } | undefined>(undefined),
    can: (action: string, subject: string) => held.value.includes(`${action} ${subject}`)
};

/** Stub for the credential's `persistLocale`, which the language entries call. */
const persistLocalePreference = vi.fn<(locale: string) => unknown>();

/**
 * Which of the auth routes this build ships.
 *
 * The shell addresses `Login` and `Signup` by name — strings the account module owns and nothing
 * type-checks — so it asks `router.hasRoute` before offering either. Flipping this to `false` is
 * the "no account module in this build" case.
 */
const registeredRoutes = ref<string[]>(['Login', 'Signup']);

/** The route the visitor is currently on, as `useRoute()` reports it. */
const currentRoute = ref<{ name?: string; fullPath: string }>({ fullPath: '/' });

/** Access declared by the routes the invented modules link to, plus the shell's own. */
const routeAccess: Record<string, RouteAccess | undefined> = {
    Home: undefined,
    PublicThing: undefined,
    LateThing: undefined,
    MemberThing: 'auth',
    PinnedThing: 'auth',
    StaffThing: 'auth',
    GroupedFirst: 'auth',
    GroupedSecond: 'auth',
    OthersThing: 'auth'
};

/** The permission each route declares, where it declares one. */
const routePermission: Record<string, RoutePermission | undefined> = {
    StaffThing: ['create', 'Note'],
    GroupedFirst: ['update', 'Note'],
    GroupedSecond: ['update', 'Note'],
    OthersThing: ['display', 'Note']
};

/** The live count behind the member entry's badge; `0` renders no badge at all. */
const memberCount = ref(0);

/** The live count behind the pinned entry's badge. */
const pinnedCount = ref(0);

/** The live text beside the pinned entry's glyph — a formatted total, in the real thing. */
const pinnedDetail = ref<string | undefined>(undefined);

/**
 * Stands in for a lucide glyph: what matters is that it renders hidden from the reader. Hoisted
 * because the module mock below reads it eagerly, and `vi.mock` runs before this file's body.
 */
const { Glyph } = vi.hoisted(() => ({
    Glyph: { template: '<svg data-test="glyph" aria-hidden="true" />' }
}));

/*
 * Three invented domains, one per visibility class and one per section. `order` is deliberately
 * out of sequence so the sort is exercised rather than accidentally satisfied by declaration order.
 */
vi.mock('@/modules', () => ({
    enabledModules: [
        {
            name: 'staff-domain',
            routes: [],
            navigation: [
                {
                    name: 'StaffThing',
                    label: 'navigation.label-staff',
                    order: 90,
                    section: 'admin',
                    icon: Glyph
                },
                // Two neighbours sharing a group heading, with a stranger after them.
                {
                    name: 'GroupedFirst',
                    label: 'navigation.label-grouped-first',
                    order: 91,
                    section: 'admin',
                    group: 'navigation.group-grouped',
                    icon: Glyph
                },
                {
                    name: 'GroupedSecond',
                    label: 'navigation.label-grouped-second',
                    order: 92,
                    section: 'admin',
                    group: 'navigation.group-grouped',
                    icon: Glyph
                },
                {
                    name: 'OthersThing',
                    label: 'navigation.label-others',
                    order: 93,
                    section: 'admin',
                    icon: Glyph
                },
                // A public entry from the FIRST registered module, ranked near the end of `main`.
                { name: 'LateThing', label: 'navigation.label-late', order: 95, icon: Glyph }
            ]
        },
        {
            name: 'public-domain',
            routes: [],
            navigation: [
                { name: 'PublicThing', label: 'navigation.label-public', order: 30, icon: Glyph }
            ]
        },
        {
            name: 'member-domain',
            routes: [],
            navigation: [
                {
                    name: 'MemberThing',
                    label: 'navigation.label-member',
                    order: 60,
                    section: 'account',
                    icon: Glyph,
                    badge: () => memberCount
                },
                {
                    name: 'PinnedThing',
                    label: 'navigation.label-pinned',
                    order: 65,
                    section: 'account',
                    pinned: true,
                    icon: Glyph,
                    badge: () => pinnedCount,
                    detail: () => pinnedDetail
                }
            ]
        }
    ]
}));

vi.mock('vue-i18n', async (importOriginal) => {
    const actual = await importOriginal<typeof import('vue-i18n')>();
    return {
        ...actual,
        useI18n: () => ({
            // The plural form is echoed so a label built with `t(key, count)` can be asserted on.
            t: (key: string, count?: number) => (count === undefined ? key : `${key}:${count}`),
            /**
             * `AppLanguageSwitcher.vue` (mounted here as a child of the nav it labels) uses this
             * to decide whether a language has a translated name; real behaviour, not asserted by
             * this file, so every key "exists".
             */
            te: () => true,
            locale: ref('en')
        })
    };
});

/**
 * `router.push` calls the nav makes, shared across `useRouter()` calls the same way the real
 * router instance is — a fresh `vi.fn()` per call would leave the click tests below with no
 * handle on what the component actually invoked.
 */
const pushSpy = vi.fn();

/**
 * `router.replace` calls: a language switch re-enters the current route under the new locale.
 * It answers in `beforeEach`, since a reset empties it.
 */
const replaceSpy = vi.fn();

vi.mock('vue-router', () => ({
    RouterLink: {
        template: '<a><slot /></a>'
    },
    useRoute: () => ({ ...currentRoute.value, params: {}, query: {} }),
    useRouter: () => ({
        push: pushSpy,
        replace: replaceSpy,
        resolve: ({ name }: { name: string }) => ({
            meta: {
                access: routeAccess[name],
                can: routePermission[name]
            }
        }),
        hasRoute: (name: string) => registeredRoutes.value.includes(name)
    })
}));

vi.mock('@/infrastructure/session.ts', () => ({
    useSessionStore: () => session,
    /** The credential the language entries hand the choice to: `persistLocale` is its one member used here. */
    sessionCredential: () => ({
        persistLocale: (locale: string) => {
            persistLocalePreference(locale);
            return Promise.resolve();
        }
    })
}));

/** The languages the caller is previewing as drafts; `isDraftLanguage` reads it. */
const drafts = vi.hoisted(() => new Set<string>());

vi.mock('@/infrastructure/locale-overrides.ts', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    isDraftLanguage: (tag: string) => drafts.has(tag)
}));

/**
 * Mounts the nav and returns the labels of the entries it rendered.
 *
 * @param contributions - What the composition root would provide as the modules' slot
 *  contributions; none by default.
 */
const mountNav = (contributions: Slots = {}) => {
    const wrapper = mount(AppNavigation, {
        global: {
            provide: { [SLOTS_KEY as symbol]: contributions },
            plugins: [createPinia(), vuetify],
            stubs: {
                // v-app-bar teleports into a v-app layout that does not exist here
                VAppBar: {
                    template:
                        '<header><slot name="prepend" /><slot /><slot name="append" /></header>'
                },
                // `v-model` becomes a plain attribute on a stub; the aside is always rendered.
                VNavigationDrawer: { template: '<aside><slot /></aside>' },
                /**
                 * Both overlays render their content lazily, on open; here it is always there,
                 * so a menu's entries can be asserted without a click.
                 */
                VMenu: {
                    template:
                        '<div data-test="menu"><slot name="activator" :props="{}" /><slot /></div>'
                },
                VTooltip: {
                    template: '<div><slot name="activator" :props="{}" /><slot /></div>'
                }
            }
        },
        // In the document, so focus can actually move: jsdom ignores `focus()` on a detached node.
        attachTo: document.body
    });
    return { wrapper, text: wrapper.text() };
};

/**
 * Whether the app bar renders NO control carrying `label`.
 *
 * The auth links are `v-if`-ed, not `v-show`-hidden: a hidden-but-present button is still in
 * the tab order, which is the accessibility defect this helper now guards against. So "hidden"
 * means "absent from the DOM" — an `a` or a `button`, whichever Vuetify renders for a `to`.
 */
const isHidden = (wrapper: ReturnType<typeof mountNav>['wrapper'], label: string) =>
    wrapper
        .findAll('header a, header button')
        .every((candidate) => !candidate.text().includes(label));

describe('Navigation', () => {
    beforeEach(() => {
        session.isAuth.value = false;
        held.value = [];
        session.viewer.value = undefined;
        registeredRoutes.value = ['Login', 'Signup'];
        currentRoute.value = { fullPath: '/' };
        memberCount.value = 0;
        pinnedCount.value = 0;
        pinnedDetail.value = undefined;
        document.body.replaceChildren();
        replaceSpy.mockResolvedValue(undefined);
    });

    it('shows a guest only the public entries', () => {
        const { text } = mountNav();

        expect(text).toContain('navigation.label-home');
        expect(text).toContain('navigation.label-public');
        expect(text).not.toContain('navigation.label-member');
        expect(text).not.toContain('navigation.label-staff');
    });

    it('adds the authenticated entries once logged in, but not the admin ones', () => {
        session.isAuth.value = true;

        const { text } = mountNav();

        expect(text).toContain('navigation.label-member');
        // The trap this guards: an admin-only page listed for every logged-in visitor.
        expect(text).not.toContain('navigation.label-staff');
    });

    it('shows a staff entry to whoever holds the rule it declares', () => {
        session.isAuth.value = true;
        held.value = ['create Note'];

        const { text } = mountNav();

        expect(text).toContain('navigation.label-staff');
        expect(text).toContain('navigation.label-member');
    });

    it('orders entries within a section by `order`, not by module registration order', () => {
        const { wrapper } = mountNav();

        // staff-domain is registered first, but its public entry is ranked after the shell's.
        expect(wrapper.findAll('header nav a').map((link) => link.text())).toEqual([
            'navigation.label-home:1',
            'navigation.label-public:1',
            'navigation.label-late:1'
        ]);
    });

    it('lists the drawer sections in kernel order: main, then account, then staff', () => {
        session.isAuth.value = true;
        held.value = ['create Note'];

        const text = mountNav().wrapper.find('#app-drawer').text();

        expect(text.indexOf('navigation.label-public')).toBeLessThan(
            text.indexOf('navigation.label-member')
        );
        expect(text.indexOf('navigation.label-member')).toBeLessThan(
            text.indexOf('navigation.label-staff')
        );
    });

    describe('a menu group', () => {
        beforeEach(() => {
            session.isAuth.value = true;
            held.value = ['update Note'];
        });

        it('draws its heading once above the first of a run of neighbours, in the menu', () => {
            const headings = mountNav().wrapper.findAll('header [data-test=menu-group]');
            expect(headings.map((heading) => heading.text())).toEqual(['navigation.group-grouped']);
        });

        it('draws it once in the drawer too, above the first grouped entry', () => {
            const drawer = mountNav().wrapper.find('#app-drawer');
            expect(drawer.findAll('[data-test=drawer-group]')).toHaveLength(1);
            const text = drawer.text();
            expect(text.indexOf('navigation.group-grouped')).toBeLessThan(
                text.indexOf('navigation.label-grouped-first')
            );
            expect(text.indexOf('navigation.label-grouped-first')).toBeLessThan(
                text.indexOf('navigation.label-grouped-second')
            );
        });
    });

    describe('an entry that asks the staff action', () => {
        it('is hidden from someone who holds only the plain read of their own rows', () => {
            session.isAuth.value = true;
            held.value = ['read Note'];
            expect(mountNav().text).not.toContain('navigation.label-others');
        });

        it('is shown to someone who holds the staff action', () => {
            session.isAuth.value = true;
            held.value = ['read Note', 'display Note'];
            expect(mountNav().text).toContain('navigation.label-others');
        });
    });

    it('offers sign-in and sign-up when the account routes are registered', () => {
        const { text } = mountNav();

        expect(text).toContain('navigation.label-login');
        expect(text).toContain('navigation.label-signup');
    });

    /**
     * Hidden by ROUTE NAME, not by a substring of the path: a substring match also fires on
     * `/en/products/login-adapter` and on any `?continue=/en/login`.
     */
    it.each([
        ['Login', 'navigation.label-login'],
        ['Signup', 'navigation.label-signup']
    ])('hides the %s button while the visitor is already on that page', (name, label) => {
        currentRoute.value = { name, fullPath: `/en/${name.toLowerCase()}` };

        expect(isHidden(mountNav().wrapper, label)).toBe(true);
    });

    it('keeps both buttons on a route that merely CONTAINS the word login', () => {
        currentRoute.value = { name: 'ProductTarget', fullPath: '/en/products/login-adapter' };

        const { wrapper } = mountNav();

        expect(isHidden(wrapper, 'navigation.label-login')).toBe(false);
        expect(isHidden(wrapper, 'navigation.label-signup')).toBe(false);
    });

    it('offers neither when this build ships no sign-in route', () => {
        /**
         * A build with the account module deleted: the shell must not render a button that
         * navigates nowhere. Route names are strings, so only `hasRoute` can tell.
         */
        registeredRoutes.value = [];

        const { text } = mountNav();

        expect(text).not.toContain('navigation.label-login');
        expect(text).not.toContain('navigation.label-signup');
    });

    it('renders the shell entries when no module contributes anything', () => {
        // The event-portal end state: every domain deleted, the shell still has a menu.
        const { text } = mountNav();

        expect(text).toContain('navigation.label-home');
    });

    /**
     * Links, not buttons. A screen reader says "link" for something that navigates, and a
     * middle-click opens a tab; the old `@click="router.push(...)"` buttons did neither.
     */
    it('renders sign-in and sign-up as links to their routes', () => {
        const { wrapper } = mountNav();

        // The mocked `RouterLink` resolves no `href`, so the element's kind is what is pinned.
        const login = wrapper
            .findAll('header a')
            .find((candidate) => candidate.text().includes('navigation.label-login'));
        expect(login, 'login is not a link').toBeDefined();
        expect(
            wrapper
                .findAll('header button')
                .some((b) => b.text().includes('navigation.label-login'))
        ).toBe(false);
    });

    /**
     * A badge with no `label` is announced as "Badge" — a number with no subject. The label is
     * the plural form of the count, so "3" reads as "3 items".
     */
    it('names the nav badge after its count, on the menu the entry folds into', () => {
        session.isAuth.value = true;
        session.viewer.value = { email: 'someone@example.com' };
        memberCount.value = 3;

        const { wrapper } = mountNav();

        // `data-test` lands on the wrapper; Vuetify puts the name on the badge element inside.
        const badge = wrapper.find('[data-test="nav-badge"] .v-badge__badge');
        expect(badge.exists()).toBe(true);
        expect(badge.attributes('aria-label')).toBe('navigation.badge-items:3');
    });

    it('renders no badge, and therefore no label, for a zero count', () => {
        session.isAuth.value = true;
        session.viewer.value = { email: 'someone@example.com' };

        const { wrapper } = mountNav();

        expect(wrapper.find('[data-test="nav-badge"]').exists()).toBe(false);
    });

    /**
     * The bar says each page's name in full (WCAG 2.5.3: the visible text IS the accessible
     * name, so no `aria-label` to drift from it), and the glyph beside it is hidden from the
     * reader (WCAG 1.1.1).
     */
    it('shows every bar entry as its label, with the glyph hidden from the reader', () => {
        const { wrapper } = mountNav();

        const links = wrapper.findAll('header nav a');
        expect(links.map((link) => link.text())).toEqual([
            'navigation.label-home:1',
            'navigation.label-public:1',
            'navigation.label-late:1'
        ]);
        for (const link of links) {
            expect(link.attributes('aria-label')).toBeUndefined();
            expect(link.find('svg').attributes('aria-hidden')).toBe('true');
        }
    });

    /**
     * Home is an empty-path child, which the router calls active on every page under its parent.
     * Only an exact match may draw it as the current page, in the bar and in the drawer; the
     * other entries keep the loose match, which ignores a list page's query.
     */
    it('asks for an exact match on Home only, so it is not the current page everywhere', () => {
        const { wrapper } = mountNav();

        const inBar = wrapper.findAllComponents(VBtn).filter((link) => link.props('exact'));
        const inDrawer = wrapper.findAllComponents(VListItem).filter((item) => item.props('exact'));
        expect([...inBar, ...inDrawer].map((entry) => entry.text())).toEqual([
            'navigation.label-home:1',
            'navigation.label-home:1'
        ]);
    });

    /**
     * A pinned entry is its own button on the bar, beside the account menu, and NOT a row in
     * that menu: the count on the glyph, the detail text beside it, and one accessible name
     * that tells the whole story — the detail is hidden on narrow screens, the badge is a bare
     * number, so neither can be relied on for the name.
     */
    it('lifts a pinned entry out of the account menu onto the bar, with its count and detail', () => {
        session.isAuth.value = true;
        session.viewer.value = { email: 'someone@example.com' };
        pinnedCount.value = 3;
        pinnedDetail.value = '€ 59.97';

        const { wrapper } = mountNav();

        const pinned = wrapper.find('header a[data-test="pinned-PinnedThing"]');
        expect(pinned.exists(), 'pinned entry is not a link on the bar').toBe(true);
        expect(pinned.attributes('aria-label')).toBe(
            'navigation.label-pinned:1: navigation.badge-items:3, € 59.97'
        );
        /**
         * The badge wraps the link (nested inside the button it would not show), so the count
         * is looked up from the wrapper that contains the link, not inside the link.
         */
        const badge = wrapper
            .findAll('header [data-test="nav-badge"]')
            .find((candidate) => candidate.find('[data-test="pinned-PinnedThing"]').exists());
        expect(badge?.find('.v-badge__badge').text()).toBe('3');
        expect(pinned.find('[data-test="nav-detail"]').text()).toBe('€ 59.97');

        const menuItems = wrapper
            .findAll(
                'header [role="menu"][aria-label="navigation.label-account-menu"] [role="menuitem"]'
            )
            .map((item) => item.text());
        expect(menuItems).not.toContain('navigation.label-pinned:1');
        // The drawer still lists it under its section: on a phone the bar is the drawer.
        expect(wrapper.find('#app-drawer').text()).toContain('navigation.label-pinned:1');
    });

    it('renders a pinned entry with nothing to show as the named glyph alone', () => {
        session.isAuth.value = true;
        session.viewer.value = { email: 'someone@example.com' };

        const { wrapper } = mountNav();
        const pinned = wrapper.find('header [data-test="pinned-PinnedThing"]');

        expect(pinned.attributes('aria-label')).toBe('navigation.label-pinned:1');
        expect(wrapper.find('header [data-test="nav-badge"]').exists()).toBe(false);
        expect(pinned.find('[data-test="nav-detail"]').exists()).toBe(false);
    });

    it('shows no pinned entry to a visitor its route would turn away', () => {
        expect(mountNav().wrapper.find('[data-test="pinned-PinnedThing"]').exists()).toBe(false);
    });

    it('folds the account entries into a user menu named after the signed-in email', () => {
        session.isAuth.value = true;
        session.viewer.value = { email: 'someone@example.com' };

        const { wrapper } = mountNav();

        const menu = wrapper.find('[data-test="user-menu"]');
        expect(menu.attributes('aria-label')).toBe(
            'navigation.label-account-menu: someone@example.com'
        );
        // The member entry sits in the menu, not in the bar.
        expect(wrapper.find('header nav').text()).not.toContain('navigation.label-member');
        const items = wrapper.findAll(
            'header [role="menu"][aria-label="navigation.label-account-menu"] [role="menuitem"]'
        );
        expect(items.map((item) => item.text())).toEqual([
            'navigation.label-member:1',
            'tours.menu-entry',
            'navigation.label-logout'
        ]);
    });

    it('asks for the welcome tour through ?tour= from the "Show me around" entry', async () => {
        session.isAuth.value = true;
        session.viewer.value = { email: 'someone@example.com' };

        await mountNav().wrapper.find('[data-test="show-tour"]').trigger('click');

        expect(pushSpy).toHaveBeenCalledWith({ query: { tour: 'welcome' } });
    });

    it('sends the signed-in visitor to Logout on click', async () => {
        session.isAuth.value = true;
        session.viewer.value = { email: 'someone@example.com' };
        registeredRoutes.value = ['Login', 'Signup', 'Logout'];

        await mountNav().wrapper.find('[data-test="logout"]').trigger('click');

        expect(pushSpy).toHaveBeenCalledWith(expect.objectContaining({ name: 'Logout' }));
    });

    it('sends the signed-in visitor Home instead, on a build with no Logout route', async () => {
        /**
         * Same reasoning as the sign-in/sign-up links above: a route name is a string nothing
         * type-checks, so a build missing the account module must not throw on logout either.
         */
        session.isAuth.value = true;
        session.viewer.value = { email: 'someone@example.com' };
        registeredRoutes.value = [];

        await mountNav().wrapper.find('[data-test="logout"]').trigger('click');

        expect(pushSpy).toHaveBeenCalledWith(expect.objectContaining({ name: 'Home' }));
    });

    it('offers no logout entry while `isAuth` is false, which is what a build with no session credential always reads', () => {
        session.isAuth.value = false;
        session.viewer.value = undefined;

        expect(mountNav().wrapper.find('[data-test="logout"]').exists()).toBe(false);
    });

    it('offers no user menu to a guest', () => {
        expect(mountNav().wrapper.find('[data-test="user-menu"]').exists()).toBe(false);
    });

    it('folds the admin entries into an administration menu, for admins only', () => {
        expect(mountNav().wrapper.find('[data-test="admin-menu"]').exists()).toBe(false);

        session.isAuth.value = true;
        held.value = ['create Note'];
        const { wrapper } = mountNav();

        expect(wrapper.find('[data-test="admin-menu"]').attributes('aria-label')).toBe(
            'navigation.label-admin-menu'
        );
        expect(wrapper.find('header nav').text()).not.toContain('navigation.label-staff');
        expect(
            wrapper
                .findAll(
                    'header [role="menu"][aria-label="navigation.label-admin-menu"] [role="menuitem"]'
                )
                .map((item) => item.text())
        ).toEqual(['navigation.label-staff:1']);
    });

    it('heads each drawer section, and only the sections with something in them', () => {
        const guest = mountNav().wrapper;
        expect(guest.find('[data-test="drawer-section-main"]').exists()).toBe(true);
        expect(guest.find('[data-test="drawer-section-account"]').exists()).toBe(false);
        expect(guest.find('[data-test="drawer-section-admin"]').exists()).toBe(false);

        session.isAuth.value = true;
        held.value = ['create Note'];
        const admin = mountNav().wrapper;
        expect(admin.findAll('#app-drawer .v-list-subheader').map((h) => h.text())).toEqual([
            'navigation.section-main',
            'navigation.section-account',
            'navigation.section-admin',
            // Below `sm` the drawer also carries the language choices (the bar has no room).
            'navigation.label-language'
        ]);
    });

    /**
     * The hamburger and the drawer are wired to each other (WCAG 4.1.2): `aria-controls` names
     * the drawer, `aria-expanded` follows its state, and the drawer carries a label of its own,
     * distinct from the desktop nav's, so the two landmarks can be told apart.
     */
    it('declares the drawer it controls and whether it is open', () => {
        const { wrapper } = mountNav();

        const hamburger = wrapper.find('header button[aria-controls="app-drawer"]');
        expect(hamburger.exists()).toBe(true);
        expect(hamburger.attributes('aria-expanded')).toBe('false');
        expect(wrapper.find('#app-drawer').attributes('aria-label')).toBe(
            'navigation.label-drawer'
        );
        /**
         * Both on the right: the hamburger is the bar's last control, and the drawer it opens
         * slides in from the same edge (the stub keeps the prop as an attribute).
         */
        expect(wrapper.findAll('header button').at(-1)?.attributes('aria-controls')).toBe(
            'app-drawer'
        );
        expect(wrapper.find('#app-drawer').attributes('location')).toBe('end');

        return hamburger.trigger('click').then(() => {
            expect(hamburger.attributes('aria-expanded')).toBe('true');
        });
    });

    it('renders what a module contributes to the `app-bar` slot, on the bar and for a guest too', () => {
        const Contribution = { template: '<span data-test="contributed">bell</span>' };

        const { wrapper } = mountNav({ 'app-bar': [Contribution] });

        expect(wrapper.find('header [data-test=contributed]').exists()).toBe(true);
    });

    it('renders no contribution when no module fills the `app-bar` slot', () => {
        const { wrapper } = mountNav();

        expect(wrapper.find('[data-test=contributed]').exists()).toBe(false);
    });

    it('closes the drawer on Escape and returns focus to the hamburger', () => {
        const { wrapper } = mountNav();
        const hamburger = wrapper.find('header button[aria-controls="app-drawer"]');

        return (
            hamburger
                .trigger('click')
                /**
                 * Let the drawer take focus first, as it does for a real visitor, so the return
                 * trip is what is asserted rather than a focus that never left.
                 */
                .then(() =>
                    vi.waitFor(() => expect(document.activeElement).not.toBe(document.body))
                )
                .then(() => wrapper.find('#app-drawer').trigger('keydown', { key: 'Escape' }))
                .then(() =>
                    vi.waitFor(() => expect(hamburger.attributes('aria-expanded')).toBe('false'))
                )
                .then(() =>
                    vi.waitFor(() => expect(document.activeElement).toBe(hamburger.element))
                )
        );
    });

    /**
     * The toggle used to only ever flip `theme.global.name` in memory — a reload (or a second
     * tab) always came back on `'system'`, no matter how many times a visitor had pinned dark.
     * `theme-preference.ts` has its own full unit coverage; this is the one wiring check that the
     * button in this component actually calls it.
     */
    describe('the theme toggle', () => {
        beforeEach(() => deleteCookie('themePreference'));

        it('is in the drawer too, because the bar drops it below `sm`', () => {
            const { wrapper } = mountNav();
            // Read before the click: the toggle pins the opposite of whatever is showing.
            const pinned = vuetify.theme.current.value.dark ? 'light' : 'dark';

            return wrapper
                .find('#app-drawer [data-test=drawer-theme-toggle]')
                .trigger('click')
                .then(() => {
                    expect(document.cookie).toContain(`themePreference=${pinned}`);
                });
        });

        it('persists the pinned theme, so a click survives a reload', () => {
            const { wrapper } = mountNav();
            // Read before the click: the toggle pins the opposite of whatever is showing.
            const pinned = vuetify.theme.current.value.dark ? 'light' : 'dark';

            return wrapper
                .find('[data-test=theme-toggle]')
                .trigger('click')
                .then(() => {
                    const cookie = document.cookie
                        .split('; ')
                        .find((pair) => pair.startsWith('themePreference='));

                    expect(cookie).toBe(`themePreference=${pinned}`);
                });
        });
    });

    /**
     * The bar has no room for the language menu below `sm`, so the drawer lists every language
     * itself. The switch is the same one the menu makes: the current route, under the new locale.
     */
    describe('the languages in the drawer', () => {
        it('list every supported language, the active one marked', () => {
            const { wrapper } = mountNav();
            const options = wrapper.findAll('#app-drawer [data-test^=drawer-language-]');

            expect(options.map((option) => option.attributes('data-test'))).toEqual(
                supportedLanguages.map((language) => `drawer-language-${language}`)
            );
            expect(
                options.filter((option) => option.attributes('aria-current') === 'true')
            ).toHaveLength(1);
        });

        it("label a draft language in the viewer's language, and a live one not", () => {
            drafts.clear();
            drafts.add('it');
            const { wrapper } = mountNav();

            const marker = wrapper.get('#app-drawer [data-test=drawer-draft-it]');
            expect(marker.text()).toContain('draft');
            expect(marker.attributes('lang')).toBe('en');
            expect(wrapper.find('#app-drawer [data-test=drawer-draft-en]').exists()).toBe(false);
            drafts.clear();
        });

        it('switch the language by re-entering the current route', () => {
            replaceSpy.mockClear();
            const { wrapper } = mountNav();
            const other = supportedLanguages.find((language) => language !== 'en') ?? 'it';

            return wrapper
                .find(`#app-drawer [data-test=drawer-language-${other}]`)
                .trigger('click')
                .then(() => {
                    expect(replaceSpy).toHaveBeenCalledWith(
                        expect.objectContaining({ params: { locale: other } })
                    );
                    expect(persistLocalePreference).toHaveBeenCalledWith(other);
                });
        });
    });
});
