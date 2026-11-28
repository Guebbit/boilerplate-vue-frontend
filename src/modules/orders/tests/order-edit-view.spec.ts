/**
 * @module
 * Mounts the real edit page against a real, memory-history router, proving `OrderEdit.vue` gains
 * its controls from the order's `actions`, as `OrderTarget.vue` does: a list-cache arrival carries them
 * already, so the page offers the moves without a second fetch. Same template as
 * `product-view.spec.ts`/`wishlist-view.spec.ts`: a real router over
 * `collectModuleRoutes(enabledModules)`, and the store's own watch stubbed.
 *
 * `@/modules/payments` is mocked rather than imported past its barrel — `useOrderRefund` would
 * otherwise fire a real, unmocked HTTP call this suite has nothing to answer, and reaching its
 * store directly is exactly what `eslint-plugin-boundaries` forbids for a sibling module.
 * `PaidOutsideFields` is a small stand-in with the same `v-model` and `data-test` hooks: the real one
 * has its own spec in the payments module. `OrderDisputes` is stubbed the same way (it reads the payments store). `RecordOfflinePaymentForm` likewise, for the same reason: mounting the real one
 * would wire in `useRecordOfflinePayment` and a live payments store this suite never seeds.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { ref, nextTick } from 'vue';
import OrderEdit from '../views/OrderEdit.vue';
import { useOrdersStore } from '../store.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { anOrderListItem } from './order-fixtures.ts';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';
import { noopWatchHandle } from '../../../../tests/support/unit/watch-handle.ts';
import { OrderStatus } from '@api';
import type { Order, OrderActions, PaidOutside, Refund } from '@types';
import { useDialogStore } from '@/ui/dialog.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

/** Stub for the payments module's `refreshPayment`. */
const refreshPayment = vi.fn(() => Promise.resolve());

/** Stub for the payments module's `refund`; takes an optional partial amount. */
const refund = vi.fn((_amount?: number, _paidOutside?: PaidOutside) => Promise.resolve());

/** Whether the mocked refund action is currently allowed. */
const mockCanRefund = ref(false);

/** Whether the mocked payment currently offers a late transfer. */
const mockCanRecordLateTransfer = ref(false);

/** Whether the mocked refund is in flight. */
const mockRefundLoading = ref(false);

/** Stub for the payments module's `settle`: confirms one hand-paid refund as returned. */
const settle = vi.fn((_refundId: string) => Promise.resolve());

/** The hand-paid refunds the mocked payment offers to mark as returned. */
const mockSettleable = ref<Refund[]>([]);

vi.mock('@/modules/payments', () => ({
    PaidOutsideFields: {
        name: 'PaidOutsideFields',
        props: ['modelValue'],
        emits: ['update:modelValue'],
        template: `<div data-test="paid-outside-fields">
            <div data-test="paid-outside-switch">
                <input type="checkbox" :checked="modelValue !== undefined"
                    @change="$emit('update:modelValue', $event.target.checked ? { method: 'cash' } : undefined)" />
            </div>
            <div v-if="modelValue" data-test="paid-outside-method" />
            <div v-if="modelValue" data-test="paid-outside-reference">
                <input :value="modelValue.reference ?? ''"
                    @input="$emit('update:modelValue', { method: modelValue.method, reference: $event.target.value })" />
            </div>
        </div>`
    },
    useOrderRefund: () => ({
        canRefund: mockCanRefund,
        canRecordLateTransfer: mockCanRecordLateTransfer,
        settleable: mockSettleable,
        refund,
        settle,
        refreshPayment,
        refundLoading: mockRefundLoading
    }),
    RecordOfflinePaymentForm: {
        name: 'RecordOfflinePaymentForm',
        template: '<div data-test="record-offline-payment-form" />'
    },
    OrderDisputes: {
        name: 'OrderDisputes',
        template: '<div data-test="order-disputes" />'
    }
}));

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
 * A signed-in operator — `OrderEdit`'s route is `access: 'admin'` in the real router, though this
 * spec's bespoke router carries no guard to enforce it.
 */
