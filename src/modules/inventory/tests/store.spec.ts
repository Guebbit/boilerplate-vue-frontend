/**
 * @module
 * The inventory store — transport-mocked like the wishlist's spec.
 *
 * Worth pinning: both reads are whole-list replacement (the page renders what the API answered),
 * and both writes reload what they changed BEFORE answering, so a caller never sees a counter the
 * views have not caught up with. The order of those reloads is asserted rather than assumed — the
 * ledger explains the board, and a board that arrived first reads as a number nobody wrote.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { useInventoryStore } from '../store.ts';
import { orvalMutator } from '@/infrastructure/http';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

import * as schemas from '@api/schemas';

wireModulesIntoCore();

/**
 * A stock movement row, as the ledger renders it.
 */
const MOVEMENT = {
    id: 'movement-1',
    productId: 'p1',
    reason: 'reserve',
    onHandDelta: 0,
    reservedDelta: 2
};

/**
 * A stock level row, as the board renders it.
 */
const LEVEL = {
    productId: 'p1',
    title: 'Product one',
    onHand: 24,
    reserved: 2,
    available: 22,
    backorderLimit: 0,
    backordered: 0
};

/**
 * The mocked transport's canned response, keyed by `METHOD /path`; reset in `beforeEach`.
 */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
    })
}));

/**
 * The URLs requested so far, in call order — used to assert a write's reload sequence.
 */
const requestedUrls = () =>
    vi.mocked(orvalMutator).mock.calls.map((call) => (call[0] as { url: string }).url);

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    responses = {
        /**
         * `totalPages` is required by the real contract alongside `totalItems` — absent from
         * this fixture before wiring in `parseOrvalFixture` ever proved it against the schema.
         */
        'GET /inventory/movements': {
            items: [MOVEMENT],
            meta: { totalItems: 1, totalPages: 1 }
        },
        'GET /inventory/levels': {
            items: [LEVEL],
            meta: { totalItems: 1, totalPages: 1 }
        },
        'GET /inventory/preorders': {
            items: [
                {
                    productId: 'p1',
                    title: 'Product one',
                    backorderLimit: 10,
                    backordered: 4,
                    held: 1,
                    paid: 3,
                    left: 6,
                    ordered: 7
                }
            ],
            meta: { totalItems: 1, totalPages: 1 }
        },
        'PATCH /inventory/levels/p1': { ...LEVEL, backorderLimit: 10 },
        'POST /inventory/levels/p1/receive': LEVEL,
        'POST /inventory/levels/p1/adjust': LEVEL
    };
});

describe('fetchMovements', () => {
    it('replaces the ledger with what the API answered', () => {
        const store = useInventoryStore();
        return store.fetchMovements().then(() => {
            expect(store.movements.map(({ id }) => id)).toEqual(['movement-1']);
        });
    });

    it('narrows to one product by passing the id through as a query param', () => {
        const store = useInventoryStore();
        return store.fetchMovements({ productId: 'p1' }).then(() => {
            const call = vi.mocked(orvalMutator).mock.calls[0][0] as {
                params?: { productId?: string };
            };
            expect(call.params).toEqual({ productId: 'p1' });
        });
    });

    it('keeps the audit honest: totalItems from meta, not the row count', () => {
        responses['GET /inventory/movements'] = {
            items: [MOVEMENT],
            meta: { page: 1, pageSize: 10, totalItems: 41, totalPages: 5 }
        };
        const store = useInventoryStore();
        return store.fetchMovements({ page: 1, pageSize: 10 }).then(() => {
            expect(store.movementsTotal).toBe(41);
        });
    });

    it('repeats the last query when called with none — the reload-after-write path', () => {
        const store = useInventoryStore();
        return store
            .fetchMovements({ reason: 'adjust' })
            .then(() => store.fetchMovements())
            .then(() => {
                const calls = vi
                    .mocked(orvalMutator)
                    .mock.calls.map((call) => (call[0] as { params?: unknown }).params);
                expect(calls).toEqual([{ reason: 'adjust' }, { reason: 'adjust' }]);
            });
    });
});

describe('fetchLevels', () => {
    it('replaces the board with what the API answered', () => {
        const store = useInventoryStore();
        return store.fetchLevels().then(() => {
            expect(store.levels).toEqual([LEVEL]);
        });
    });
});

/**
 * One page of preorder allowances, claiming a second page exists.
 *
 * @param productId - The product on the page.
 * @param pageNumber - Which page it is.
 */
const allowancePage = (productId: string, pageNumber: number) => ({
    items: [
        {
            productId,
            title: productId,
            backorderLimit: 1,
            backordered: 0,
            held: 0,
            paid: 0,
            left: 1,
            ordered: 0
        }
    ],
    meta: { page: pageNumber, pageSize: 100, totalItems: 2, totalPages: 2 }
});

