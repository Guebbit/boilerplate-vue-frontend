/**
 * @module
 * Mounts the real order detail page against a real, memory-history router — same template as
 * `products/tests/product-view.spec.ts`. Scoped to one thing: each line's picture comes from
 * `item.current`, resolved live against the catalogue, never a frozen `item.product.imageUrl` —
 * and a product with no picture carries none. `watchOrder` is stubbed so the store's own
 * fetch never runs; the order is seeded directly into the dictionary instead.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { ComponentPublicInstance } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import Order from '../views/OrderTarget.vue';
import { useOrdersStore } from '../store';
import { useSessionStore } from '@/infrastructure/session.ts';
import { reorder as apiReorder, listOrderCreditNotes, getOrderCreditNote } from '@api';
import { downloadBlob } from '@guebbit/js-toolkit';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { asStub } from '../../../../tests/support/stub.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { anOrderListItem } from './order-fixtures.ts';
import { nextRenderTick } from '../../../../tests/support/unit/mounted-vm.ts';
import { noopWatchHandle } from '../../../../tests/support/unit/watch-handle.ts';
import type { Order as OrderType } from '@types';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

/**
 * `reorder` alone is wrapped, real implementation and all (`vi.fn(actual.reorder)` calls through
 * unless a test overrides it): every other case in this file goes through the orders store's own
 * mocked reads. Only the in-flight-guard test below needs a controllable, genuinely pending API
 * call — the CART store's `loading` is real, TanStack-tracked state now, so nothing short of an
 * actual in-flight request can make it true.
 */
vi.mock('@api', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@api')>();
    return {
        ...actual,
        reorder: vi.fn(actual.reorder),
        listOrderCreditNotes: vi.fn(() => Promise.resolve({ items: [] })),
        // The server names the file (`Content-Disposition`); the HTTP layer hands it over as a File.
        getOrderCreditNote: vi.fn(() =>
            Promise.resolve(new File(['%PDF-1.4'], 'credit-note-CN-2026-0002.pdf'))
        )
    };
});

vi.mock('@guebbit/js-toolkit', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@guebbit/js-toolkit')>()),
    downloadBlob: vi.fn()
}));

wireModulesIntoCore();

/**
 * The real app router, scoped to the modules this test suite enables.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Mounts the detail page with `order` already the store's `currentOrder`, `actions` included.
 *
 * @param order - The shape under test.
 * @returns The mounted wrapper.
 */
const mountOrder = (order: OrderType) => {
    const store = useOrdersStore();
    vi.spyOn(store, 'watchOrder').mockImplementation(() => noopWatchHandle());
    store.addOrder(order);
    store.selectedOrderId = order.id;

    return mount(Order, {
        props: { id: order.id },
        global: {
            plugins: [router, vuetify, i18n],
            /**
             * `PaymentPanel`/`ShipmentPanel` fetch their own data as soon as an order id is
             * available — decoration on this page, not what is under test, and there is no
             * mocked transport here for either to talk to.
             */
            stubs: {
                PaymentPanel: true,
                ShipmentPanel: true,
                WithdrawalPanel: true,
                // Its own spec reads it; here only that the page mounts it.
                OrderTimeline: true
            }
        }
    });
};

/** One line, everything but `current` fixed — only what each case asserts on changes. */
const lineWith = (current?: OrderType['items'][number]['current']): OrderType['items'][number] => ({
    product: { id: 'p1', title: 'Gadget', price: '9.99', taxRate: 0 },
    quantity: 1,
    locale: 'en',
    ...(current ? { current } : {}),
    taxAmount: '0.00',
    netAmount: '9.99'
});

