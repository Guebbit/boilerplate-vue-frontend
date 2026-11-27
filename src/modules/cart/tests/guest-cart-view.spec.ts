/**
 * @module
 * The cart a guest sees: lines priced by one batched product read, steppers that change a list in
 * the browser, a way to sign in and come back, and what happens when a product has gone (the line stays, marked). Mounted
 * against a real router (for the `continue` link) with the products read stubbed.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { axeViolations } from '../../../../tests/support/unit/axe.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import GuestCart from '../components/GuestCart.vue';
import { MAX_GUEST_LINE_QUANTITY } from '../domain';
import { useCartStore } from '../store';
import { searchProducts } from '@api';
import * as schemas from '@api/schemas';
import { useDialogStore } from '@/ui/dialog.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { asStub } from '../../../../tests/support/stub';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import type { Product } from '@types';
import { NO_PRODUCT_ACTIONS } from '@/modules/products/tests/product-fixtures.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    searchProducts: vi.fn()
}));

/**
 * The real routes, so `Login` resolves exactly as it does in the app.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * A catalogue product.
 *
 * @param id - The product id.
 * @param price - Its unit price.
 * @returns The product as the batch read answers it.
 */
const aProduct = (id: string, price: string): Product => ({
    id,
    title: `Product ${id}`,
    price,
    currency: 'EUR',
    actions: NO_PRODUCT_ACTIONS
});

/**
 * The mounted page, unmounted after each case.
 */
let wrapper: VueWrapper | undefined;

/**
 * Makes the batched product search answer with whichever of `catalogue` the request asked for,
 * as the real endpoint does for the ids a guest may still see.
 *
 * @param catalogue - The products that exist.
 * @param gate - Holds the answer back until its promise settles; a rejection fails the read.
 */
const catalogAnswers = (catalogue: Product[], gate?: () => Promise<unknown>) =>
    vi.mocked(searchProducts).mockImplementation((body) =>
        (gate?.() ?? Promise.resolve()).then(() => {
            const items = catalogue.filter(({ id }) => (body.id ?? []).includes(id));
            return asStub<Awaited<ReturnType<typeof searchProducts>>>(
                contractResponse(schemas.SearchProductsResponse, {
                    items,
                    meta: { totalItems: items.length, page: 1, pageSize: 100, totalPages: 1 }
                })
            );
        })
    );

/**
 * Mounts the page with a guest cart already holding `lines`, and the batched product read
 * answering with `catalogue`.
 *
 * @param lines - The guest cart, as `[productId, quantity]` pairs.
 * @param catalogue - The products the read still returns.
 * @param gate - Holds the read's answer back, or fails it.
 */
const mountPage = async (
    lines: [string, number][],
    catalogue: Product[] = lines.map(([id]) => aProduct(id, '10.00')),
    gate?: () => Promise<unknown>
) => {
    const cart = useCartStore();
    cart.guestLines = lines.map(([productId, quantity]) => ({ productId, quantity }));
    catalogAnswers(catalogue, gate);
    wrapper = mount(GuestCart, {
        global: { plugins: [router, vuetify, i18n] },
        attachTo: document.body
    });
    await flushPromises();
    return { cart, wrapper };
};

beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
    vi.clearAllMocks();
    return loadLocale('en').then(() => router.push('/en/cart').then(() => router.isReady()));
});

afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    document.body.replaceChildren();
});

describe('an empty guest cart', () => {
    it('says so and offers the products, and asks the server nothing', async () => {
        const { wrapper: page } = await mountPage([]);

        expect(page.text()).toContain('Your cart is empty');
        expect(page.find('[data-test=guest-cart-item]').exists()).toBe(false);
        expect(searchProducts).not.toHaveBeenCalled();
    });
});

