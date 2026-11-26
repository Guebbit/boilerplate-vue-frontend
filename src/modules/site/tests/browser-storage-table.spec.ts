/**
 * `BrowserStorageTable` — the privacy page's "Cookies and storage" section: one row per item the
 * shell itself sets (the deployment can hold), the cells as translation keys, and one `<tbody>` per
 * module that contributes its own rows through the `privacy-storage` slot.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import BrowserStorageTable from '../components/BrowserStorageTable.vue';
import vuetify from '@/ui/vuetify';
import { SLOTS_KEY, type Slots } from '@/kernel/slots.ts';

const { analytics, faro } = vi.hoisted(() => ({
    analytics: { value: false },
    faro: { value: false }
}));

vi.mock('vue-i18n', async (importOriginal) => {
    const actual = await importOriginal<typeof import('vue-i18n')>();
    return {
        ...actual,
        useI18n: () => ({
            t: (key: string, parameters?: Record<string, unknown>) =>
                parameters ? `${key} ${JSON.stringify(parameters)}` : key
        })
    };
});
vi.mock('@/infrastructure/analytics-consent.ts', () => ({
    isAnalyticsConsentEnabled: () => analytics.value
}));
vi.mock('@/infrastructure/observability/config.ts', () => ({
    readFaroConfig: () => (faro.value ? { url: 'https://faro.test' } : undefined)
}));

/**
 * Mounts the section.
 *
 * @param slots - What modules contribute to the shell's slots.
 */
const mountTable = (slots: Slots = {}) =>
    mount(BrowserStorageTable, {
        global: { plugins: [vuetify], provide: { [SLOTS_KEY as symbol]: slots } }
    });

beforeEach(() => {
    analytics.value = false;
    faro.value = false;
});

describe('BrowserStorageTable', () => {
    it('is the #cookies section, with a row per shell item and the cell text as keys', () => {
        const wrapper = mountTable();

        expect(wrapper.find('section#cookies').exists()).toBe(true);
        const row = wrapper.find('[data-test="storage-row-toursSeen"]');
        expect(row.text()).toContain('toursSeen');
        expect(row.text()).toContain('browser-storage.rows.toursSeen.purpose');
        expect(row.text()).toContain('browser-storage.rows.toursSeen.lifetime');
    });

    it('lists no row that belongs to a module while no module contributes it', () => {
        const wrapper = mountTable();

        expect(wrapper.find('[data-test="storage-row-session"]').exists()).toBe(false);
        expect(wrapper.find('[data-test="storage-row-guestCart"]').exists()).toBe(false);
    });

    it('shows the consent rows only when analytics is configured', () => {
        expect(mountTable().find('[data-test="storage-row-analyticsConsent"]').exists()).toBe(
            false
        );

        analytics.value = true;
        faro.value = true;
        const wrapper = mountTable();

        expect(wrapper.find('[data-test="storage-row-analyticsConsent"]').exists()).toBe(true);
        expect(wrapper.find('[data-test="storage-row-faroNavigation"]').exists()).toBe(true);
    });

    it('renders what each module contributes, after the shell rows', () => {
        const wrapper = mountTable({
            'privacy-storage': [
                { template: '<tbody><tr data-test="storage-row-from-a"><td>a</td></tr></tbody>' },
                { template: '<tbody><tr data-test="storage-row-from-b"><td>b</td></tr></tbody>' }
            ]
        });

        expect(wrapper.findAll('tbody')).toHaveLength(3);
        expect(wrapper.find('[data-test="storage-row-from-a"]').exists()).toBe(true);
        expect(wrapper.find('[data-test="storage-row-from-b"]').exists()).toBe(true);
    });
});
