/**
 * `BrowserStorageRow.vue` — one row of the cookies-and-storage table. The cells are translation
 * keys; what is asserted here is the part the owner of the table adds: the default slot, which
 * sits beside the name in the row header.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import BrowserStorageRow from '@/ui/molecules/BrowserStorageRow.vue';
import { BROWSER_STORAGE_ITEMS, BROWSER_STORAGE_NAME } from '@/infrastructure/browser-storage.ts';
import { i18n, loadLocale } from '@/i18n';

beforeAll(() => loadLocale('en'));

/** A real item of the table, so its translations exist. */
const [item] = BROWSER_STORAGE_ITEMS;

if (!item) throw new Error('the browser-storage table has no item');

/**
 * Mounts the row inside a table, which is the only parent a `<tr>` is valid in.
 * @param slots - the default slot's content, if any
 */
const mountRow = (slots: { default?: string } = {}) => {
    const body = document.createElement('tbody');
    document.body.append(body);
    return mount(BrowserStorageRow, {
        props: { item },
        slots,
        global: { plugins: [i18n] },
        attachTo: body
    });
};

describe('BrowserStorageRow', () => {
    it('renders the slot content beside the name in the row header', () => {
        const wrapper = mountRow({ default: '<span data-test="extra">only here</span>' });

        expect(wrapper.get('th [data-test="extra"]').text()).toBe('only here');
        expect(wrapper.get('th code').text()).toBe(BROWSER_STORAGE_NAME[item.id]);
        wrapper.unmount();
    });

    it('renders just the name when nothing is slotted', () => {
        const wrapper = mountRow();

        expect(wrapper.get('th').text()).toBe(BROWSER_STORAGE_NAME[item.id]);
        wrapper.unmount();
    });
});
