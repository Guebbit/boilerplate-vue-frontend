/**
 * @module
 * The ledger names products by title, and fetches the titles it is missing in one batched
 * `POST /products/search` (the cart's own read) instead of leaving raw ids on screen. `@api` is
 * mocked at `searchProducts`; the movements read is spied at the inventory store.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { searchProducts } from '@api';
import MovementLedger from '../components/MovementLedger.vue';
import { useInventoryStore } from '../store.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { seedProducts } from '@/modules/products/tests/products-store.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { asStub } from '../../../../tests/support/stub';
import type { StockMovement } from '@types';
import { NO_PRODUCT_ACTIONS } from '@/modules/products/tests/product-fixtures.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    searchProducts: vi.fn()
}));

/**
 * A movement of one product.
 *
 * @param id - The movement id.
 * @param productId - The product it moved.
 * @returns The row.
 */
const movement = (id: string, productId: string): StockMovement =>
    asStub<StockMovement>({
        id,
        productId,
        onHandDelta: 1,
        reservedDelta: 0,
        backorderedDelta: 0,
        reason: 'receipt',
        reference: null,
        note: null,
        createdAt: '2026-10-01T10:00:00.000Z'
    });

/**
 * The calls that asked for specific ids: the batched title read, as against the filter picker's
 * own free-text search that also runs on mount.
 *
 * @returns Each such call's id list.
 */
const batchedIdCalls = () =>
    vi
        .mocked(searchProducts)
        .mock.calls.map(([body]) => body.id)
        .filter((id): id is string[] => id !== undefined);

/**
 * A router that holds only the URL: the ledger keeps its filters and page in the query string.
 *
 * @returns A router on an in-memory history.
 */
const memoryRouter = () =>
    createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/', component: { template: '<div />' } }]
    });

/**
 * Mounts the ledger over the movements the spied read will hand it.
 *
 * @param rows - The ledger page.
 * @returns The wrapper.
 */
const mountLedger = (rows: StockMovement[], router = memoryRouter()) => {
    const inventory = useInventoryStore();
    vi.spyOn(inventory, 'fetchMovements').mockImplementation(() => {
        inventory.movements = rows;
        return Promise.resolve(rows);
    });
    return mount(MovementLedger, { global: { plugins: [vuetify, i18n, router] } });
};

beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(searchProducts).mockReset();
    vi.mocked(searchProducts).mockImplementation((body) =>
        Promise.resolve(
            asStub<Awaited<ReturnType<typeof searchProducts>>>({
                items: (body.id ?? [])
                    .filter((id) => id !== 'gone')
                    .map((id) => ({ id, title: `Title of ${id}`, price: '1.00', currency: 'EUR' })),
                meta: { totalItems: 0, totalPages: 1 }
            })
        )
    );
    return loadLocale('en');
});

describe('MovementLedger preorder movements', () => {
    it('shows the backordered counter’s own signed delta, and words an allocation', () => {
        const wrapper = mountLedger([
            {
                ...movement('m1', 'p1'),
                reason: 'allocate',
                onHandDelta: 0,
                reservedDelta: 2,
                backorderedDelta: -2
            }
        ]);

        return flushPromises().then(() => {
            const row = wrapper.get('[data-test=movement-row]');

            expect(row.text()).toContain('-2');
            expect(row.get('[data-test=movement-reason]').text()).toBe('Allocated');
        });
    });
});