/** An order with no lines; each test adds the lines it needs. */
const BASE_ORDER: Omit<OrderType, 'items'> = {
    id: 'o1',
    email: 'buyer@example.com',
    status: 'pending',
    totalItems: 1,
    totalQuantity: 1,
    totalPrice: '9.99',
    netTotal: '9.99',
    taxTotal: '0.00',
    shippingNetAmount: '0.00',
    shippingTaxAmount: '0.00',
    taxSummary: [],
    paymentStatus: 'unpaid',
    fulfillmentStatus: 'unfulfilled',
    returnStatus: 'none',
    currency: 'EUR',
    orderNumber: '2026-000001',
    actions: {
        cancel: false,
        pay: false,
        recordPayment: false,
        process: false,
        overrideStatus: [],
        correctAddress: false,
        correctBilling: false,
        invoice: false,
        withdraw: false,
        delete: false,
        hardDelete: false,
        restore: false
    }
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
    return loadLocale('en').then(() => router.push('/en/orders/o1').then(() => router.isReady()));
});

describe('the invoice buttons', () => {
    it('are absent until the server says the order has been invoiced', () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        expect(wrapper.find('[data-test=order-download-invoice]').exists()).toBe(false);
        expect(wrapper.find('[data-test=order-view-invoice]').exists()).toBe(false);
    });

    it('are both enabled, with their normal labels, once actions.invoice is true', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            items: [lineWith()],
            actions: {
                cancel: false,
                pay: false,
                recordPayment: false,
                process: false,
                overrideStatus: [],
                correctAddress: false,
                correctBilling: false,
                invoice: true,
                withdraw: false,
                delete: false,
                hardDelete: false,
                restore: false
            }
        });

        const downloadButton = wrapper.get('[data-test=order-download-invoice]');
        expect(downloadButton.attributes('disabled')).toBeUndefined();
        expect(downloadButton.text()).toContain('Download invoice');

        const viewButton = wrapper.get('[data-test=order-view-invoice]');
        expect(viewButton.attributes('disabled')).toBeUndefined();
        expect(viewButton.text()).toContain('View invoice');
    });
});

/**
 * An invoiced order, the only kind that can carry credit notes.
 */
const invoicedOrder = (): OrderType => ({
    ...BASE_ORDER,
    items: [lineWith()],
    actions: { ...BASE_ORDER.actions, invoice: true }
});

describe('the credit notes', () => {
    const NOTE = {
        id: 'cn1',
        number: 'CN-2026-0001',
        issuedAt: '2026-09-30T10:00:00.000Z',
        currency: 'EUR',
        grandTotal: '9.99',
        reason: 'refund' as const,
        refundId: 'r1'
    };

    beforeEach(() => {
        vi.mocked(listOrderCreditNotes).mockClear();
        vi.mocked(getOrderCreditNote).mockClear();
        vi.mocked(downloadBlob).mockClear();
    });

    it('are not requested for an order with no invoice', async () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });
        await flushPromises();

        expect(listOrderCreditNotes).not.toHaveBeenCalled();
        expect(wrapper.find('[data-test=order-credit-note-row]').exists()).toBe(false);
    });

    it('show no row for an invoiced order that was never refunded', async () => {
        const wrapper = mountOrder(invoicedOrder());
        await flushPromises();

        expect(listOrderCreditNotes).toHaveBeenCalledWith('o1');
        expect(wrapper.find('[data-test=order-credit-note-row]').exists()).toBe(false);
    });

    it('list one row per note, and download only the clicked one', async () => {
        const second = { ...NOTE, id: 'cn2', number: 'CN-2026-0002' };
        vi.mocked(listOrderCreditNotes).mockResolvedValueOnce({ items: [NOTE, second] });
        const wrapper = mountOrder(invoicedOrder());
        await flushPromises();

        const rows = wrapper.findAll('[data-test=order-credit-note-row]');
        expect(rows).toHaveLength(2);
        expect(rows[0].text()).toContain('CN-2026-0001');

        await rows[1].get('[data-test=order-download-credit-note]').trigger('click');
        await flushPromises();

        expect(getOrderCreditNote).toHaveBeenCalledExactlyOnceWith('o1', 'cn2', {
            timeout: 35_000
        });
        expect(downloadBlob).toHaveBeenCalledExactlyOnceWith(
            expect.any(File),
            'credit-note-CN-2026-0002.pdf'
        );
    });

    it('reads the list again when a billing correction asks for the documents, since the reissue lands after the answer', async () => {
        const wrapper = mountOrder(invoicedOrder());
        await flushPromises();
        expect(listOrderCreditNotes).toHaveBeenCalledTimes(1);

        const correction = {
            ...NOTE,
            id: 'cn9',
            number: 'CN-2026-0009',
            reason: 'correction' as const
        };
        vi.mocked(listOrderCreditNotes).mockResolvedValueOnce({ items: [correction] });
        useOrdersStore().documentsRevision += 1;
        await flushPromises();

        expect(listOrderCreditNotes).toHaveBeenCalledTimes(2);
        expect(wrapper.get('[data-test=order-credit-note-row]').text()).toContain('CN-2026-0009');
    });

    it('says a credit note issued for a correction is one, since it reverses no refund', async () => {
        const correction = {
            id: 'cn3',
            number: 'CN-2026-0003',
            issuedAt: NOTE.issuedAt,
            currency: 'EUR',
            grandTotal: '9.99',
            reason: 'correction' as const
        };
        vi.mocked(listOrderCreditNotes).mockResolvedValueOnce({ items: [correction] });
        const wrapper = mountOrder(invoicedOrder());
        await flushPromises();

        expect(wrapper.get('[data-test=order-credit-note-row]').text()).toContain(
            'invoice corrected'
        );
    });

    it('block the download in place when the server refuses it', async () => {
        vi.mocked(listOrderCreditNotes).mockResolvedValueOnce({ items: [NOTE] });
        vi.mocked(getOrderCreditNote).mockRejectedValueOnce(new Error('rate limited'));
        const wrapper = mountOrder(invoicedOrder());
        await flushPromises();

        await wrapper.get('[data-test=order-download-credit-note]').trigger('click');
        await flushPromises();

        expect(downloadBlob).not.toHaveBeenCalled();
        expect(wrapper.get('[data-test=order-credit-note-error]').text()).not.toBe('');
    });
});

