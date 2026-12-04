/**
 * @module
 * The stats store, transport-mocked like the payments one: `orvalMutator` is a router keyed on
 * `METHOD /url`, validated against the contract's own schemas, so a fixture that drifts from the
 * spec fails here. What is worth pinning is that one load fires every block with the period's
 * days, and that a block's answer is held as the API gave it, untouched.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { useStatsStore } from '../store.ts';
import { orvalMutator } from '@/infrastructure/http';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/** The shop zone every period reports. */
const PERIOD = { from: '2026-10-01', to: '2026-10-07', interval: 'day', timeZone: 'Europe/Rome' };

/** One set of figures; every field the contract requires. */
const figures = (totalSales: number) => ({
    orders: 2,
    unitsOrdered: 3,
    unitsReversed: 1,
    netUnits: 2,
    grossSales: '80.00',
    discounts: '0.00',
    reversals: '10.00',
    netSales: '70.00',
    shipping: '5.00',
    taxes: '15.40',
    totalSales,
    refunds: '12.00',
    averageOrderValue: '40.00'
});

/** Canned answers per `METHOD /url`; a missing key rejects like an unknown route. */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        const answer = responses[key];
        if (answer === undefined)
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
            return Promise.reject(
                aProblem(404, [{ code: 'NOT_FOUND', message: `Not found: ${key}` }])
            );
        return Promise.resolve(parseOrvalFixture(config.method, config.url, answer));
    })
}));

/** The params of the request whose URL is `url`. */
const parametersOf = (url: string): unknown =>
    (
        vi
            .mocked(orvalMutator)
            .mock.calls.find((call) => (call[0] as { url: string }).url === url)?.[0] as
            { params?: unknown } | undefined
    )?.params;

/** The ceilings every period answer carries. */
const LIMITS = { maxRangeDays: 731, maxBuckets: 400 };

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    responses = {
        'GET /stats/sales': {
            period: PERIOD,
            limits: LIMITS,
            currencies: [
                {
                    currency: 'EUR',
                    totals: figures(90),
                    previous: figures(60),
                    buckets: [{ start: '2026-09-30T22:00:00.000Z', figures: figures(90) }]
                }
            ]
        },
        'GET /stats/products': {
            period: PERIOD,
            limits: LIMITS,
            products: [
                {
                    productId: 'p1',
                    title: 'Kibble',
                    currency: 'EUR',
                    unitsOrdered: 3,
                    unitsReversed: 1,
                    netUnits: 2,
                    netSales: '40.00'
                }
            ]
        },
        'GET /stats/categories': {
            period: PERIOD,
            limits: LIMITS,
            categories: [{ category: 'Food', currency: 'EUR', unitsOrdered: 3, netSales: '40.00' }]
        },
        'GET /stats/payments': {
            period: PERIOD,
            limits: LIMITS,
            rows: [
                { method: 'card', provider: 'fake', currency: 'EUR', payments: 2, amount: '90.00' }
            ]
        },
        'GET /stats/operations': {
            period: PERIOD,
            limits: LIMITS,
            cancellation: { placed: 4, canceled: 1, rate: 0.25 },
            returns: { unitsOrdered: 3, unitsReturned: 1, rate: 0.33 },
            refunds: [{ currency: 'EUR', invoiced: '90.00', credited: '12.00', rate: 0.13 }]
        },
        'GET /stats/customers': {
            period: PERIOD,
            limits: LIMITS,
            customers: 2,
            newCustomers: 1,
            returningCustomers: 1,
            returningRate: 0.5
        },
        'GET /stats/pipeline': {
            awaitingTransfers: [{ currency: 'EUR', count: 2, amount: '50.00' }],
            paidNotShipped: 3
        },
        'GET /stats/products/p1': {
            period: PERIOD,
            limits: LIMITS,
            productId: 'p1',
            title: 'Kibble',
            buckets: [{ start: '2026-09-30T22:00:00.000Z', unitsOrdered: 3, unitsReversed: 1 }]
        }
    };
});

