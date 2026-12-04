/**
 * @module
 * The returns store against a mocked transport (`orvalMutator`): what each call sends, which
 * return opening one reports, and that a move REPLACES the cached record with the server's
 * answer. The bodies are proven against the contract's own request schemas, so a drift in what the
 * store sends fails here rather than as a 422 in production.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import * as schemas from '@api/schemas';
import { orvalMutator } from '@/infrastructure/http';
import { useReturnsStore } from '../store.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aReturn, aReturnListItem } from './return-fixtures.ts';
import { keyedWriteCases } from '../../../../tests/support/unit/keyed-write-cases.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

wireModulesIntoCore();

/**
 * Canned response bodies keyed by `METHOD url`, read by the `orvalMutator` mock.
 */
let responses: Record<string, unknown>;

/**
 * Every request the store made, so the body and headers can be asserted, not just the URL.
 */
let sent: {
    url: string;
    method: string;
    data?: unknown;
    params?: unknown;
    headers?: Record<string, string>;
}[];

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn(
        (
            config: { url: string; method: string; data?: unknown; params?: unknown },
            options?: { headers?: Record<string, string> }
        ) => {
            sent.push({ ...config, headers: options?.headers });
            const key = `${config.method?.toUpperCase()} ${config.url}`;
            return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
        }
    )
}));

/**
 * The `Idempotency-Key` of every request the transport saw, a rejected one included.
 */
const keysSeen = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.map(
            ([, options]) =>
                (options as { headers?: Record<string, string> } | undefined)?.headers?.[
                    'Idempotency-Key'
                ]
        )
        .filter((key) => key !== undefined);

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sent = [];
    responses = {};
});

describe('openReturn', () => {
    it('reports the return and caches it', () => {
        responses['POST /returns'] = aReturn();
        const store = useReturnsStore();

        return store.openReturn({ orderId: 'o1', reason: 'withdrawal' }).then((created) => {
            expect(created?.id).toBe('r1');
            expect(store.returns.r1?.reason).toBe('withdrawal');
            expect(contractRequest(schemas.CreateReturnBody, sent[0].data)).toEqual({
                orderId: 'o1',
                reason: 'withdrawal'
            });
        });
    });

    it('reports a withdrawal before dispatch as the return it is: closed at birth, no lines', () => {
        responses['POST /returns'] = aReturn({
            status: 'closed',
            lines: [],
            refundAmount: '40.00'
        });
        const store = useReturnsStore();

        return store.openReturn({ orderId: 'o1', reason: 'withdrawal' }).then((created) => {
            expect(created).toMatchObject({ orderId: 'o1', status: 'closed', lines: [] });
            expect(store.returns.r1?.status).toBe('closed');
        });
    });

    it('sends an Idempotency-Key so a retry cannot open two', () => {
        responses['POST /returns'] = aReturn();

        return useReturnsStore()
            .openReturn({ orderId: 'o1', reason: 'withdrawal' })
            .then(() => {
                expect(sent[0].headers?.['Idempotency-Key']).toEqual(expect.any(String));
            });
    });

    describe('its key', () => {
        beforeEach(() => {
            responses['POST /returns'] = aReturn();
        });

        keyedWriteCases(() =>
            useReturnsStore().openReturn({ orderId: 'o1', reason: 'withdrawal' })
        );

        it('is never the key kept for another order', () => {
            vi.mocked(orvalMutator).mockRejectedValueOnce({ status: 0 });
            const store = useReturnsStore();

            return store
                .openReturn({ orderId: 'o1', reason: 'withdrawal' })
                .catch(() => undefined)
                .then(() => store.openReturn({ orderId: 'o2', reason: 'withdrawal' }))
                .then(() => {
                    const [first, second] = keysSeen();
                    expect(second).toEqual(expect.any(String));
                    expect(second).not.toBe(first);
                });
        });
    });
});

describe('when the read wrapper hands back no response', () => {
    it('openReturn reports nothing and caches nothing', () => {
        vi.mocked(orvalMutator).mockResolvedValueOnce(undefined);
        const store = useReturnsStore();

        return store.openReturn({ orderId: 'o1', reason: 'withdrawal' }).then((created) => {
            expect(created).toBeUndefined();
            expect(store.returns).toEqual({});
        });
    });

    it('fetchOrderReturns answers an empty list and caches nothing', () => {
        vi.mocked(orvalMutator).mockResolvedValueOnce(undefined);
        const store = useReturnsStore();

        return store.fetchOrderReturns('o1').then((items) => {
            expect(items).toEqual([]);
            expect(store.returns).toEqual({});
        });
    });
});