describe('the order number', () => {
    it('shows the order own number', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            orderNumber: '2026-000041',
            items: [lineWith()]
        });

        expect(wrapper.get('[data-test=order-number]').text()).toContain('2026-000041');
    });
});

describe('the timeline', () => {
    it('is mounted for the order shown, and keyed on the state the order is in', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            status: 'paid',
            paymentStatus: 'paid',
            items: [lineWith()]
        });

        const timeline = wrapper.getComponent({ name: 'OrderTimeline' });
        expect(timeline.props('orderId')).toBe('o1');
        // A move in any of the four states must change the key, or the history would go stale.
        expect(timeline.props('refreshKey')).toContain('paid|paid|unfulfilled|none');
    });

    it('is keyed again when a shipment panel reports a move, though `updatedAt` stays', async () => {
        /**
         * A partial shipment no longer moves `updatedAt`, so only the report itself can tell
         * the timeline that a second parcel left.
         */
        vi.spyOn(useOrdersStore(), 'fetchOrder').mockResolvedValue(undefined);
        const wrapper = mountOrder({ ...BASE_ORDER, status: 'processing', items: [lineWith()] });
        const keyOf = (): string =>
            String(wrapper.getComponent({ name: 'OrderTimeline' }).props('refreshKey'));
        const before = keyOf();

        wrapper.getComponent<ComponentPublicInstance>({ name: 'ShipmentPanel' }).vm.$emit('moved');
        await flushPromises();

        expect(keyOf()).not.toBe(before);
    });
});

describe('the payment deadline', () => {
    it("passes the order's own payBy into PaymentPanel", () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            payBy: '2026-01-10T12:00:00.000Z',
            items: [lineWith()]
        });

        expect(wrapper.getComponent({ name: 'PaymentPanel' }).props('payBy')).toBe(
            '2026-01-10T12:00:00.000Z'
        );
    });
});