describe('a guest cart with lines', () => {
    it('prices each line from the batched read, in one request', async () => {
        const { wrapper: page } = await mountPage(
            [
                ['p1', 2],
                ['p2', 1]
            ],
            [aProduct('p1', '10.00'), aProduct('p2', '4.50')]
        );

        expect(searchProducts).toHaveBeenCalledTimes(1);
        expect(searchProducts).toHaveBeenCalledWith({ id: ['p1', 'p2'], page: 1, pageSize: 2 });
        const prices = page.findAll('[data-test=guest-cart-line-price]').map((line) => line.text());
        expect(prices[0]).toContain('€20.00');
        expect(prices[1]).toContain('€4.50');
    });

    it('shows each line its product’s small picture, the full one failing that, else a stand-in', async () => {
        const { wrapper: page } = await mountPage(
            [
                ['p1', 1],
                ['p2', 1],
                ['p3', 1]
            ],
            [
                { ...aProduct('p1', '10.00'), thumbnailUrl: '/t/p1.webp', imageUrl: '/i/p1.jpg' },
                { ...aProduct('p2', '10.00'), imageUrl: '/i/p2.jpg' },
                aProduct('p3', '10.00')
            ]
        );

        const pictures = page
            .findAll('[data-test=guest-cart-item] [data-test=lazy-image] img')
            .map((image) => image.attributes('src'));
        expect(pictures[0]).toContain('/t/p1.webp');
        expect(pictures[1]).toContain('/i/p2.jpg');
        expect(pictures[2]).toBe('/images/no-image-placeholder.svg');
    });

    it('states the items total once every line is priced', async () => {
        const { wrapper: page } = await mountPage(
            [
                ['p1', 2],
                ['p2', 1]
            ],
            [aProduct('p1', '10.00'), aProduct('p2', '4.50')]
        );

        expect(page.get('[data-test=guest-cart-total]').text()).toContain('€24.50');
    });

    it('shows no total while a line has no price yet, rather than a wrong one', async () => {
        const { wrapper: page } = await mountPage(
            [['p1', 2]],
            [],
            () => new Promise(() => undefined)
        );

        expect(page.find('[data-test=guest-cart-total]').exists()).toBe(false);
    });

    it('counts distinct lines and units in the summary', async () => {
        const { wrapper: page } = await mountPage([
            ['p1', 2],
            ['p2', 3]
        ]);

        const summary = page.get('[data-test=guest-cart-summary]').text();
        expect(summary).toContain('2');
        expect(summary).toContain('5');
    });

    it('offers no shipping, address or payment: checkout needs an account', async () => {
        const { wrapper: page } = await mountPage([['p1', 1]]);

        expect(page.find('[data-test=cart-checkout]').exists()).toBe(false);
        expect(page.get('[data-test=guest-cart-intro]').text()).toContain('Sign in to check out');
    });
});

describe('signing in from the guest cart', () => {
    it('goes to the login page and asks to come back to the cart', async () => {
        const { wrapper: page } = await mountPage([['p1', 1]]);

        const href = page.get('[data-test=guest-cart-sign-in]').attributes('href') ?? '';
        const url = new URL(href, 'http://localhost');

        expect(url.pathname).toBe('/en/login');
        expect(url.searchParams.get('continue')).toBe('/en/cart');
    });
});

