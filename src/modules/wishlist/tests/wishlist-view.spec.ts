/**
 * @module
 * The wishlist page, mounted: the shapes the browser suite pays a database for, and one link
 * whose href has to carry an ID while its text carries a TITLE.
 *
 * The router is REAL — `createMemoryHistory` over the products routes under `/:locale`, the same
 * nesting `app/router/index.ts` builds. A `RouterLink` stub that drops `to` renders an anchor
 * with no href, so it agrees with any location at all; only a resolved href proves
 * `routerLinkI18n` and `ProductTarget` produce a URL the app can actually match.
 *
 * The seeded title differs from the id on purpose, so a link built from the title instead of
 * the id would fail here rather than pass by coincidence.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import Wishlist from '../views/Wishlist.vue';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useWishlistStore } from '../store';
import { seedProducts, spyOnProductReads } from '@/modules/products/tests/products-store.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { Availability } from '@types';
import { clearAvailability, recordAvailability } from '@/modules/products';
import { NO_PRODUCT_ACTIONS } from '@/modules/products/tests/product-fixtures.ts';
import LazyImage from '@/ui/molecules/LazyImage.vue';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

/**
 * The saved product, and the title the products store holds for it — deliberately not the id.
 */
const PRODUCT_ID = '01J8ZQ7X4M0000000000000001';

/** The saved product's title, as the products store holds it. */
const PRODUCT_TITLE = 'Wireless Headphones';

/*
 * The app's OWN route table, assembled the way `app/router/index.ts` assembles it — every enabled
 * module's routes under one `/:locale` parent. Naming `products`' routes directly would be
 * reaching past a sibling's barrel, and would also be the weaker assertion: a copy of
 * `products/:id` keeps agreeing with itself after the real route moves.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Mounts the page with the stores already holding `items`, so nothing depends on `onMounted`'s
 * fetch settling — the view is what is under test, not the transport.
 *
 * @param productIds - The saved lines, in order.
 * @returns The mounted wrapper.
 */
const mountWishlist = (
    productIds: string[],
    availabilities: Record<string, Availability> = {},
    product: { purchasable?: boolean; active?: boolean; imageUrl?: string } = {}
) => {
    const wishlist = useWishlistStore();

    wishlist.items = productIds.map((productId) => ({ productId }));
    // The wishlist answers ids only: what each product can do is the one availability store's answer.
    clearAvailability();
    for (const [productId, availability] of Object.entries(availabilities))
        recordAvailability(productId, { productId, availability }, Date.now());
    seedProducts({
        id: PRODUCT_ID,
        title: PRODUCT_TITLE,
        price: '1.00',
        currency: 'EUR',
        ...product,
        actions: NO_PRODUCT_ACTIONS
    });
    /**
     * `onMounted` fetches the lines and then the products; both are seeded above, so both are
     * answered from state rather than from a transport this spec does not exercise.
     */
    vi.spyOn(wishlist, 'fetchWishlist').mockResolvedValue(wishlist.items);
    spyOnProductReads().mockResolvedValue([]);

    return mount(Wishlist, {
        global: {
            plugins: [router, vuetify, i18n]
        }
    });
};

/** Signs in a shopper: any signed-in account may shop. */
const signInAsShopper = () => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'u1', email: 'shopper@example.com', role: 'customer' };
};

beforeEach(() => {
    setActivePinia(createPinia());
    signInAsShopper();
    /**
     * Without the dictionaries every `t()` renders its own key, and the label cases below would
     * compare one key against another and pass.
     */
    return loadLocale('en').then(() => router.push('/en/wishlist').then(() => router.isReady()));
});

describe('the link on a saved item', () => {
    it('points at the product ID and reads as the product TITLE', () => {
        const wrapper = mountWishlist([PRODUCT_ID]);
        const link = wrapper.get('[data-test=wishlist-item] h2 a');

        expect(link.attributes('href')).toBe(`/en/products/${PRODUCT_ID}`);
        expect(link.text()).toBe(PRODUCT_TITLE);
    });

    it('resolves to ProductTarget carrying the id as its param', () => {
        const wrapper = mountWishlist([PRODUCT_ID]);
        const resolved = router.resolve(
            wrapper.get('[data-test=wishlist-item] h2 a').attributes('href') ?? ''
        );

        /**
         * The href above is a string; this is the half that says the app can MATCH it — a link
         * that 404s resolves to the catch-all, not to the product route.
         */
        expect(resolved.name).toBe('ProductTarget');
        expect(resolved.params).toEqual({ locale: 'en', id: PRODUCT_ID });
    });
});