const signInAsAdmin = (abilities: [string, string][] = [['create', 'Payment']]) => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'u1', email: 'operator@example.com', role: 'admin' };
    session.setAbilities({ tenant: abilities, platform: [] });
};

/**
 * `OrderActions`, defaulted to "nothing" — each case overrides only the fields its own scenario
 * is about, rather than restating `process`/`overrideStatus` (this suite's concern only
 * in "the correct-status door" below) at every call site.
 */
const anAction = (overrides: Partial<OrderActions> = {}): OrderActions => ({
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
    restore: false,
    ...overrides
});

/**
 * A minimal order, everything but what each case overrides.
 */
const anOrder = (overrides: Partial<Order> = {}): Order => ({
    id: 'o1',
    userId: 'u1',
    email: 'shopper@example.com',
    items: [],
    totalItems: 0,
    totalQuantity: 0,
    totalPrice: '0.00',
    currency: 'EUR',
    orderNumber: '2026-000001',
    netTotal: '0.00',
    taxTotal: '0.00',
    shippingNetAmount: '0.00',
    shippingTaxAmount: '0.00',
    taxSummary: [],
    status: OrderStatus.pending,
    paymentStatus: 'unpaid',
    fulfillmentStatus: 'unfulfilled',
    returnStatus: 'none',
    actions: anAction(),
    ...overrides
});

/**
 * Mounts the edit page exactly as a list-cache arrival would: the store already holds the row for
 * the id, `actions` included, and the stubbed `fetchOrder` answers any later forced re-fetch.
 *
 * The `fetchOrder` spy is returned alongside the wrapper — spied BEFORE mounting, since the page
 * destructures its actions off the store at setup time (see the override test's own note) — so a
 * later action's own forced re-fetch can be asserted on too.
 *
 * @param detailOrder - The order the store holds and a forced re-fetch resolves to.
 * @returns The mounted wrapper, and the `fetchOrder` spy driving it.
 */
const mountFromListCache = (detailOrder: Order) => {
    const orders = useOrdersStore();
    vi.spyOn(orders, 'watchOrder').mockImplementation(() => noopWatchHandle());
    orders.addOrder(detailOrder);
    orders.selectedOrderId = detailOrder.id;
    const fetchOrder = vi.spyOn(orders, 'fetchOrder').mockImplementation(() => {
        orders.addOrder(detailOrder);
        return Promise.resolve(detailOrder);
    });

    const wrapper = mount(OrderEdit, {
        props: { id: detailOrder.id },
        global: {
            plugins: [router, vuetify, i18n]
        }
    });
    return { wrapper, fetchOrder };
};

beforeEach(() => {
    setActivePinia(createPinia());
    refreshPayment.mockClear();
    refund.mockClear();
    settle.mockClear();
    mockSettleable.value = [];
    mockCanRefund.value = false;
    mockCanRecordLateTransfer.value = false;
    mockRefundLoading.value = false;
    return loadLocale('en').then(() =>
        router.push('/en/orders/o1/edit').then(() => router.isReady())
    );
});

describe('a list-cache arrival gains actions', () => {
    it('enables Cancel once the forced re-fetch lands', () => {
        /**
         * `status` is not a form field — the moves this page renders from
         * `actions` are the cancel/refund/override controls, not a status select, so proving the
         * re-fetch landed means proving THOSE gain their real state.
         */
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.shipped,
            actions: anAction({
                cancel: true,
                pay: false
            })
        });

        const { wrapper } = mountFromListCache(detail);

        /**
         * The mount itself proves nothing yet — `actions` only lands once the forced re-fetch's
         * promise resolves and Vue re-renders on it.
         */
        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(wrapper.get('[data-test=button-cancel-only]').attributes('disabled')).toBe(
                    undefined
                );
            });
    });

    it('leaves Cancel disabled once actions.cancel answers false', () => {
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.delivered,
            actions: anAction({ cancel: false, pay: false })
        });

        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(
                    wrapper.get('[data-test=button-cancel-only]').attributes('disabled')
                ).not.toBe(undefined);
                expect(
                    wrapper.get('[data-test=button-cancel-and-refund]').attributes('disabled')
                ).not.toBe(undefined);
            });
    });
});

