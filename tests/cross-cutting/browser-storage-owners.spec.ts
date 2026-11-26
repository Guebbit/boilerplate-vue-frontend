// requires-module: site
/**
 * Who lists what on the privacy page: `site`'s table, mounted with what EVERY enabled module
 * contributes to `privacy-storage`, with analytics and crash reports on, shows exactly one row per
 * cookie or storage key in `BROWSER_STORAGE_ITEMS`. A key nobody owns would be missing from the
 * page; a key two modules list would be there twice.
 */
import { describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import BrowserStorageTable from '@/modules/site/components/BrowserStorageTable.vue';
import { browserStorageFor } from '@/infrastructure/browser-storage.ts';
import { collectModuleSlots } from '@/kernel/registry';
import { SLOTS_KEY } from '@/kernel/slots';
import { enabledModules } from '@/modules';
import vuetify from '@/ui/vuetify';

vi.mock('@/infrastructure/analytics-consent.ts', () => ({
    isAnalyticsConsentEnabled: () => true
}));
vi.mock('@/infrastructure/observability/config.ts', () => ({
    readFaroConfig: () => ({ url: 'https://faro.test' })
}));
// The session config and the human-check provider are read on mount; neither answers here.
vi.mock('@/infrastructure/config.ts', () => ({
    loadConfig: () => Promise.resolve(undefined),
    publicConfig: { value: undefined }
}));
vi.mock('vue-i18n', async (importOriginal) => ({
    ...(await importOriginal<typeof import('vue-i18n')>()),
    useI18n: () => ({ t: (key: string) => key })
}));

describe('the privacy page storage table', () => {
    it('lists every cookie and storage key exactly once, each under the module that sets it', async () => {
        setActivePinia(createPinia());
        const wrapper = mount(BrowserStorageTable, {
            global: {
                plugins: [vuetify],
                provide: { [SLOTS_KEY as symbol]: collectModuleSlots(enabledModules) }
            }
        });
        const expected = browserStorageFor({ analytics: true, faro: true }).map(({ id }) => id);
        /** The ids of the rows on the page now. */
        const rendered = () =>
            wrapper
                .findAll('[data-test^="storage-row-"]')
                .map((row) => row.attributes('data-test')?.replace('storage-row-', ''))
                .toSorted();

        // The contributions are lazy components: wait until their chunks have rendered.
        await vi.waitFor(() => expect(rendered()).toEqual(expected.toSorted()));
        await flushPromises();

        // Not vacuous: the inventory is non-trivial, and nothing appears twice.
        expect(expected.length).toBeGreaterThan(10);
        expect(rendered()).toEqual(expected.toSorted());
    });
});