describe('the VAT summary', () => {
    it('is absent on a pre-VAT order — no taxSummary at all', () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        expect(wrapper.find('[data-test=order-tax-summary]').exists()).toBe(false);
    });

    it('shows one row per rate, and the net/tax totals, once taxSummary is present', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            netTotal: '8.18',
            taxTotal: '1.81',
            taxSummary: [{ rate: 0.22, netAmount: '8.18', taxAmount: '1.81', grossAmount: '9.99' }],
            items: [lineWith()]
        });

        const summary = wrapper.get('[data-test=order-tax-summary]');
        expect(summary.text()).toContain('22%');
        expect(summary.text()).toContain('VAT summary');
    });

    it('lists the items and the VAT summary in the main column, between the details and the history', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            netTotal: '8.18',
            taxTotal: '1.81',
            taxSummary: [{ rate: 0.22, netAmount: '8.18', taxAmount: '1.81', grossAmount: '9.99' }],
            items: [lineWith()]
        });

        const html = wrapper.html();
        const at = (selector: string) => html.indexOf(`data-test="${selector}"`);
        expect(at('order-item')).toBeGreaterThan(-1);
        expect(at('order-item')).toBeLessThan(at('order-tax-summary'));
        expect(html.indexOf('data-tour="order-timeline"')).toBeGreaterThan(at('order-tax-summary'));
    });
});

/**
 * Grants (or withholds) `read:AuditLog`, the ability the "History" link is gated on — see
 * `users/tests/user-view.spec.ts` for the same gate on the user detail page.
 *
 * @param canReadAuditLog - Whether to hold the ability.
 */
const signIn = (canReadAuditLog: boolean) => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'operator1', email: 'operator@example.com', role: 'admin' };
    session.setAbilities({
        tenant: canReadAuditLog ? [['read', 'AuditLog']] : [],
        platform: []
    });
};

describe('the "History" link', () => {
    it('is absent for a visitor with no read:AuditLog', () => {
        signIn(false);
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        expect(wrapper.find('[data-test=order-history]').exists()).toBe(false);
    });

    it("links to the shop audit trail, filtered to this order's id, for a visitor who holds it", () => {
        signIn(true);
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        const link = wrapper.get('[data-test=order-history]');
        expect(link.attributes('href')).toBe('/en/audit?target=o1');
    });
});

describe('an order line’s price', () => {
    it("shows the frozen unit price and the line's net plus tax, in the order's own currency", () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            currency: 'GBP',
            // The server froze the line's total: net plus tax, which the page shows as it is.
            items: [{ ...lineWith(), quantity: 3, netAmount: '24.57', taxAmount: '5.40' }]
        });

        expect(wrapper.get('[data-test=order-item-unit-price]').text()).toContain('£9.99');
        expect(wrapper.get('[data-test=order-item-line-total]').text()).toContain('£29.97');
    });
});

describe('an order line’s picture', () => {
    it('renders the live imageUrl when the product still has one', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            items: [lineWith({ imageUrl: '/images/live.jpg' })]
        });

        const image = wrapper.get('[data-test=lazy-image]');
        expect(image.attributes('data-placeholder')).toBeUndefined();
        expect(image.find('img').attributes('src')).toContain('/images/live.jpg');
    });

    it('falls back to the placeholder for a product that never had a picture (`current: {}`)', () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith({})] });

        expect(wrapper.get('[data-test=lazy-image]').attributes('data-placeholder')).toBe('true');
    });

    it('falls back to the placeholder once the product is gone (no `current`)', () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        expect(wrapper.get('[data-test=lazy-image]').attributes('data-placeholder')).toBe('true');
    });
});

describe('the reorder button', () => {
    it("disables on the CART store's own loading, not the orders store's", () => {
        /**
         * `reorder` runs under the cart store's `fetchAny` — a double-click firing it twice is
         * exactly the bug this guard removes, and the orders store's own `loading` (already
         * exercised by the invoice/cancel cases above) says nothing about it.
         */
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });
        expect(wrapper.get('[data-test=order-reorder]').attributes('disabled')).toBeUndefined();

        /**
         * A genuinely pending API call — the cart store's `loading` is real, TanStack-tracked
         * state now, so nothing short of an actual in-flight `reorder` request moves it.
         */
        let release: ((error: Error) => void) | undefined;
        const gate = new Promise<never>((_resolve, reject) => {
            release = reject;
        });
        vi.mocked(apiReorder).mockReturnValueOnce(gate);

        return wrapper
            .get('[data-test=order-reorder]')
            .trigger('click')
            .then(() => nextRenderTick(wrapper))
            .then(() => {
                expect(
                    wrapper.get('[data-test=order-reorder]').attributes('disabled')
                ).toBeDefined();
                release?.(new Error('network down'));
                return nextRenderTick(wrapper);
            });
    });
});