describe('refunding', () => {
    it('disables Refund only while a refund is in flight, even though the orders store is idle', () => {
        signInAsAdmin();
        mockCanRefund.value = true;
        const detail = anOrder({
            status: OrderStatus.pending,
            actions: anAction({ cancel: true, pay: false })
        });
        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                // The orders store's own `loading` is idle — only the payments store's is not.
                expect(wrapper.get('[data-test=button-refund-only]').attributes('disabled')).toBe(
                    undefined
                );
                mockRefundLoading.value = true;
                return nextTick();
            })
            .then(() => {
                expect(
                    wrapper.get('[data-test=button-refund-only]').attributes('disabled')
                ).not.toBe(undefined);
            });
    });
});

/** An admin's order with an open refund, mounted and settled. */
const mountRefundable = () => {
    signInAsAdmin();
    mockCanRefund.value = true;
    const detail = anOrder({
        status: OrderStatus.pending,
        actions: anAction({ cancel: true, pay: false })
    });
    const { wrapper } = mountFromListCache(detail);
    return nextTick()
        .then(() => nextTick())
        .then(() => wrapper);
};

describe('a partial refund', () => {
    it('refunds everything when the amount is left empty', () =>
        mountRefundable()
            .then((wrapper) => wrapper.get('[data-test=button-refund-only]').trigger('click'))
            .then(() => nextTick())
            .then(() => {
                expect(refund).toHaveBeenCalledWith(undefined, undefined);
            }));

    it('refunds the typed amount', () =>
        mountRefundable().then((wrapper) =>
            wrapper
                .get('[data-test=refund-amount] input')
                .setValue('12.5')
                .then(() => wrapper.get('[data-test=button-refund-only]').trigger('click'))
                .then(() => nextTick())
                .then(() => {
                    expect(refund).toHaveBeenCalledWith('12.5', undefined);
                })
        ));

    it('says the money already went back outside the app when the switch is on', () =>
        mountRefundable().then((wrapper) =>
            wrapper
                .get('[data-test=refund-amount] input')
                .setValue('12.5')
                .then(() => wrapper.get('[data-test=paid-outside-switch] input').setValue(true))
                .then(() =>
                    wrapper.get('[data-test=paid-outside-reference] input').setValue('R-17')
                )
                .then(() => wrapper.get('[data-test=button-refund-only]').trigger('click'))
                .then(() => nextTick())
                .then(() => {
                    expect(refund).toHaveBeenCalledWith('12.5', {
                        method: 'cash',
                        reference: 'R-17'
                    });
                })
        ));

    it('does not say it with the switch off, and no method select is shown', () =>
        mountRefundable().then((wrapper) => {
            expect(wrapper.find('[data-test=paid-outside-method]').exists()).toBe(false);
            expect(wrapper.find('[data-test=paid-outside-switch]').exists()).toBe(true);
        }));

    it('refuses an amount that is not a positive number', () =>
        mountRefundable().then((wrapper) =>
            wrapper
                .get('[data-test=refund-amount] input')
                .setValue('-3')
                .then(() => nextTick())
                .then(() => {
                    expect(
                        wrapper.get('[data-test=button-refund-only]').attributes('disabled')
                    ).not.toBe(undefined);
                })
        ));
});