describe('the period ceilings', () => {
    it('are held from the answers that carry them, with no read of their own', () => {
        const store = useStatsStore();
        expect(store.limits).toBeUndefined();

        return store
            .loadDashboard({ from: '2026-10-01', to: '2026-10-07', interval: 'day' })
            .then(() => {
                expect(store.limits).toEqual(LIMITS);
                expect(vi.mocked(orvalMutator).mock.calls.map((call) => call[0].url)).not.toContain(
                    '/stats/limits'
                );
            });
    });

    it('come with a product series too', () => {
        const store = useStatsStore();
        return store
            .loadProductSales('p1', { from: '2026-10-01', to: '2026-10-07', interval: 'day' })
            .then(() => {
                expect(store.limits).toEqual(LIMITS);
            });
    });
});

describe('loadDashboard', () => {
    it('fires every block with the period and holds each answer as given', () => {
        const store = useStatsStore();
        return store
            .loadDashboard({ from: '2026-10-01', to: '2026-10-07', interval: 'day' })
            .then(() => {
                expect(store.sales?.currencies[0].totals.totalSales).toBe(90);
                expect(store.products?.products[0].title).toBe('Kibble');
                expect(store.categories?.categories[0].category).toBe('Food');
                expect(store.paymentMix?.rows[0].provider).toBe('fake');
                expect(store.operations?.cancellation.rate).toBe(0.25);
                expect(store.customers?.returningCustomers).toBe(1);
                expect(store.pipeline?.paidNotShipped).toBe(3);
                expect(parametersOf('/stats/sales')).toEqual({
                    from: '2026-10-01',
                    to: '2026-10-07',
                    interval: 'day'
                });
                expect(parametersOf('/stats/products')).toEqual({
                    from: '2026-10-01',
                    to: '2026-10-07',
                    limit: 10
                });
            });
    });

    it('sends the pipeline no period: it is a snapshot of now', () => {
        const store = useStatsStore();
        return store
            .loadDashboard({ from: '2026-10-01', to: '2026-10-07', interval: 'day' })
            .then(() => {
                expect(parametersOf('/stats/pipeline')).toBeUndefined();
            });
    });

    it('rejects when one block fails, so the page can say so', () => {
        delete responses['GET /stats/customers'];
        const store = useStatsStore();
        return expect(
            store.loadDashboard({ from: '2026-10-01', to: '2026-10-07', interval: 'day' })
        ).rejects.toMatchObject({ status: 404 });
    });
});

describe('loadProductSales', () => {
    it('reads one product with the period', () => {
        const store = useStatsStore();
        return store
            .loadProductSales('p1', { from: '2026-10-01', to: '2026-10-07', interval: 'week' })
            .then((series) => {
                expect(series?.title).toBe('Kibble');
                expect(store.productSeries?.buckets).toHaveLength(1);
                expect(parametersOf('/stats/products/p1')).toEqual({
                    from: '2026-10-01',
                    to: '2026-10-07',
                    interval: 'week'
                });
            });
    });
});

/** A signed-in person, by id. */
const person = (id: string) => asStub<SessionViewer>({ id, email: `${id}@x.y` });

describe('the figures of the person who left', () => {
    it("forgets the previous person's figures when they leave, and keeps them on a refresh", () => {
        const store = useStatsStore();
        const session = useSessionStore();
        session.setViewer(person('a'));

        return store
            .loadDashboard({ from: '2026-10-01', to: '2026-10-07', interval: 'day' })
            .then(() => {
                session.setViewer(asStub<SessionViewer>({ id: 'a', email: 'new@x.y' }));
                return nextTick();
            })
            .then(() => {
                expect(store.sales).toBeDefined();
                expect(store.limits).toBeDefined();
                session.setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                expect(store.sales).toBeUndefined();
                expect(store.products).toBeUndefined();
                expect(store.categories).toBeUndefined();
                expect(store.paymentMix).toBeUndefined();
                expect(store.operations).toBeUndefined();
                expect(store.customers).toBeUndefined();
                expect(store.pipeline).toBeUndefined();
                expect(store.productSeries).toBeUndefined();
                expect(store.limits).toBeUndefined();
            });
    });
});
