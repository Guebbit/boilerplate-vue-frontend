/**
 * @module
 * The stock-alerts store — whole-list replacement, the "already asked" set, and the shared read.
 *
 * Transport-mocked like the wishlist store's spec: `orvalMutator` is a router keyed on
 * `METHOD /url`, everything above it is real.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useStockAlertsStore } from '../store.ts';
import { orvalMutator } from '@/infrastructure/http';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';

wireModulesIntoCore();

/** Canned response per `METHOD /url` key, set by each test before it acts. */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
    })
}));

/** URLs of every request the mocked transport has seen, in call order. */
const requestedUrls = () =>
    vi.mocked(orvalMutator).mock.calls.map((call) => (call[0] as { url: string }).url);

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    const asked = { items: [{ productId: 'p1', createdAt: '2026-10-18T09:00:00Z' }] };
    responses = {
        'GET /stock-alerts': asked,
        'POST /stock-alerts': asked,
        'DELETE /stock-alerts/p1': { items: [] }
    };
});

describe('the stock-alerts store', () => {
    it('replaces the list with what the API answered, and knows which products were asked', async () => {
        const store = useStockAlertsStore();

        await store.fetchStockAlerts();

        expect(store.items).toHaveLength(1);
        expect(store.isAsked('p1')).toBe(true);
        expect(store.isAsked('p2')).toBe(false);
    });

    it('asks with a POST and cancels with a DELETE, each replacing the list', async () => {
        const store = useStockAlertsStore();

        await store.ask('p1');
        expect(store.isAsked('p1')).toBe(true);
        await store.cancel('p1');

        expect(store.isAsked('p1')).toBe(false);
        expect(requestedUrls()).toEqual(['/stock-alerts', '/stock-alerts/p1']);
        // The product rides in the body of the ask: the list is the parent, a request has no URL.
        expect(vi.mocked(orvalMutator).mock.calls[0]?.[0]).toMatchObject({
            method: 'POST',
            data: { productId: 'p1' }
        });
    });

    it('reads once for fifty buttons on a grid', async () => {
        const store = useStockAlertsStore();

        await Promise.all([store.ensureStockAlerts(), store.ensureStockAlerts()]);
        await store.ensureStockAlerts();

        expect(requestedUrls()).toEqual(['/stock-alerts']);
    });

    it('toasts a failed shared read once, resolves, and reads again for the next button', async () => {
        const store = useStockAlertsStore();
        const toast = vi.spyOn(useNotificationsStore(), 'addMessage');
        vi.mocked(orvalMutator).mockRejectedValueOnce({
            status: 500,
            errors: [{ message: 'down' }]
        });

        await expect(
            Promise.all([store.ensureStockAlerts(), store.ensureStockAlerts()])
        ).resolves.toBeDefined();
        await store.ensureStockAlerts();

        expect(toast).toHaveBeenCalledTimes(1);
        expect(toast).toHaveBeenCalledWith('down');
        expect(requestedUrls()).toEqual(['/stock-alerts', '/stock-alerts']);
    });
});

/** A signed-in person, by id. */
const person = (id: string) => asStub<SessionViewer>({ id, email: `${id}@x.y` });

/** The list answer carrying one request of this product. */
const askedFor = (productId: string) =>
    parseOrvalFixture('GET', '/stock-alerts', {
        items: [{ productId, createdAt: '2026-10-18T09:00:00Z' }]
    });

describe('the requests of the person who left', () => {
    it.each([
        ['a read', (store: ReturnType<typeof useStockAlertsStore>) => store.fetchStockAlerts()],
        ['an ask', (store: ReturnType<typeof useStockAlertsStore>) => store.ask('of-a')]
    ])('never keeps %s that was still on the wire when the person left', (_name, call) => {
        const late = Promise.withResolvers<unknown>();
        vi.mocked(orvalMutator).mockImplementationOnce(() => late.promise);
        const store = useStockAlertsStore();
        useSessionStore().setViewer(person('a'));
        const pending = call(store);

        return flushPromises()
            .then(() => {
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                late.resolve(askedFor('of-a'));
                return pending;
            })
            .then(() => {
                expect(store.items).toEqual([]);
                expect(store.isAsked('of-a')).toBe(false);
            });
    });
});