describe('marking a hand-paid refund as returned', () => {
    /** An owed refund of 40 euro, as the payment names it. */
    const owed: Refund = {
        id: 'r-owed',
        amount: '40.00',
        currency: 'EUR',
        status: 'pending',
        reason: 'goodwill',
        createdAt: '2026-03-05T10:00:00Z'
    };

    it('offers one button per record the server names, and none otherwise', () =>
        mountRefundable()
            .then((wrapper) => {
                expect(wrapper.find('[data-test=button-mark-returned-r-owed]').exists()).toBe(
                    false
                );
                mockSettleable.value = [owed];
                return nextTick().then(() => wrapper);
            })
            .then((wrapper) => {
                expect(wrapper.find('[data-test=button-mark-returned-r-owed]').exists()).toBe(true);
            }));

    it('settles that record once the operator confirms, with no amount field in play', () => {
        mockSettleable.value = [owed];
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);
        return mountRefundable()
            .then((wrapper) =>
                wrapper.get('[data-test=button-mark-returned-r-owed]').trigger('click')
            )
            .then(() => nextTick())
            .then(() => nextTick())
            .then(() => {
                expect(confirm.mock.calls[0][0].message).toContain('€40.00');
                expect(settle).toHaveBeenCalledWith('r-owed');
            });
    });

    it('settles nothing when the question is declined', () => {
        mockSettleable.value = [owed];
        vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(false);
        return mountRefundable()
            .then((wrapper) =>
                wrapper.get('[data-test=button-mark-returned-r-owed]').trigger('click')
            )
            .then(() => nextTick())
            .then(() => nextTick())
            .then(() => {
                expect(settle).not.toHaveBeenCalled();
            });
    });
});

describe('cancelling', () => {
    it('re-reads the payment once the order is canceled', () => {
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.pending,
            actions: anAction({ cancel: true, pay: false })
        });
        // Spied BEFORE mounting, same reasoning as the override test above.
        const cancelOrder = vi
            .spyOn(useOrdersStore(), 'cancelOrder')
            .mockResolvedValue({ ...detail, status: OrderStatus.canceled });
        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => wrapper.get('[data-test=button-cancel-only]').trigger('click'))
            .then(() => nextTick())
            .then(() => nextTick())
            .then(() => {
                expect(cancelOrder).toHaveBeenCalledWith('o1', false);
                /**
                 * Cancelling the order leaves a sibling `succeeded` payment's `actions.refund`
                 * stale unless the payment itself is re-read too.
                 */
                expect(refreshPayment).toHaveBeenCalledTimes(1);
            });
    });
});

describe('the correct-status door', () => {
    it('stays hidden with an empty actions.overrideStatus', () => {
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.shipped,
            /**
             * `overrideStatus` left at `anAction`'s empty default — no permission, or nothing left
             * overridable, read the same way here: the server already decided.
             */
            actions: anAction({ cancel: true, pay: false })
        });

        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(wrapper.find('[data-test=button-override]').exists()).toBe(false);
            });
    });

    it('submits the picked status and reason once actions.overrideStatus names a destination', () => {
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.shipped,
            actions: anAction({
                cancel: true,
                pay: false,
                overrideStatus: [OrderStatus.delivered]
            })
        });
        /**
         * Spied BEFORE mounting: the component destructures `overrideStatus` off the store at
         * setup time, so a spy attached after mount would replace the store's own method while
         * the component keeps holding the original, unspied reference.
         */
        const overrideStatus = vi
            .spyOn(useOrdersStore(), 'overrideStatus')
            .mockResolvedValue({ ...detail, status: OrderStatus.delivered });
        const { wrapper, fetchOrder } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(wrapper.find('[data-test=button-override]').exists()).toBe(true);
                /**
                 * The select/textarea are Vuetify components, not native inputs — emitting
                 * `update:modelValue` on the component instance is how a v-model bind is driven
                 * in a mounted test, the same as the status-select test above reads through the
                 * component's own props rather than simulating a click-driven menu.
                 *
                 * `getComponent` with a CSS selector types as `WrapperLike`, which omits `.vm` —
                 * the selector's own uniqueness (one match, a Vue SFC, not a DOM-only node) is
                 * what the object-selector overload would otherwise prove for us.
                 */
                (
                    wrapper.getComponent('[data-test="override-status-select"]') as VueWrapper
                ).vm.$emit('update:modelValue', OrderStatus.delivered);
                return nextTick();
            })
            .then(() => {
                (wrapper.getComponent('[data-test="override-reason"]') as VueWrapper).vm.$emit(
                    'update:modelValue',
                    'carrier scan never arrived'
                );
                return nextTick();
            })
            .then(() => nextTick())
            .then(() => wrapper.get('[data-test=button-override]').trigger('click'))
            .then(() => nextTick())
            .then(() => {
                expect(overrideStatus).toHaveBeenCalledWith(
                    'o1',
                    OrderStatus.delivered,
                    'carrier scan never arrived'
                );
                /**
                 * `overrideStatus` writes through the store's own `updateTarget`, so a per-view
                 * forced re-fetch would just repeat what the store already guarantees.
                 */
                expect(fetchOrder).not.toHaveBeenCalled();
            });
    });
});