/** The reorder answer: one per-line result, as the server reports it. */
const reorderAnswer = (reason?: 'summed' | 'capped' | 'removed') =>
    asStub<Awaited<ReturnType<typeof apiReorder>>>({
        cart: { items: [] },
        lines: [
            {
                productId: 'p1',
                requested: 1,
                resulting: reason === 'removed' ? 0 : 1,
                availability: 'in_stock',
                ...(reason ? { reason } : {})
            }
        ]
    });

/** The toasts the page has raised, newest last. */
const toasts = () => useNotificationsStore().messages.map(({ message }) => message);

describe('the reorder outcome', () => {
    it('says it plainly when every line came back', async () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });
        vi.mocked(apiReorder).mockResolvedValueOnce(reorderAnswer());

        await wrapper.get('[data-test=order-reorder]').trigger('click');
        await flushPromises();

        expect(toasts()).toEqual(['Order added to cart.']);
    });

    it('names what the cart did not get when a product has left the catalogue', async () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });
        vi.mocked(apiReorder).mockResolvedValueOnce(reorderAnswer('removed'));

        await wrapper.get('[data-test=order-reorder]').trigger('click');
        await flushPromises();

        expect(toasts()).toEqual(['Order added to cart, without what is no longer sold: Gadget.']);
    });

    it('names a line held back at the cap, which is not the same as one that left', async () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });
        vi.mocked(apiReorder).mockResolvedValueOnce(reorderAnswer('capped'));

        await wrapper.get('[data-test=order-reorder]').trigger('click');
        await flushPromises();

        expect(toasts()).toEqual([
            'Order added to cart, but these lines are at the most one line may hold: Gadget.'
        ]);
    });

    it('does not call a sum a problem', async () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });
        vi.mocked(apiReorder).mockResolvedValueOnce(reorderAnswer('summed'));

        await wrapper.get('[data-test=order-reorder]').trigger('click');
        await flushPromises();

        expect(toasts()).toEqual(['Order added to cart.']);
    });
});

describe('the three statuses beside the order status', () => {
    it('shows the payment and fulfillment state, and no return chip while none is open', () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        expect(wrapper.get('[data-test=order-payment-status]').text()).toBe('Unpaid');
        expect(wrapper.get('[data-test=order-fulfillment-status]').text()).toBe('Not started');
        expect(wrapper.find('[data-test=order-return-status]').exists()).toBe(false);
    });

    it('shows a partial refund and a return in progress as the server reports them', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            items: [lineWith()],
            paymentStatus: 'partially_refunded',
            fulfillmentStatus: 'fulfilled',
            returnStatus: 'partially_returned'
        });

        expect(wrapper.get('[data-test=order-payment-status]').text()).toBe('Partially refunded');
        expect(wrapper.get('[data-test=order-fulfillment-status]').text()).toBe('Delivered');
        expect(wrapper.get('[data-test=order-return-status]').text()).toBe('Partly returned');
    });
});

describe('the withdrawal panel', () => {
    it('is handed what the server said about the button, never a computed deadline', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            items: [lineWith()],
            withdrawUntil: '2026-10-01T10:00:00Z',
            actions: {
                ...BASE_ORDER.actions,
                withdraw: true
            }
        });

        expect(wrapper.findComponent({ name: 'WithdrawalPanel' }).props()).toMatchObject({
            orderId: 'o1',
            canWithdraw: true,
            withdrawUntil: '2026-10-01T10:00:00Z'
        });
    });
});

describe('goods with no right of withdrawal', () => {
    it('are marked on their line', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            items: [
                {
                    ...lineWith(),
                    product: {
                        id: 'p1',
                        title: 'Engraved mug',
                        price: '9.99',
                        taxRate: 0,
                        noWithdrawal: true
                    }
                }
            ]
        });

        expect(wrapper.get('[data-test=order-item-no-withdrawal]').text()).toContain(
            'No right of withdrawal'
        );
    });

    it('carry no note on an ordinary line', () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        expect(wrapper.find('[data-test=order-item-no-withdrawal]').exists()).toBe(false);
    });
});

