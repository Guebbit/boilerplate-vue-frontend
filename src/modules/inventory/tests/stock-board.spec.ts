/**
 * @module
 * `StockBoard.vue` — the preorder columns and the limit control. The control is a stock write
 * (`update:StockLevel`), so a reader without it sees the numbers and no button; the button opens
 * the dialog on its own row.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import StockBoard from '../components/StockBoard.vue';
import BackorderLimitDialog from '../components/BackorderLimitDialog.vue';
import { useInventoryStore } from '../store.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aLevel } from './inventory-fixtures.ts';
import type { InventoryLevel } from '@types';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

/**
 * Mounts the board over the rows the spied read hands it.
 *
 * @param rows - The board page.
 * @param abilities - What the viewer may do, as `[action, subject]` pairs.
 * @returns The wrapper.
 */
const mountBoard = (rows: InventoryLevel[], abilities: [string, string][]) => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'u1', email: 'staff@example.com', role: 'admin' };
    session.setAbilities({ tenant: abilities, platform: [] });
    const inventory = useInventoryStore();
    vi.spyOn(inventory, 'fetchLevels').mockImplementation(() => {
        inventory.levels = rows;
        inventory.levelsTotal = rows.length;
        return Promise.resolve(rows);
    });
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/', component: { template: '<div />' } }]
    });
    return mount(StockBoard, { global: { plugins: [vuetify, i18n, router] } });
};

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('StockBoard preorder columns', () => {
    it('shows each product’s limit and what is outstanding against it', () => {
        const wrapper = mountBoard(
            [aLevel({ backorderLimit: 10, backordered: 4 })],
            [['read', 'StockLevel']]
        );

        return flushPromises().then(() => {
            const text = wrapper.get('[data-test=level-row]').text();

            expect(text).toContain('10');
            expect(text).toContain('4');
            expect(wrapper.text()).toContain('Backorder limit');
        });
    });

    it('offers the limit control to a holder of the stock write only', () => {
        const reader = mountBoard([aLevel()], [['read', 'StockLevel']]);

        return flushPromises()
            .then(() => {
                expect(reader.find('[data-test=level-backorder-limit]').exists()).toBe(false);
                setActivePinia(createPinia());
                const writer = mountBoard(
                    [aLevel()],
                    [
                        ['read', 'StockLevel'],
                        ['update', 'StockLevel']
                    ]
                );
                return flushPromises().then(() => writer);
            })
            .then((writer) => {
                expect(writer.find('[data-test=level-backorder-limit]').exists()).toBe(true);
            });
    });

    it('opens the dialog on the row whose button was pressed', () => {
        const wrapper = mountBoard(
            [
                aLevel({ productId: 'p1', title: 'Desk' }),
                aLevel({ productId: 'p2', title: 'Lamp' })
            ],
            [
                ['read', 'StockLevel'],
                ['update', 'StockLevel']
            ]
        );

        return flushPromises()
            .then(() => wrapper.findAll('[data-test=level-backorder-limit]')[1]?.trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(wrapper.findComponent(BackorderLimitDialog).props('level')).toMatchObject({
                    productId: 'p2'
                });
            });
    });
});

describe('StockBoard a failed load', () => {
    it('keeps the rows when a later read fails: the toast says it, not a panel', () => {
        const wrapper = mountBoard([aLevel()], [['read', 'StockLevel']]);
        const read = vi.mocked(useInventoryStore().fetchLevels);

        return flushPromises()
            .then(() => {
                read.mockClear();
                read.mockRejectedValue(new Error('network down'));
                return wrapper.get('[data-test=levels-low-only] input').setValue(true);
            })
            .then(flushPromises)
            .then(() => {
                expect(read).toHaveBeenCalledTimes(1);
                expect(wrapper.find('[data-test=levels-load-failed]').exists()).toBe(false);
                expect(wrapper.findAll('[data-test=level-row]')).toHaveLength(1);
            });
    });

    it('says the load failed with no rows, and reads again on Retry', () => {
        const session = useSessionStore();
        signInForTest();
        session.viewer = { id: 'u1', email: 'staff@example.com', role: 'admin' };
        session.setAbilities({ tenant: [['read', 'StockLevel']], platform: [] });
        const inventory = useInventoryStore();
        const read = vi
            .spyOn(inventory, 'fetchLevels')
            .mockRejectedValueOnce(new Error('network down'))
            .mockImplementation(() => {
                inventory.levels = [aLevel()];
                inventory.levelsTotal = 1;
                return Promise.resolve(inventory.levels);
            });
        const router = createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/', component: { template: '<div />' } }]
        });
        const wrapper = mount(StockBoard, { global: { plugins: [vuetify, i18n, router] } });

        return flushPromises()
            .then(() => {
                expect(wrapper.find('[data-test=levels-load-failed]').exists()).toBe(true);
                return wrapper.get('[data-test=levels-load-retry]').trigger('click');
            })
            .then(flushPromises)
            .then(() => {
                expect(read).toHaveBeenCalledTimes(2);
                expect(wrapper.find('[data-test=levels-load-failed]').exists()).toBe(false);
                expect(wrapper.findAll('[data-test=level-row]')).toHaveLength(1);
            });
    });
});