describe('the edit form', () => {
    it('sends no fields when the form is submitted unchanged', () => {
        signInAsAdmin();
        const detail = anOrder();
        const updateOrder = vi
            .spyOn(useOrdersStore(), 'updateOrder')
            .mockResolvedValue({ ...detail });
        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => wrapper.get('form').trigger('submit'))
            .then(() => nextTick())
            .then(() => {
                expect(updateOrder).toHaveBeenCalledWith('o1', {});
            });
    });

    it('sends `email` once the field actually changes', () => {
        signInAsAdmin();
        const detail = anOrder();
        const updateOrder = vi
            .spyOn(useOrdersStore(), 'updateOrder')
            .mockResolvedValue({ ...detail, email: 'billing@example.com' });
        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                (wrapper.getComponent('[data-test="order-edit-email"]') as VueWrapper).vm.$emit(
                    'update:modelValue',
                    'billing@example.com'
                );
                return nextTick();
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(() => nextTick())
            .then(() => {
                expect(updateOrder).toHaveBeenCalledWith('o1', { email: 'billing@example.com' });
            });
    });
});

/**
 * The reject envelope `onResponseReject` builds for the API's 412.
 */
const PRECONDITION_FAILED = aProblem(412, [
    { code: 'PRECONDITION_FAILED', message: 'Precondition failed' }
]);

/**
 * Mounts the page on the held order and types a new email, ready to submit.
 *
 * @param detail - The order the store holds.
 */
const mountWithEditedEmail = (detail: Order) => {
    const mounted = mountFromListCache(detail);
    return nextTick()
        .then(() => nextTick())
        .then(() => {
            (mounted.wrapper.getComponent('[data-test="order-edit-email"]') as VueWrapper).vm.$emit(
                'update:modelValue',
                'billing@example.com'
            );
            return nextTick();
        })
        .then(() => mounted);
};

/**
 * Mounts the page, types a new email and submits into a refused save.
 *
 * @param detail - The order the store holds.
 */
const submitRefused = (detail: Order) => {
    vi.spyOn(useOrdersStore(), 'updateOrder').mockRejectedValue(PRECONDITION_FAILED);
    return mountWithEditedEmail(detail).then((mounted) =>
        mounted.wrapper
            .get('form')
            .trigger('submit')
            .then(flushPromises)
            .then(() => mounted)
    );
};

