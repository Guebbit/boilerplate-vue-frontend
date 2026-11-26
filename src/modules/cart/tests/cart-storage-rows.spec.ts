/**
 * `CartStorageRows` — the cookies-and-storage rows `cart` owns. The checkout draft's key is a
 * prefix, so its row says an account id follows it.
 */
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import CartStorageRows from '../components/CartStorageRows.vue';
import vuetify from '@/ui/vuetify';

vi.mock('vue-i18n', async (importOriginal) => {
    const actual = await importOriginal<typeof import('vue-i18n')>();
    return { ...actual, useI18n: () => ({ t: (key: string) => key }) };
});

/**
 * Mounts the rows; Vue builds elements one by one, so a bare `<tbody>` needs no table around it.
 */
const mountRows = () => mount(CartStorageRows, { global: { plugins: [vuetify] } });

describe('CartStorageRows', () => {
    it('names the checkout draft as followed by an account id', () => {
        const row = mountRows().find('[data-test="storage-row-checkoutDraft"]');

        expect(row.text()).toContain('checkout-draft:');
        expect(row.text()).toContain('browser-storage.checkout-draft-suffix');
    });

    it('lists the guest cart and the checkout attempt, and nothing of the session', () => {
        const wrapper = mountRows();

        expect(wrapper.find('[data-test="storage-row-guestCart"]').exists()).toBe(true);
        expect(wrapper.find('[data-test="storage-row-checkoutAttempt"]').exists()).toBe(true);
        expect(wrapper.find('[data-test="storage-row-session"]').exists()).toBe(false);
    });
});
