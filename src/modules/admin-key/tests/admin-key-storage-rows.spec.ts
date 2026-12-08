/**
 * `AdminKeyStorageRows` — the cookies-and-storage row `admin-key` owns: the key kept in the
 * browser, so the privacy page lists what this module leaves behind.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import AdminKeyStorageRows from '../components/AdminKeyStorageRows.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';

beforeEach(() => loadLocale('en'));

describe('AdminKeyStorageRows', () => {
    it('draws one row, for the admin key', () => {
        const wrapper = mount(AdminKeyStorageRows, { global: { plugins: [vuetify, i18n] } });

        expect(wrapper.findAll('tr')).toHaveLength(1);
        expect(wrapper.get('[data-test="storage-row-adminKey"]').text()).toContain('app:admin-key');
    });
});