describe('a save answered 412', () => {
    it('warns that the order changed, and offers to reload', () => {
        signInAsAdmin();

        return submitRefused(anOrder()).then(({ wrapper }) => {
            const alert = wrapper.get('[data-test=order-edit-form-error]');
            expect(alert.text()).toContain(i18n.global.t('generic.error-stale-record'));
            expect(alert.classes().join(' ')).toContain('warning');
            expect(wrapper.find('[data-test=order-edit-reload-latest]').exists()).toBe(true);
        });
    });

    it('re-reads the order past the cache on "reload latest", and clears the warning', () => {
        signInAsAdmin();

        return submitRefused(anOrder()).then(({ wrapper, fetchOrder }) => {
            fetchOrder.mockClear();
            return wrapper
                .get('[data-test=order-edit-reload-latest]')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(fetchOrder).toHaveBeenCalledWith('o1', { forced: true });
                    expect(wrapper.find('[data-test=order-edit-reload-latest]').exists()).toBe(
                        false
                    );
                });
        });
    });

    it('does the same when the 412 follows an action on the order', () => {
        signInAsAdmin();
        const detail = anOrder({ actions: anAction({ cancel: true }) });
        const cancelOrder = vi
            .spyOn(useOrdersStore(), 'cancelOrder')
            .mockResolvedValue({ ...detail, status: OrderStatus.canceled });
        const updateOrder = vi
            .spyOn(useOrdersStore(), 'updateOrder')
            .mockRejectedValue(PRECONDITION_FAILED);

        return mountWithEditedEmail(detail).then(({ wrapper }) =>
            wrapper
                .get('[data-test=button-cancel-only]')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    // The cancel went through and nothing was refused yet.
                    expect(cancelOrder).toHaveBeenCalledTimes(1);
                    expect(updateOrder).not.toHaveBeenCalled();
                    expect(wrapper.find('[data-test=order-edit-reload-latest]').exists()).toBe(
                        false
                    );
                    return wrapper.get('form').trigger('submit');
                })
                .then(flushPromises)
                .then(() => {
                    expect(updateOrder).toHaveBeenCalledTimes(1);
                    expect(wrapper.find('[data-test=order-edit-reload-latest]').exists()).toBe(
                        true
                    );
                })
        );
    });
});

describe('correcting the billing address', () => {
    it('offers the form on the server’s own actions.correctBilling, and hides it otherwise', () => {
        signInAsAdmin();
        const offered = mountFromListCache(
            anOrder({ actions: anAction({ correctBilling: true }) })
        ).wrapper;

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(offered.find('[data-test=billing-address-form]').exists()).toBe(true);
                const hidden = mountFromListCache(anOrder({ actions: anAction() })).wrapper;
                return nextTick().then(() => {
                    expect(hidden.find('[data-test=billing-address-form]').exists()).toBe(false);
                });
            });
    });

    it('re-reads the order once the billing address was corrected, since the invoice is reissued', () => {
        signInAsAdmin();
        const detail = anOrder({ actions: anAction({ correctBilling: true }) });
        const { wrapper, fetchOrder } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => emitOn(wrapper.findComponent({ name: 'BillingAddressForm' }), 'corrected'))
            .then(() => nextTick())
            .then(() => {
                expect(fetchOrder).toHaveBeenLastCalledWith(detail.id, { forced: true });
            });
    });
});