describe('changing the lines', () => {
    it('steps a quantity up and down, saving to the guest list', async () => {
        const { wrapper: page, cart } = await mountPage([['p1', 2]]);

        await page.get('[data-test=guest-cart-increase]').trigger('click');
        expect(cart.guestLines).toEqual([{ productId: 'p1', quantity: 3 }]);

        await page.get('[data-test=guest-cart-decrease]').trigger('click');
        await page.get('[data-test=guest-cart-decrease]').trigger('click');
        expect(cart.guestLines).toEqual([{ productId: 'p1', quantity: 1 }]);
    });

    it('cannot step below one: removing is its own button', async () => {
        const { wrapper: page } = await mountPage([['p1', 1]]);

        expect(page.get('[data-test=guest-cart-decrease]').attributes('disabled')).toBeDefined();
    });

    it('cannot step past the most a line may hold', async () => {
        const { wrapper: page } = await mountPage([['p1', MAX_GUEST_LINE_QUANTITY]]);

        expect(page.get('[data-test=guest-cart-increase]').attributes('disabled')).toBeDefined();
    });

    it('names each control after its product, since the buttons are icons', async () => {
        const { wrapper: page } = await mountPage([['p1', 2]]);

        expect(page.get('[data-test=guest-cart-increase]').attributes('aria-label')).toBe(
            'Increase quantity of product Product p1'
        );
        expect(page.get('[data-test=guest-cart-remove]').attributes('aria-label')).toBe(
            'Remove product Product p1'
        );
    });

    it('removes a line, and the empty state takes over with the last one', async () => {
        const { wrapper: page, cart } = await mountPage([
            ['p1', 1],
            ['p2', 1]
        ]);

        await page.findAll('[data-test=guest-cart-remove]')[0]?.trigger('click');
        expect(cart.guestLines.map(({ productId }) => productId)).toEqual(['p2']);

        await page.get('[data-test=guest-cart-remove]').trigger('click');
        expect(page.text()).toContain('Your cart is empty');
    });
});

describe('clearing the cart', () => {
    it('asks first, and empties it on yes', async () => {
        const { wrapper: page, cart } = await mountPage([['p1', 1]]);
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);

        await page.get('[data-test=guest-cart-clear]').trigger('click');
        await flushPromises();

        expect(confirm).toHaveBeenCalledTimes(1);
        expect(cart.guestLines).toEqual([]);
    });

    it('asks once when the button is pressed twice before the first answer', async () => {
        const { wrapper: page } = await mountPage([['p1', 1]]);
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);
        const button = page.get('[data-test=guest-cart-clear]');

        await Promise.all([button.trigger('click'), button.trigger('click')]);
        await flushPromises();

        expect(confirm).toHaveBeenCalledTimes(1);
    });

    it('leaves it alone on no', async () => {
        const { wrapper: page, cart } = await mountPage([['p1', 1]]);
        vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(false);

        await page.get('[data-test=guest-cart-clear]').trigger('click');
        await flushPromises();

        expect(cart.guestLines).toHaveLength(1);
    });
});