describe('MovementLedger product titles', () => {
    it('fetches every missing title in ONE batched search and renders it', () => {
        const wrapper = mountLedger([
            movement('m1', 'p1'),
            movement('m2', 'p2'),
            movement('m3', 'p1')
        ]);

        return flushPromises().then(() => {
            expect(batchedIdCalls()).toEqual([['p1', 'p2']]);
            expect(wrapper.text()).toContain('Title of p1');
            expect(wrapper.text()).toContain('Title of p2');
        });
    });

    it('asks only for titles the products dictionary does not hold yet', () => {
        seedProducts({
            id: 'p1',
            title: 'Known',
            price: '1.00',
            currency: 'EUR',
            actions: NO_PRODUCT_ACTIONS
        });
        const wrapper = mountLedger([movement('m1', 'p1'), movement('m2', 'p2')]);

        return flushPromises().then(() => {
            expect(batchedIdCalls()).toEqual([['p2']]);
            expect(wrapper.text()).toContain('Known');
        });
    });

    it('sends no batched search when every title is already known', () => {
        seedProducts({
            id: 'p1',
            title: 'Known',
            price: '1.00',
            currency: 'EUR',
            actions: NO_PRODUCT_ACTIONS
        });
        mountLedger([movement('m1', 'p1')]);

        return flushPromises().then(() => {
            expect(batchedIdCalls()).toEqual([]);
        });
    });

    it('keeps showing the id of a product the search will not return', () => {
        const wrapper = mountLedger([movement('m1', 'gone')]);

        return flushPromises().then(() => {
            expect(wrapper.text()).toContain('gone');
        });
    });

    it('leaves the ids on screen when the title read fails', () => {
        vi.mocked(searchProducts).mockRejectedValue(new Error('offline'));
        const wrapper = mountLedger([movement('m1', 'p9')]);

        return flushPromises().then(() => {
            expect(wrapper.text()).toContain('p9');
        });
    });
});

describe('MovementLedger URL state', () => {
    it('opens on the page and filters a deep link carries, under its own movements- keys', () => {
        const router = memoryRouter();
        const fetch = vi.spyOn(useInventoryStore(), 'fetchMovements');

        return router
            .push({ path: '/', query: { 'movements-productId': 'p9', 'movements-page': '2' } })
            .then(() => {
                mountLedger([], router);
                return flushPromises();
            })
            .then(() => {
                expect(fetch).toHaveBeenCalledWith(
                    expect.objectContaining({ page: 2, productId: 'p9' })
                );
            });
    });
});

describe('MovementLedger sweep', () => {
    it('sweeps once when the button is pressed twice before the first answer', async () => {
        const session = useSessionStore();
        signInForTest();
        session.viewer = { id: 'u1', email: 'staff@example.com', role: 'admin' };
        session.setAbilities({ tenant: [['sweep', 'StockLevel']], platform: [] });
        const sweep = vi.spyOn(useInventoryStore(), 'sweep').mockResolvedValue(0);
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);
        const wrapper = mountLedger([]);
        await flushPromises();
        const button = wrapper.get('[data-test=sweep-submit]');

        await Promise.all([button.trigger('click'), button.trigger('click')]);
        await flushPromises();

        expect(confirm).toHaveBeenCalledTimes(1);
        expect(sweep).toHaveBeenCalledTimes(1);
    });
});

describe('MovementLedger a failed load', () => {
    it('says the load failed with no rows, and reads again on Retry', () => {
        const inventory = useInventoryStore();
        const read = vi
            .spyOn(inventory, 'fetchMovements')
            .mockRejectedValueOnce(new Error('network down'))
            .mockImplementation(() => {
                inventory.movements = [movement('m1', 'p1')];
                return Promise.resolve(inventory.movements);
            });
        const wrapper = mount(MovementLedger, {
            global: { plugins: [vuetify, i18n, memoryRouter()] }
        });

        return flushPromises()
            .then(() => {
                expect(wrapper.find('[data-test=movements-load-failed]').exists()).toBe(true);
                return wrapper.get('[data-test=movements-load-retry]').trigger('click');
            })
            .then(flushPromises)
            .then(() => {
                expect(read).toHaveBeenCalledTimes(2);
                expect(wrapper.find('[data-test=movements-load-failed]').exists()).toBe(false);
                expect(wrapper.findAll('[data-test=movement-row]')).toHaveLength(1);
            });
    });
});
