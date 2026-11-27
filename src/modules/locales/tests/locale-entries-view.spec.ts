/**
 * @module
 * The entries screen's failed read: with no rows to show it says the load failed and offers Retry
 * instead of "no entries yet"; with rows on screen a failed later read keeps them.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { listLocaleEntries } from '@api';
import LocaleEntries from '../views/LocaleEntries.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

/**
 * One page holding the given number of entries.
 *
 * @param count - How many rows the server lists.
 */
const pageOf = (count: number) =>
    Promise.resolve({
        items: Array.from({ length: count }, (_, index) => ({
            id: `entry-${String(index)}`,
            locale: 'it',
            app: 'demo-fe',
            key: `generic.key-${String(index)}`,
            value: 'Valore'
        })),
        meta: { page: 1, pageSize: 10, totalItems: count, totalPages: 1 }
    });

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    listLocaleEntries: vi.fn(),
    listAppLocaleEntries: vi.fn(),
    listLocales: vi.fn(() => Promise.resolve({ locales: [], default: 'en', fallback: 'en' })),
    listLocaleApps: vi.fn(() => Promise.resolve({ apps: [] })),
    getLocale: vi.fn(() =>
        Promise.resolve({
            id: 'language-it',
            tag: 'it',
            baseLanguage: 'it',
            name: 'Italian',
            nativeName: 'Italiano',
            direction: 'ltr',
            active: true,
            apps: ['demo-fe'],
            source: 'dynamic',
            entryCount: 0,
            revision: 1,
            actions: { update: true, activate: false, deactivate: true, delete: false }
        })
    )
}));

/**
 * The real route tree, so the screen's links resolve.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Opens the entries page of Italian and waits for the first read to settle.
 */
const openEntries = () =>
    router
        .push('/en/locales/it')
        .then(() =>
            mount(LocaleEntries, {
                global: { plugins: [router, vuetify, i18n], stubs: { RouterLink: true } }
            })
        )
        .then((wrapper) => flushPromises().then(() => wrapper));

beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
    vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(0));
    return loadLocale('en');
});

describe('LocaleEntries failed load', () => {
    it('says the load failed, not "no entries yet", when the first read fails', () => {
        vi.mocked(listLocaleEntries).mockRejectedValue(new Error('network down'));

        return openEntries().then((wrapper) => {
            expect(wrapper.find('[data-test=entries-load-failed]').exists()).toBe(true);
            expect(wrapper.find('[data-test=entries-empty]').exists()).toBe(false);
        });
    });

    it('reads again when Retry is pressed, and lists what it gets', () => {
        vi.mocked(listLocaleEntries).mockRejectedValueOnce(new Error('network down'));
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));

        return openEntries()
            .then((wrapper) => {
                vi.mocked(listLocaleEntries).mockClear();
                return wrapper
                    .get('[data-test=entries-load-retry]')
                    .trigger('click')
                    .then(flushPromises)
                    .then(() => wrapper);
            })
            .then((wrapper) => {
                expect(listLocaleEntries).toHaveBeenCalledTimes(1);
                expect(wrapper.find('[data-test=entries-load-failed]').exists()).toBe(false);
                expect(wrapper.findAll('[data-test=entry-value-field]')).toHaveLength(1);
            });
    });

    it('keeps the old rows when a later read fails: the toast says it, not a panel', () => {
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));

        return openEntries()
            .then((wrapper) => {
                vi.mocked(listLocaleEntries).mockClear();
                vi.mocked(listLocaleEntries).mockRejectedValue(new Error('network down'));
                // A changed text filter is a new query, so the submit searches again.
                return wrapper
                    .get('[data-test=entries-filter-text] input')
                    .setValue('ciao')
                    .then(() => wrapper.get('form').trigger('submit'))
                    .then(flushPromises)
                    .then(() => wrapper);
            })
            .then((wrapper) => {
                expect(listLocaleEntries).toHaveBeenCalledTimes(1);
                expect(wrapper.find('[data-test=entries-load-failed]').exists()).toBe(false);
                expect(wrapper.findAll('[data-test=entry-value-field]')).toHaveLength(1);
            });
    });
});