describe('fetchPreorderLevels', () => {
    it('replaces the allowances with what the API answered', () => {
        const store = useInventoryStore();
        return store.fetchPreorderLevels().then(() => {
            expect(store.preorderLevels.map(({ productId }) => productId)).toEqual(['p1']);
        });
    });

    it('reads page after page until the last, and keeps them in order', () => {
        /**
         * Two answers in a row: page 1 says there is a page 2. `Once`, so the file's own transport
         * mock is back in place for every test after this one.
         */
        vi.mocked(orvalMutator)
            .mockImplementationOnce((config) =>
                Promise.resolve(parseOrvalFixture('GET', config.url ?? '', allowancePage('p1', 1)))
            )
            .mockImplementationOnce((config) =>
                Promise.resolve(parseOrvalFixture('GET', config.url ?? '', allowancePage('p2', 2)))
            );
        const store = useInventoryStore();
        return store.fetchPreorderLevels().then(() => {
            expect(store.preorderLevels.map(({ productId }) => productId)).toEqual(['p1', 'p2']);
            expect(
                vi
                    .mocked(orvalMutator)
                    .mock.calls.map(([config]) => (config as { params?: unknown }).params)
            ).toEqual([
                { page: 1, pageSize: 100 },
                { page: 2, pageSize: 100 }
            ]);
        });
    });
});

describe('setLimit', () => {
    it('patches the absolute limit, then reloads the board, and answers the level', () => {
        const store = useInventoryStore();
        return store.setLimit('p1', 10).then((level) => {
            expect(level).toMatchObject({ productId: 'p1', backorderLimit: 10 });
            expect(requestedUrls()).toEqual(['/inventory/levels/p1', '/inventory/levels']);
            const call = vi.mocked(orvalMutator).mock.calls[0][0] as { data?: unknown };
            expect(contractRequest(schemas.UpdateInventoryLevelBody, call.data)).toEqual({
                backorderLimit: 10
            });
        });
    });
});

describe('receive', () => {
    it('answers the counters the API reported and reloads both views it changed', () => {
        const store = useInventoryStore();
        return store.receive('p1', 20).then((level) => {
            expect(level).toEqual(LEVEL);
            // The reload is the point, and so is its order: the ledger explains the board.
            expect(requestedUrls()).toEqual([
                '/inventory/levels/p1/receive',
                '/inventory/movements',
                '/inventory/levels'
            ]);
        });
    });

    it('sends the quantity as a receipt body, the product riding in the path', () => {
        const store = useInventoryStore();
        return store.receive('p1', 20).then(() => {
            const call = vi.mocked(orvalMutator).mock.calls[0][0] as { data?: unknown };
            expect(contractRequest(schemas.ReceiveStockBody, call.data)).toEqual({
                quantity: 20
            });
        });
    });

    it("carries the operator's note onto the row when one was written", () => {
        const store = useInventoryStore();
        return store.receive('p1', 20, 'pallet 7, DHL').then(() => {
            const call = vi.mocked(orvalMutator).mock.calls[0][0] as { data?: unknown };
            expect(contractRequest(schemas.ReceiveStockBody, call.data)).toEqual({
                quantity: 20,
                note: 'pallet 7, DHL'
            });
        });
    });
});

/**
 * The `Idempotency-Key` header the first (write) call carried.
 */
const keyOfFirstCall = () =>
    (vi.mocked(orvalMutator).mock.calls[0][1] as { headers?: Record<string, string> } | undefined)
        ?.headers?.['Idempotency-Key'];

describe('the Idempotency-Key on a stock write', () => {
    it.each([
        ['a receipt', (store: ReturnType<typeof useInventoryStore>) => store.receive('p1', 20)],
        ['an adjustment', (store: ReturnType<typeof useInventoryStore>) => store.adjust('p1', -3)]
    ])('is sent with %s, and a fresh one follows a success', (_label, write) => {
        const store = useInventoryStore();
        return write(store)
            .then(() => {
                const first = keyOfFirstCall();
                expect(first).toEqual(expect.any(String));
                vi.mocked(orvalMutator).mockClear();
                return write(store).then(() => first);
            })
            .then((first) => {
                expect(keyOfFirstCall()).toEqual(expect.any(String));
                expect(keyOfFirstCall()).not.toBe(first);
            });
    });

    it('is reused when the first attempt failed retryably, so the API replays instead of double-counting', () => {
        responses['POST /inventory/levels/p1/receive'] = undefined;
        vi.mocked(orvalMutator).mockRejectedValueOnce(new Error('network down'));
        const store = useInventoryStore();
        return store
            .receive('p1', 20)
            .catch(() => undefined)
            .then(() => {
                const first = keyOfFirstCall();
                vi.mocked(orvalMutator).mockClear();
                responses['POST /inventory/levels/p1/receive'] = LEVEL;
                return store.receive('p1', 20).then(() => first);
            })
            .then((first) => {
                expect(keyOfFirstCall()).toBe(first);
            });
    });
});

