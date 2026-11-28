/**
 * @module
 * `useOrderRefund` — the operator's refund control, and the one thing `payments` publishes beside
 * the panel.
 *
 * What is pinned here is that the composable DECIDES NOTHING. `canRefund` is the server's
 * `actions.refund` read back, so a rule change on the API moves this control without the client
 * being edited — and a refund that has already happened greys the button out because the refreshed
 * record says so, not because a status was compared here.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { loadLocale } from '@/i18n';
import { ref } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { orvalMutator } from '@/infrastructure/http';
import { useOrderRefund } from '../composables/use-order-refund';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/**
 * Builds a payment whose refund action is allowed or not, and that names `owed` records to settle.
 *
 * @param refund - the payment's `actions.refund`
 * @param owed - the refund ids named by `actions.settleRefundByHand`
 * @param recordLateTransfer - the payment's `actions.recordLateTransfer`
 */
const payment = (refund: boolean, owed: string[] = [], recordLateTransfer = false) => ({
    id: 'p1',
    orderId: 'o1',
    userId: 'u1',
    amount: '50.00',
    currency: 'EUR',
    status: 'succeeded',
    displayStatus: refund ? 'succeeded' : 'refunded',
    provider: 'fake',
    method: 'card',
    amountRefunded: refund ? '0.00' : '50.00',
    refunds: owed.map((id) => ({
        id,
        amount: '12.00',
        currency: 'EUR',
        status: 'pending',
        reason: 'goodwill',
        createdAt: '2026-03-05T10:00:00Z'
    })),
    actions: { pay: false, sync: false, refund, settleRefundByHand: owed, recordLateTransfer }
});

/** Canned response per `METHOD /url` key, set by each test before it acts. */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        /**
         * A missing stub answers 404 in the envelope shape `onResponseReject` builds — the store
         * reads `status` off it to tell "no payment yet" from a real failure.
         */
        if (!(key in responses))
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
            return Promise.reject(
                aProblem(404, [{ code: 'NOT_FOUND', message: `no stub for ${key}` }])
            );
        return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
    })
}));

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    responses = {
        'GET /orders/o1/payments': { items: [payment(true)] },
        'POST /payments/p1/refunds': {
            id: 'r1',
            amount: '10.00',
            currency: 'EUR',
            status: 'succeeded',
            reason: 'goodwill',
            createdAt: '2026-10-24T10:00:00.000Z'
        },
        'GET /payments/p1': payment(false)
    };
});

/** The request bodies sent to the refund door so far, oldest first. */
const sentBodies = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter(([config]) => config.url === '/payments/p1/refunds')
        // `data` is orval's request body, which the mutator's config type leaves open.
        .map(([config]) => (config as { data: unknown }).data);

/**
 * Lets the immediate watcher's fetch settle before the assertion reads its result.
 */
const settled = () => Promise.resolve().then(() => undefined);

