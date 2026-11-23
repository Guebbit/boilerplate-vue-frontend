/**
 * @module
 * The address-book panel asks before it removes: a second press made before the first answer must
 * not ask again or write again. The press is made twice in the same tick, answers "yes", and the
 * writes are counted.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ProfileAddresses from '../components/ProfileAddresses.vue';
import { useAddressesStore } from '../stores/addresses.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

/** An address entry to remove. */
const OFFICE = {
    id: 'a1',
    label: 'office',
    fullName: 'Ada Lovelace',
    street: '2 Side St',
    city: 'Shelbyville',
    zip: '22222',
    country: 'US',
    phone: '555-1234',
    default: false
};

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('a double press on a confirm-then-write control in the address book', () => {
    it('removes an address once', async () => {
        const store = useAddressesStore();
        store.addresses = [OFFICE];
        vi.spyOn(store, 'fetchAddresses').mockResolvedValue([OFFICE]);
        const remove = vi.spyOn(store, 'removeAddress').mockResolvedValue([]);
        const wrapper = mount(ProfileAddresses, { global: { plugins: [vuetify, i18n] } });

        // The dialog answers "yes" to every ask; both clicks land before the first answer settles.
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);
        const button = wrapper.get('[data-test=address-remove]');
        await Promise.all([button.trigger('click'), button.trigger('click')]);
        await flushPromises();

        expect(confirm).toHaveBeenCalledTimes(1);
        expect(remove).toHaveBeenCalledTimes(1);
    });
});