/**
 * Rejects the next write with the API's error envelope, the shape a store's `catch` receives.
 *
 * @param status - The HTTP status answered.
 * @param code - The `errors[].code`.
 */
const rejectNextWrite = (status: number, code: string) => {
    vi.mocked(orvalMutator).mockRejectedValueOnce(aProblem(status, [{ code, message: code }]));
};

describe.each([
    ['a receipt', (store: ReturnType<typeof useInventoryStore>) => store.receive('p1', 20)],
    ['an adjustment', (store: ReturnType<typeof useInventoryStore>) => store.adjust('p1', -3)]
])('%s that failed', (_label, write) => {
    it.each([
        ['a server fault', 500, 'INTERNAL_SERVER_ERROR'],
        ['an unknown outcome', 409, 'IDEMPOTENCY_OUTCOME_UNKNOWN']
    ])(
        'after %s reloads the ledger and the board before the caller may press again',
        (_case, status, code) => {
            rejectNextWrite(status, code);
            const store = useInventoryStore();

            return expect(write(store))
                .rejects.toMatchObject({ status })
                .then(() => {
                    expect(requestedUrls().slice(-2)).toEqual([
                        '/inventory/movements',
                        '/inventory/levels'
                    ]);
                });
        }
    );

    it('after a refusal that says nothing about the write, reloads nothing', () => {
        rejectNextWrite(422, 'VALIDATION_ERROR');
        const store = useInventoryStore();

        return expect(write(store))
            .rejects.toMatchObject({ status: 422 })
            .then(() => {
                expect(requestedUrls()).toHaveLength(1);
            });
    });

    it('after an unknown outcome sends again only with a new key', () => {
        rejectNextWrite(409, 'IDEMPOTENCY_OUTCOME_UNKNOWN');
        const store = useInventoryStore();

        return write(store)
            .catch(() => undefined)
            .then(() => {
                const first = keyOfFirstCall();
                vi.mocked(orvalMutator).mockClear();
                return write(store).then(() => first);
            })
            .then((first) => {
                expect(keyOfFirstCall()).not.toBe(first);
            });
    });
});

describe('sweep', () => {
    it('answers how many holds were released and reloads both views', () => {
        responses['POST /inventory/reservations/sweep'] = { expired: 3 };
        const store = useInventoryStore();
        return store.sweep().then((expired) => {
            expect(expired).toBe(3);
            expect(requestedUrls()).toEqual([
                '/inventory/reservations/sweep',
                '/inventory/movements',
                '/inventory/levels'
            ]);
        });
    });
});

describe('adjust', () => {
    it('passes the delta through signed, because shrinkage is the common case', () => {
        const store = useInventoryStore();
        return store.adjust('p1', -3).then(() => {
            const call = vi.mocked(orvalMutator).mock.calls[0][0] as { data?: unknown };
            expect(contractRequest(schemas.AdjustStockBody, call.data)).toEqual({
                delta: -3
            });
        });
    });

    it('reloads both views it changed, exactly as a receipt does', () => {
        const store = useInventoryStore();
        return store.adjust('p1', -3).then(() => {
            expect(requestedUrls()).toEqual([
                '/inventory/levels/p1/adjust',
                '/inventory/movements',
                '/inventory/levels'
            ]);
        });
    });
});

/** A signed-in person, by id. */
const person = (id: string) => asStub<SessionViewer>({ id, email: `${id}@x.y` });

describe('the stock board of the person who left', () => {
    it("forgets the previous person's ledger and counts when they leave, and keeps them on a refresh", () => {
        const store = useInventoryStore();
        const session = useSessionStore();
        session.setViewer(person('a'));

        return Promise.all([
            store.fetchMovements({ productId: 'p1' }),
            store.fetchLevels(),
            store.fetchPreorderLevels()
        ])
            .then(() => {
                session.setViewer(asStub<SessionViewer>({ id: 'a', email: 'new@x.y' }));
                return nextTick();
            })
            .then(() => {
                expect(store.movements).toHaveLength(1);
                expect(store.levels).toHaveLength(1);
                session.setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                expect(store.movements).toEqual([]);
                expect(store.movementsTotal).toBe(0);
                expect(store.levels).toEqual([]);
                expect(store.levelsTotal).toBe(0);
                expect(store.preorderLevels).toEqual([]);
                // The narrowing the previous person chose is theirs too: the next read is unfiltered.
                return store.fetchMovements();
            })
            .then(() => {
                const sent = vi.mocked(orvalMutator).mock.calls.at(-1)?.[0] as { params?: object };
                expect(JSON.stringify(sent.params)).not.toContain('productId');
            });
    });
});