describe('a preorder line', () => {
    it('says it ships from the date it was sold against', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            items: [
                {
                    ...lineWith(),
                    product: {
                        id: 'p1',
                        title: 'Limited vinyl',
                        price: '29.00',
                        taxRate: 0,
                        preorder: true,
                        releaseDate: '2027-03-15'
                    }
                }
            ]
        });

        expect(wrapper.get('[data-test=order-item-preorder]').text()).toMatch(
            /^Preorder: ships from .*2027/
        );
    });

    it('says an owed backorder line ships by the shop day it was promised, never a shifted one', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            items: [{ ...lineWith(), backorderedQuantity: 2, promisedAt: '2027-03-15' }]
        });

        // A plain day read in the browser's own zone would be 14 March west of UTC.
        expect(wrapper.get('[data-test=order-item-owed]').text()).toMatch(/2 of these.*15.*2027/);
    });

    it('carries no note on a line sold from the shelf', () => {
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        expect(wrapper.find('[data-test=order-item-preorder]').exists()).toBe(false);
    });
});

/** Signs the viewer in holding exactly these abilities. */
const signInWith = (tenant: [string, string][]) => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'u1', email: 'someone@example.com', role: 'customer' };
    session.setAbilities({ tenant, platform: [] });
};

describe('the edit button', () => {
    it('is hidden from a customer, who would only meet a guard refusal', () => {
        signInWith([['read', 'Order']]);
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        expect(wrapper.find('[data-test=go-to-edit]').exists()).toBe(false);
    });

    it('is shown to staff who may update orders', () => {
        signInWith([['update', 'Order']]);
        const wrapper = mountOrder({ ...BASE_ORDER, items: [lineWith()] });

        expect(wrapper.find('[data-test=go-to-edit]').exists()).toBe(true);
    });
});

describe('the shipping method', () => {
    it('reads as its name, not the id the order froze', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            items: [lineWith()],
            shippingMethod: 'express',
            shippingCost: '5.00'
        });

        const shipping = wrapper.get('[data-test=order-shipping]').text();
        expect(shipping).toContain('Express');
        expect(shipping).not.toContain('express');
    });

    it('falls back to the id for a method this deployment has no wording for', () => {
        const wrapper = mountOrder({
            ...BASE_ORDER,
            items: [lineWith()],
            shippingMethod: 'drone',
            shippingCost: '5.00'
        });

        expect(wrapper.get('[data-test=order-shipping]').text()).toContain('drone');
    });
});

describe('a list-seeded row has no detail yet', () => {
    it('renders without an error and holds Reorder back, then fills in once the full order lands', async () => {
        // the cache holds a list item: no items, no shipping, no email
        const store = useOrdersStore();
        vi.spyOn(store, 'watchOrder').mockImplementation(() => noopWatchHandle());
        store.addOrder(anOrderListItem({ id: BASE_ORDER.id }));
        store.selectedOrderId = BASE_ORDER.id;
        const wrapper = mount(Order, {
            props: { id: BASE_ORDER.id },
            global: {
                plugins: [router, vuetify, i18n],
                stubs: {
                    PaymentPanel: true,
                    ShipmentPanel: true,
                    WithdrawalPanel: true,
                    OrderTimeline: true
                }
            }
        });
        await flushPromises();

        const reorderButton = () => wrapper.get('[data-test=order-reorder]');
        expect(reorderButton().attributes('disabled')).toBeDefined();
        expect(wrapper.find('[data-test=order-shipping]').exists()).toBe(false);

        // the detail read `watchOrder` makes in the real app lands in the cache
        store.addOrder({
            ...BASE_ORDER,
            items: [lineWith()],
            shippingMethod: 'express',
            shippingCost: '5.00'
        });
        await flushPromises();

        expect(reorderButton().attributes('disabled')).toBeUndefined();
        expect(wrapper.find('[data-test=order-shipping]').exists()).toBe(true);
    });
});
