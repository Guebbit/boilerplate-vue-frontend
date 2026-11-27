/**
 * @module
 * `ProductCard.vue` — the shopper's catalogue tile. What it must get right: the price and the
 * availability read off the product, the title is the (only) link to the product page, the
 * contributed `product-actions` render on it without the products module knowing who they are, a
 * guest is told to sign in, and nothing on it is a staff control.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { defineComponent, h } from 'vue';
import type { Component } from 'vue';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { SLOTS_KEY } from '@/kernel/slots';
import { useSessionStore } from '@/infrastructure/session.ts';
import ProductCard from '../components/ProductCard.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProduct } from './product-fixtures.ts';
import type { Product, ProductAvailability } from '@types';
import { clearAvailability, recordAvailability } from '../availability.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

// The shop states the backorder promise; these cases are about the wording around it.
vi.mock('@/modules/shop', async (importOriginal) => {
    const { ref } = await import('vue');
    return {
        ...(await importOriginal<typeof import('@/modules/shop')>()),
        backorderPromiseDays: ref(30)
    };
});

wireModulesIntoCore();

/**
 * The real app router, so the title link resolves to the real `ProductTarget` route.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * A stand-in for a contributed button: prints the id of the product it was handed.
 */
const SlotProbe = defineComponent({
    props: { product: { type: Object, required: true } },
    setup: (props) => () => h('button', { 'data-test': 'slot-probe' }, String(props.product.id))
});

/**
 * Mounts a card for `product`, with `contributions` in the `product-actions` slot, and the
 * availability the watcher (rendered by the list) would already have read: in stock unless a case says otherwise,
 * `null` for a read that has not landed.
 */
const mountCard = (
    product: Product,
    contributions: Component[] = [],
    availability: Partial<ProductAvailability> | null = {}
) => {
    if (availability)
        recordAvailability(
            product.id,
            { productId: product.id, availability: 'in_stock', ...availability },
            0
        );
    return mount(ProductCard, {
        props: { product },
        global: {
            plugins: [router, vuetify, i18n],
            provide: { [SLOTS_KEY as symbol]: { 'product-actions': contributions } }
        }
    });
};

beforeEach(() => {
    clearAvailability();
    setActivePinia(createPinia());
    return loadLocale('en').then(() => router.push('/en/products').then(() => router.isReady()));
});

describe('ProductCard — what a shopper reads', () => {
    it('shows the price in the product’s own currency', () => {
        const wrapper = mountCard(aProduct({ price: '120.00', currency: 'EUR' }));

        expect(wrapper.get('[data-test=product-card-price]').text()).toMatch(/120/);
        expect(wrapper.get('[data-test=product-card-price]').text()).toMatch(/€|EUR/);
    });

    it('marks a product with nothing left as sold out', () => {
        const wrapper = mountCard(aProduct(), [], { availability: 'out_of_stock' });

        expect(wrapper.get('[data-test=product-card-availability]').text()).toBe('Sold out');
    });

    it('marks an off-sale product as not available, ahead of its stock', () => {
        const wrapper = mountCard(aProduct({ purchasable: false }), [], {
            availability: 'out_of_stock'
        });

        expect(wrapper.get('[data-test=product-card-availability]').text()).toBe(
            'Not available right now'
        );
        expect(wrapper.get('[data-test=product-card-availability]').attributes('data-shelf')).toBe(
            'off-sale'
        );
    });

    it('reads a preorder whose allowance is full as "Preorders full", not sold out', () => {
        const wrapper = mountCard(aProduct({ releaseDate: '2999-01-01' }), [], {
            availability: 'out_of_stock'
        });
        const badge = wrapper.get('[data-test=product-card-availability]');

        expect(badge.text()).toBe('Preorders full');
        expect(badge.attributes('data-shelf')).toBe('preorders-full');
    });

    it('tells a preorder from sold out, with the date the server says it ships from', () => {
        const wrapper = mountCard(aProduct(), [], {
            availability: 'preorder',
            availabilityDate: '2027-03-15'
        });
        const badge = wrapper.get('[data-test=product-card-availability]');

        expect(badge.text()).toMatch(/^Preorder · ships .*2027/);
        expect(badge.attributes('data-shelf')).toBe('preorder');
    });

    it('tells a backorder from sold out, always with its promise', () => {
        const dated = mountCard(aProduct({ restockDate: '2027-03-15' }), [], {
            availability: 'backorder',
            availabilityDate: '2027-03-15'
        });
        const undated = mountCard(aProduct({ id: 'p-undated' }), [], {
            availability: 'backorder',
            availabilityDate: '2027-01-20'
        });

        const badge = dated.get('[data-test=product-card-availability]');
        expect(badge.text()).toMatch(/^Backorder · ships by .*2027/);
        expect(badge.attributes('data-shelf')).toBe('backorder');
        expect(undated.get('[data-test=product-card-availability]').text()).toBe(
            'Backorder · ships within 30 days'
        );
    });

    it('marks an in-stock product as in stock', () => {
        const wrapper = mountCard(aProduct());

        expect(wrapper.get('[data-test=product-card-availability]').text()).toBe('In stock');
    });

    it('shows no badge until the availability is loaded, rather than a wrong one', () => {
        const wrapper = mountCard(aProduct(), [], null);

        expect(wrapper.find('[data-test=product-card-availability]').exists()).toBe(false);
    });

    it('links the title, and only the title, to the product page', () => {
        const wrapper = mountCard(aProduct({ id: 'p9', title: 'Oak stool' }));
        const link = wrapper.get('[data-test=product-card-link]');

        expect(link.text()).toBe('Oak stool');
        expect(link.attributes('href')).toBe('/en/products/p9');
        expect(wrapper.findAll('a')).toHaveLength(1);
    });

    it('carries no staff control', () => {
        const wrapper = mountCard(aProduct());

        expect(wrapper.find('[data-test=row-edit]').exists()).toBe(false);
        expect(wrapper.find('[data-test=row-delete]').exists()).toBe(false);
    });
});

describe('ProductCard — the contributed actions', () => {
    it('renders every contribution, handing each the product', () => {
        const wrapper = mountCard(aProduct({ id: 'p-slot' }), [SlotProbe]);

        expect(wrapper.get('[data-test=slot-probe]').text()).toBe('p-slot');
    });

    it('tells a guest to sign in', () => {
        expect(mountCard(aProduct()).find('[data-test=product-card-login]').exists()).toBe(true);
    });

    it('does not tell a signed-in shopper to sign in', () => {
        const session = useSessionStore();
        signInForTest();
        session.viewer = { id: 'u1', email: 'shopper@example.com', role: 'customer' };

        expect(mountCard(aProduct()).find('[data-test=product-card-login]').exists()).toBe(false);
    });
});