describe('the item list', () => {
    it('renders one card per saved line, keyed by its product', () => {
        const other = '01J8ZQ7X4M0000000000000002';
        const wrapper = mountWishlist([PRODUCT_ID, other]);

        expect(wrapper.findAll('[data-test=wishlist-item]')).toHaveLength(2);
        /**
         * The second product is not in the dictionary (deleted, or hidden from this shopper):
         * it reads as unavailable, never as its raw id, which a screen reader would spell out.
         */
        expect(wrapper.findAll('[data-test=wishlist-item] h2 a').at(1)?.text()).toBe(
            'No longer available'
        );
    });

    it("shows the product's image beside each line", () => {
        const wrapper = mountWishlist([PRODUCT_ID], {}, { imageUrl: 'https://example.com/p.jpg' });

        const image = wrapper.get('[data-test=wishlist-item]').findComponent(LazyImage);
        expect(image.props('src')).toBe('https://example.com/p.jpg');
    });

    it('names the product in both action labels, by title rather than by id', () => {
        const wrapper = mountWishlist([PRODUCT_ID]);

        // The mirror of the link: these three call sites SHOULD say the human name.
        expect(wrapper.get('[data-test=wishlist-move-to-cart]').attributes('aria-label')).toContain(
            PRODUCT_TITLE
        );
        expect(wrapper.get('[data-test=wishlist-remove]').attributes('aria-label')).toContain(
            PRODUCT_TITLE
        );
    });

    it('renders the empty state and no cards when nothing is saved', () => {
        const wrapper = mountWishlist([]);

        expect(wrapper.findAll('[data-test=wishlist-item]')).toHaveLength(0);
        expect(wrapper.find('.v-empty-state').exists()).toBe(true);
    });
});

describe('each line wears its availability', () => {
    it('shows no marker for a line that can be bought', () => {
        const wrapper = mountWishlist([PRODUCT_ID]);

        expect(wrapper.find('[data-test=wishlist-line-availability]').exists()).toBe(false);
        expect(
            wrapper.get('[data-test=wishlist-move-to-cart]').attributes('disabled')
        ).toBeUndefined();
    });

    it.each([
        ['sold out', { purchasable: true }, 'Sold out'],
        ['off sale', { purchasable: false }, 'Not available right now']
    ] as const)(
        'words a %s line as "%s" and still lets it move to the cart',
        (_name, product, words) => {
            // The server reads both as `out_of_stock`; the product details tell them apart.
            const wrapper = mountWishlist([PRODUCT_ID], { [PRODUCT_ID]: 'out_of_stock' }, product);

            expect(wrapper.get('[data-test=wishlist-line-availability]').text()).toBe(words);
            // Off sale moves like sold out: the cart answers with a warning and the line stays saved.
            expect(
                wrapper.get('[data-test=wishlist-move-to-cart]').attributes('disabled')
            ).toBeUndefined();
        }
    );

    it('words a removed line, and is the only one that cannot move to the cart', () => {
        const wrapper = mountWishlist(
            [PRODUCT_ID],
            { [PRODUCT_ID]: 'out_of_stock' },
            { active: false }
        );

        expect(wrapper.get('[data-test=wishlist-line-availability]').text()).toBe(
            'No longer available'
        );
        expect(
            wrapper.get('[data-test=wishlist-move-to-cart]').attributes('disabled')
        ).toBeDefined();
        expect(wrapper.get('[data-test=wishlist-remove]').attributes('disabled')).toBeUndefined();
    });
});

/**
 * Mounts the page with the wishlist read failing, then answering with one saved line on the
 * retry; nothing else is under test.
 */
const mountFailing = () => {
    const wishlist = useWishlistStore();
    const fetchWishlist = vi
        .spyOn(wishlist, 'fetchWishlist')
        .mockRejectedValueOnce(new Error('network down'))
        .mockImplementation(() => {
            wishlist.items = [{ productId: PRODUCT_ID }];
            return Promise.resolve(wishlist.items);
        });
    spyOnProductReads().mockResolvedValue([]);
    const wrapper = mount(Wishlist, { global: { plugins: [router, vuetify, i18n] } });
    return flushPromises().then(() => ({ wrapper, fetchWishlist }));
};

describe('a failed load', () => {
    it('says the load failed, not "nothing saved yet", and fetches again on Retry', () =>
        mountFailing().then(({ wrapper, fetchWishlist }) => {
            expect(wrapper.find('[data-test=wishlist-load-failed]').exists()).toBe(true);
            expect(wrapper.text()).not.toContain('Nothing saved yet');

            return wrapper
                .get('[data-test=wishlist-load-retry]')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(fetchWishlist).toHaveBeenCalledTimes(2);
                    expect(wrapper.find('[data-test=wishlist-load-failed]').exists()).toBe(false);
                    expect(wrapper.findAll('[data-test=wishlist-item]')).toHaveLength(1);
                });
        }));

    it('shows the plain empty state when the retry succeeds with nothing saved', () =>
        mountFailing().then(({ wrapper, fetchWishlist }) => {
            fetchWishlist.mockReset().mockResolvedValue([]);

            return wrapper
                .get('[data-test=wishlist-load-retry]')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(wrapper.find('[data-test=wishlist-load-failed]').exists()).toBe(false);
                    expect(wrapper.text()).toContain('Nothing saved yet');
                });
        }));
});