describe('a product that is no longer there', () => {
    it('keeps the line, marked no longer available, with its Remove button; the rest is untouched', async () => {
        const { wrapper: page, cart } = await mountPage(
            [
                ['gone', 2],
                ['kept', 1]
            ],
            [aProduct('kept', '10.00')]
        );

        expect(cart.guestLines).toEqual([
            { productId: 'gone', quantity: 2 },
            { productId: 'kept', quantity: 1 }
        ]);
        const [goneLine, keptLine] = page.findAll('[data-test=guest-cart-item]');
        expect(goneLine?.get('[data-test=guest-cart-line-removed]').text()).toBe(
            'No longer available'
        );
        expect(goneLine?.find('[data-test=guest-cart-remove]').exists()).toBe(true);
        expect(keptLine?.find('[data-test=guest-cart-line-removed]').exists()).toBe(false);
    });

    it('marks a line whose product is off sale, and only that one', async () => {
        const { wrapper: page } = await mountPage(
            [
                ['off', 1],
                ['on', 1]
            ],
            [{ ...aProduct('off', '10.00'), purchasable: false }, aProduct('on', '10.00')]
        );

        const [offLine, onLine] = page.findAll('[data-test=guest-cart-item]');
        expect(offLine?.get('[data-test=guest-cart-line-unavailable]').text()).toBe(
            'Not available right now'
        );
        expect(offLine?.find('[data-test=guest-cart-line-removed]').exists()).toBe(false);
        expect(onLine?.find('[data-test=guest-cart-line-unavailable]').exists()).toBe(false);
    });

    it('raises no toast: the shopper decides what leaves the cart', async () => {
        await mountPage([['gone', 1]], []);

        expect(useNotificationsStore().messages).toEqual([]);
    });

    it('marks every missing product, one line each', async () => {
        const { wrapper: page } = await mountPage(
            [
                ['gone1', 1],
                ['gone2', 1],
                ['kept', 1]
            ],
            [aProduct('kept', '10.00')]
        );

        expect(page.findAll('[data-test=guest-cart-line-removed]')).toHaveLength(2);
    });

    it('lets the shopper remove the marked line', async () => {
        const { wrapper: page, cart } = await mountPage([['gone', 1]], []);

        await page.get('[data-test=guest-cart-remove]').trigger('click');

        expect(cart.guestLines).toEqual([]);
    });

    it('marks nothing when every product came back', async () => {
        const { wrapper: page } = await mountPage([['p1', 1]]);

        expect(page.find('[data-test=guest-cart-line-removed]').exists()).toBe(false);
    });

    it('does not take a failed read for a vanished product: the lines stay, with an error', async () => {
        const { wrapper: page, cart } = await mountPage([['p1', 1]], [], () =>
            Promise.reject(new Error('network down'))
        );

        expect(cart.guestLines).toHaveLength(1);
        expect(page.get('[data-test=guest-cart-error]').text()).toContain('network down');
        expect(page.find('[data-test=guest-cart-line-removed]').exists()).toBe(false);
    });

    it('does not take a read the language switch canceled for a vanished product', async () => {
        const read = Promise.withResolvers<undefined>();
        const { cart, wrapper: page } = await mountPage([['p1', 1]], [], () => read.promise);

        await loadLocale('it');
        read.resolve(undefined);
        await flushPromises();

        expect(cart.guestLines).toHaveLength(1);
        expect(page.find('[data-test=guest-cart-line-removed]').exists()).toBe(false);
        await loadLocale('en');
    });
});

describe('the warning beside a line', () => {
    it('says what the clamp did, beside the line it happened to and no other', async () => {
        const { wrapper: page, cart } = await mountPage([
            ['p1', 3],
            ['p2', 1]
        ]);

        cart.lineWarnings = {
            p1: {
                code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
                productId: 'p1',
                requested: 4,
                resulting: 3
            }
        };
        await flushPromises();

        const warnings = page.findAll('[data-test=guest-cart-line-warning]');
        expect(warnings).toHaveLength(1);
        expect(warnings[0]?.text()).toBe(
            'Only 3 available, so the line was set to 3 instead of 4.'
        );
        // One polite live region, so it is read once when it appears.
        expect(warnings[0]?.attributes('role')).toBe('status');
        // Beside the first line, not the second.
        const [first, second] = page.findAll('[data-test=guest-cart-item]');
        expect(first?.element.parentElement?.contains(warnings[0]?.element ?? null)).toBe(true);
        expect(second?.element.parentElement?.contains(warnings[0]?.element ?? null)).toBe(false);
    });

    it('names the product when it cannot be bought at all', async () => {
        const { wrapper: page, cart } = await mountPage([['p1', 1]]);

        cart.lineWarnings = {
            p1: {
                code: 'MERCHANDISE_OUT_OF_STOCK',
                productId: 'p1',
                requested: 1,
                resulting: 0
            }
        };
        await flushPromises();

        expect(page.get('[data-test=guest-cart-line-warning]').text()).toContain(
            'Product p1 cannot be bought right now, so nothing was added.'
        );
    });

    it('is absent when every write landed as asked', async () => {
        const { wrapper: page } = await mountPage([['p1', 1]]);

        expect(page.find('[data-test=guest-cart-line-warning]').exists()).toBe(false);
    });
});

describe('the page, audited', () => {
    it('breaks no accessibility rule axe can check without a rendered page', async () => {
        await mountPage([
            ['p1', 2],
            ['p2', 1]
        ]);

        expect(await axeViolations()).toEqual([]);
    });
});