describe('useOrderRefund', () => {
    it('toasts a payment read that failed, and keeps the refund control closed', () => {
        const toast = vi.spyOn(useNotificationsStore(), 'addMessage');
        vi.mocked(orvalMutator).mockRejectedValueOnce(
            aProblem(500, [{ code: 'INTERNAL', message: 'payments are down' }])
        );
        const { canRefund } = useOrderRefund(ref('o1'));

        return flushPromises().then(() => {
            expect(toast).toHaveBeenCalledTimes(1);
            expect(toast.mock.calls[0]?.[0]).toContain('payments are down');
            expect(canRefund.value).toBe(false);
        });
    });

    it('offers the refund the server says is open', () => {
        const { canRefund } = useOrderRefund(ref('o1'));

        return settled().then(() => {
            expect(canRefund.value).toBe(true);
        });
    });

    it('offers a late transfer when the payment says so', () => {
        responses['GET /orders/o1/payments'] = { items: [payment(false, [], true)] };
        const { canRecordLateTransfer } = useOrderRefund(ref('o1'));

        return settled().then(() => {
            expect(canRecordLateTransfer.value).toBe(true);
        });
    });

    it('does not offer a late transfer when the payment does not say so', () => {
        const { canRecordLateTransfer } = useOrderRefund(ref('o1'));

        return settled().then(() => {
            expect(canRecordLateTransfer.value).toBe(false);
        });
    });

    it('withdraws the control once the money is back', () => {
        /**
         * The greying-out, and the reason it is trustworthy: the refreshed record carries
         * `refund: false`, so the button closes on the server's answer rather than on a guess.
         */
        const { canRefund, refund } = useOrderRefund(ref('o1'));

        return settled()
            .then(() => {
                return refund();
            })
            .then(() => {
                expect(canRefund.value).toBe(false);
            });
    });

    it('sends the paid-outside statement with the amount, and with no amount for what is left', () => {
        const { refund } = useOrderRefund(ref('o1'));
        return settled()
            .then(() => refund('12.5', { method: 'cash', reference: 'receipt 17' }))
            .then(() => refund(undefined, { method: 'bank_transfer' }))
            .then(() => {
                expect(sentBodies()).toEqual([
                    { amount: '12.50', paidOutside: { method: 'cash', reference: 'receipt 17' } },
                    { paidOutside: { method: 'bank_transfer' } }
                ]);
            });
    });

    it('sends no paidOutside key for an ordinary refund', () => {
        const { refund } = useOrderRefund(ref('o1'));

        return settled()
            .then(() => refund('10.00'))
            .then(() => {
                const call = vi
                    .mocked(orvalMutator)
                    .mock.calls.findLast(([config]) => config.url === '/payments/p1/refunds');
                expect((call?.[0] as { data: object }).data).not.toHaveProperty('paidOutside');
            });
    });

    it.each([
        ['12.5', '12.50'],
        ['7', '7.00'],
        ['12.50', '12.50']
    ])('sends the typed %s at the payment places, as %s', (typed, sent) => {
        const { refund } = useOrderRefund(ref('o1'));

        return settled()
            .then(() => refund(typed))
            .then(() => {
                const call = vi
                    .mocked(orvalMutator)
                    .mock.calls.findLast(([config]) => config.url === '/payments/p1/refunds');
                expect((call?.[0] as { data: unknown }).data).toEqual({ amount: sent });
            });
    });

    it('answers a refusal as a warning that names the next step, not as an error', () => {
        responses['POST /payments/p1/refunds'] = {
            id: 'r9',
            amount: '10.00',
            currency: 'EUR',
            status: 'failed',
            failureReason: 'lost_or_stolen_card',
            reason: 'goodwill',
            createdAt: '2026-10-24T10:00:00.000Z'
        };
        responses['GET /payments/p1'] = payment(true, ['r9']);
        const { refund } = useOrderRefund(ref('o1'));

        return loadLocale('en')
            .then(() => settled())
            .then(() => refund())
            .then((notice) => {
                expect(notice?.type).toBe('warning');
                expect(notice?.text).toContain('press Mark returned');
            });
    });

    it('lists the hand-paid refunds the server names, and drops one once it is settled', () => {
        responses['GET /orders/o1/payments'] = { items: [payment(false, ['r1'])] };
        // The settle answers the refund it settled; the payment is a read of its own.
        responses['POST /payments/p1/refunds/r1/settle'] = {
            id: 'r1',
            amount: '12.00',
            currency: 'EUR',
            status: 'succeeded',
            reason: 'goodwill',
            settledByHand: true,
            createdAt: '2026-03-05T10:00:00Z'
        };
        responses['GET /payments/p1'] = payment(false);
        const { settleable, settle } = useOrderRefund(ref('o1'));

        return settled()
            .then(() => {
                expect(settleable.value.map((record) => record.id)).toEqual(['r1']);
                return settle('r1');
            })
            .then(() => {
                expect(settleable.value).toEqual([]);
            });
    });

    it('offers nothing at all when the order has no payment', () => {
        // An empty list is the answer — no intent was ever created — and it must not enable a control.
        responses = { 'GET /orders/o1/payments': { items: [] } };
        const { canRefund } = useOrderRefund(ref('o1'));

        return settled().then(() => {
            expect(canRefund.value).toBe(false);
        });
    });

    it('does nothing without an order id rather than calling a broken url', () => {
        const { refund } = useOrderRefund(ref(undefined));

        return refund().then((result) => {
            expect(result).toBeUndefined();
        });
    });
});