describe('recording a payment by hand', () => {
    it('offers the form while the order can still reach paid', () => {
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.pending,
            actions: anAction({
                cancel: true,
                recordPayment: true
            })
        });

        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(wrapper.find('[data-test=record-offline-payment-form]').exists()).toBe(true);
            });
    });

    it('withholds the form from a viewer who may not record payments, even while the order can reach paid', () => {
        // The manager edits orders and holds no `create:Payment`: the form would only 403.
        signInAsAdmin([]);
        const detail = anOrder({
            status: OrderStatus.pending,
            actions: anAction({
                cancel: true,
                recordPayment: true
            })
        });

        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(wrapper.find('[data-test=record-offline-payment-form]').exists()).toBe(
                    false
                );
            });
    });

    it('offers the form on a canceled order when its payment says a late transfer may be recorded', () => {
        signInAsAdmin();
        mockCanRecordLateTransfer.value = true;
        const detail = anOrder({
            status: OrderStatus.canceled,
            actions: anAction({ cancel: false, recordPayment: false })
        });

        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(wrapper.find('[data-test=record-offline-payment-form]').exists()).toBe(true);
            });
    });

    it('withholds the late-transfer form from a viewer without create:Payment', () => {
        signInAsAdmin([]);
        mockCanRecordLateTransfer.value = true;
        const detail = anOrder({
            status: OrderStatus.canceled,
            actions: anAction({ cancel: false, recordPayment: false })
        });

        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(wrapper.find('[data-test=record-offline-payment-form]').exists()).toBe(
                    false
                );
            });
    });

    // The card step is the buyer's: `pay` alone, without `recordPayment`, is not the operator's door.
    it('withholds the form from an operator the server did not offer it, whatever the buyer is offered', () => {
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.pending,
            actions: anAction({ cancel: false, pay: true, recordPayment: false })
        });

        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(wrapper.find('[data-test=record-offline-payment-form]').exists()).toBe(
                    false
                );
            });
    });

    it('withdraws the form once the order can no longer reach paid', () => {
        // A paid, shipped or canceled order has nothing left to record.
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.paid,
            actions: anAction({ cancel: true, pay: false })
        });

        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(wrapper.find('[data-test=record-offline-payment-form]').exists()).toBe(
                    false
                );
            });
    });

    it('shows the order’s dispute banner above the money actions, for the order it is on', () => {
        signInAsAdmin();
        const detail = anOrder({ status: OrderStatus.paid, actions: anAction({ cancel: true }) });

        const { wrapper } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() => {
                expect(
                    wrapper.findComponent({ name: 'OrderDisputes' }).attributes('order-id')
                ).toBe(detail.id);
            });
    });

    it('force-refreshes the order once a payment is recorded', () => {
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.pending,
            actions: anAction({
                cancel: true,
                recordPayment: true
            })
        });
        const { wrapper, fetchOrder } = mountFromListCache(detail);

        return nextTick()
            .then(() => nextTick())
            .then(() =>
                emitOn(wrapper.findComponent({ name: 'RecordOfflinePaymentForm' }), 'recorded')
            )
            .then(() => nextTick())
            .then(() => {
                // The explicit refresh once the payment is recorded.
                expect(fetchOrder).toHaveBeenLastCalledWith(detail.id, { forced: true });
            });
    });

    it('reports the refresh error, without touching the form', () => {
        signInAsAdmin();
        const detail = anOrder({
            status: OrderStatus.pending,
            actions: anAction({
                cancel: true,
                recordPayment: true
            })
        });
        const orders = useOrdersStore();
        vi.spyOn(orders, 'watchOrder').mockImplementation(() => noopWatchHandle());
        orders.addOrder(detail);
        orders.selectedOrderId = detail.id;
        vi.spyOn(orders, 'fetchOrder').mockRejectedValue(new Error('network down'));

        const wrapper = mount(OrderEdit, {
            props: { id: detail.id },
            global: {
                plugins: [router, vuetify, i18n]
            }
        });

        return nextTick()
            .then(() => nextTick())
            .then(() =>
                emitOn(wrapper.findComponent({ name: 'RecordOfflinePaymentForm' }), 'recorded')
            )
            .then(() => nextTick())
            .then(() => nextTick())
            .then(() => {
                expect(
                    wrapper.find('[data-test=order-edit-offline-payment-error]').text()
                ).not.toBe('');
            });
    });
});

describe('a list-seeded row has no detail yet', () => {
    it('renders without an error, then fills the email once the full order lands', () => {
        signInAsAdmin();
        const whole = anOrder({ email: 'full@example.com', items: [] });
        const orders = useOrdersStore();
        vi.spyOn(orders, 'watchOrder').mockImplementation(() => noopWatchHandle());
        // the cache holds a list item: no email, no items
        orders.addOrder(anOrderListItem({ id: whole.id }));
        orders.selectedOrderId = whole.id;
        const wrapper = mount(OrderEdit, {
            props: { id: whole.id },
            global: { plugins: [router, vuetify, i18n] }
        });

        const email = () =>
            wrapper.get<HTMLInputElement>('[data-test=order-edit-email] input').element.value;
        expect(email()).toBe('');
        // the detail read `watchOrder` makes in the real app lands in the cache
        orders.addOrder(whole);
        return flushPromises().then(() => {
            expect(email()).toBe('full@example.com');
        });
    });
});