describe('the staff moves', () => {
    it('approve replaces the cached record with the approved one', () => {
        responses['POST /returns/r1/approve'] = aReturn({ status: 'approved' });
        const store = useReturnsStore();

        return store.approve('r1').then(() => {
            expect(store.returns.r1?.status).toBe('approved');
        });
    });

    it('decline sends the code, and the message when there is one', () => {
        responses['POST /returns/r1/decline'] = aReturn({
            status: 'declined',
            declineReason: 'other'
        });

        return useReturnsStore()
            .decline('r1', 'other', 'Sold as a bundle')
            .then(() => {
                expect(contractRequest(schemas.DeclineReturnBody, sent[0].data)).toEqual({
                    reason: 'other',
                    message: 'Sold as a bundle'
                });
            });
    });

    it('decline sends only the code when there is no message', () => {
        responses['POST /returns/r1/decline'] = aReturn({ status: 'declined' });

        return useReturnsStore()
            .decline('r1', 'not_returnable')
            .then(() => {
                expect(contractRequest(schemas.DeclineReturnBody, sent[0].data)).toEqual({
                    reason: 'not_returnable'
                });
            });
    });

    it('receive sends the handling deduction, and an Idempotency-Key', () => {
        responses['POST /returns/r1/receive'] = aReturn({
            status: 'closed',
            refundAmount: '25.00'
        });
        const store = useReturnsStore();

        return store.receive('r1', { handlingDeduction: '5.00' }).then(() => {
            expect(store.returns.r1?.status).toBe('closed');
            expect(contractRequest(schemas.ReceiveReturnBody, sent[0].data)).toEqual({
                handlingDeduction: '5.00'
            });
            expect(sent[0].headers?.['Idempotency-Key']).toEqual(expect.any(String));
        });
    });

    describe('receive, its key', () => {
        beforeEach(() => {
            responses['POST /returns/r1/receive'] = aReturn({ status: 'closed' });
            responses['POST /returns/r2/receive'] = aReturn({ id: 'r2', status: 'closed' });
        });

        keyedWriteCases(() => useReturnsStore().receive('r1'));

        it('is never the key kept for another return', () => {
            vi.mocked(orvalMutator).mockRejectedValueOnce({ status: 0 });
            const store = useReturnsStore();

            return store
                .receive('r1')
                .catch(() => undefined)
                .then(() => store.receive('r2'))
                .then(() => {
                    const [first, second] = keysSeen();
                    expect(second).toEqual(expect.any(String));
                    expect(second).not.toBe(first);
                });
        });
    });
});

describe('recordProof', () => {
    it('posts the carrier document and mirrors the return with its proof', () => {
        responses['POST /returns/r1/proof-of-sending'] = aReturn({
            proofOfSendingAt: '2026-03-02T00:00:00.000Z',
            proofCarrier: 'Poste Italiane',
            proofReference: 'RR1IT'
        });
        const store = useReturnsStore();

        return store
            .recordProof('r1', {
                sentAt: '2026-03-02T00:00:00.000Z',
                carrier: 'Poste Italiane',
                reference: 'RR1IT'
            })
            .then(() => {
                expect(sent[0].url).toBe('/returns/r1/proof-of-sending');
                expect(contractRequest(schemas.RecordProofOfSendingBody, sent[0].data)).toEqual({
                    sentAt: '2026-03-02T00:00:00.000Z',
                    carrier: 'Poste Italiane',
                    reference: 'RR1IT'
                });
                expect(store.returns.r1).toMatchObject({ proofCarrier: 'Poste Italiane' });
            });
    });
});

describe('close', () => {
    it('posts the note and mirrors the closed return', () => {
        responses['POST /returns/r1/close'] = aReturn({ status: 'closed' });
        const store = useReturnsStore();

        return store.close('r1', 'paid back in cash').then(() => {
            expect(sent[0].url).toBe('/returns/r1/close');
            expect(contractRequest(schemas.CloseReturnBody, sent[0].data)).toEqual({
                note: 'paid back in cash'
            });
            expect(store.returns.r1?.status).toBe('closed');
        });
    });

    it('sends no body at all when there is no note', () => {
        responses['POST /returns/r1/close'] = aReturn({ status: 'closed' });

        return useReturnsStore()
            .close('r1')
            .then(() => {
                expect(sent[0].data).toBeUndefined();
            });
    });
});

describe('cancel', () => {
    it('posts the note and mirrors the canceled return', () => {
        responses['POST /returns/r1/cancel'] = aReturn({ status: 'canceled' });
        const store = useReturnsStore();

        return store.cancel('r1', 'never sent').then(() => {
            expect(sent[0].url).toBe('/returns/r1/cancel');
            expect(contractRequest(schemas.CancelReturnBody, sent[0].data)).toEqual({
                note: 'never sent'
            });
            expect(store.returns.r1?.status).toBe('canceled');
        });
    });

    it('sends no body at all when there is no note', () => {
        responses['POST /returns/r1/cancel'] = aReturn({ status: 'canceled' });

        return useReturnsStore()
            .cancel('r1')
            .then(() => {
                expect(sent[0].data).toBeUndefined();
            });
    });
});

describe('fetchOrderReturns', () => {
    it('asks for one order’s returns and caches none: a list item would stand in for the return', () => {
        responses['GET /returns'] = {
            items: [aReturnListItem()],
            meta: { page: 1, pageSize: 50, totalItems: 1, totalPages: 1 }
        };
        const store = useReturnsStore();

        return store.fetchOrderReturns('o1').then((items) => {
            expect(items).toHaveLength(1);
            expect(sent[0]).toMatchObject({ params: { orderId: 'o1' } });
            expect(store.returns.r1).toBeUndefined();
        });
    });
});

describe('fetchReturnOptions', () => {
    it('asks for one order and answers the server’s own counts', () => {
        const options = {
            orderId: 'o1',
            currency: 'EUR',
            reasons: ['withdrawal', 'defective'],
            returnable: [{ productId: 'p1', title: 'Shirt', quantity: 1, withdrawable: true }],
            cancelable: []
        };
        responses['GET /returns/options'] = options;

        return useReturnsStore()
            .fetchReturnOptions('o1')
            .then((answer) => {
                expect(answer).toEqual(options);
                expect(sent[0]).toMatchObject({ params: { orderId: 'o1' } });
            });
    });

    it('answers nothing when the read wrapper hands back no response', () => {
        vi.mocked(orvalMutator).mockResolvedValueOnce(undefined);

        return useReturnsStore()
            .fetchReturnOptions('o1')
            .then((answer) => {
                expect(answer).toBeUndefined();
            });
    });
});
