/**
 * @module
 * Pinia store (Composition API form) wrapping `useStructureRestApi` for the address book: every
 * write re-fetches the whole book rather than patching one entry, because the invariant worth
 * rendering — exactly one default — is a property of the list, and a write that moves it changes a
 * row other than the one the API answered with.
 */
import { ref } from 'vue';
import { defineStore } from 'pinia';
import { sendKeyed, useIdempotencyKeys } from '@/infrastructure/http/idempotency.ts';
import { useStructureRestApi } from '@guebbit/vue-toolkit';
import { queryClient } from '@/infrastructure/query-client.ts';
import { createRequestTickets } from '@/infrastructure/utils/request-ticket.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import {
    listAddresses as apiListAddresses,
    createAddress as apiCreateAddress,
    updateAddress as apiUpdateAddress,
    setDefaultAddress as apiSetDefaultAddress,
    deleteAddress as apiDeleteAddress
} from '@api';
import type { Address, CreateAddressRequest, UpdateAddressRequest } from '@types';

/**
 * The visitor's address book. Scoped to `ProfileAddresses.vue`, the component that renders
 * it — a book is a property of the profile page, not of the session or the editable record.
 */
export const useAddressesStore = defineStore('addresses', () => {
    /**
     * The toolkit's REST slice for this store: the loading flag and the `fetchAny` wrapper
     * every action below goes through.
     */
    const { loading, fetchAny } = useStructureRestApi<Address, string>({
        resourceKey: 'addresses',
        queryClient
    });

    /**
     * The visitor's address book. Whole-list state, for the same reason `sessions` is in its own
     * store — the invariant worth rendering after any write is "exactly one default", which is a
     * property of the list.
     */
    const addresses = ref<Address[]>([]);

    /**
     * Orders the reads that write {@link addresses}: a slow older answer never lands over a newer
     * one, and a viewer change kills every answer still on the wire for the previous person.
     */
    const tickets = createRequestTickets();

    /**
     * Reads the book and keeps it unless a fresher read already landed or the person left. The one
     * door of every read, so each `GET` takes a ticket where it leaves. Called inside a write's own
     * `fetchAny` too, so `loading` stays up for the whole write-then-read and does not flicker.
     *
     * @returns A promise resolving with the addresses as the book now holds them.
     */
    const readBook = () => {
        const claim = tickets.take();
        return apiListAddresses().then((data) => {
            if (claim()) addresses.value = data.addresses;
            return addresses.value;
        });
    };

    /**
     * Loads the address book.
     *
     * @returns A promise resolving with the addresses.
     */
    const fetchAddresses = () => fetchAny(() => readBook());

    /**
     * `Idempotency-Key`s for `addAddress`, one per entry's fields: a lost response resends the SAME
     * key, so a retry never writes a duplicate that burns a slot of the cap; any answer mints a
     * fresh one.
     */
    const addressIdempotencyKeys = useIdempotencyKeys();

    /**
     * Adds an entry, then reloads the book. The first one becomes the default server-side, and
     * `default: true` demotes the previous holder — a different row from the created one the API
     * answers with.
     *
     * @param address - The entry's fields; `default: true` claims the default slot.
     * @returns A promise resolving with the updated book.
     */
    const addAddress = (address: CreateAddressRequest) =>
        fetchAny(() =>
            sendKeyed(addressIdempotencyKeys.forSubject(JSON.stringify(address)), (options) =>
                apiCreateAddress(address, options)
            ).then(() => readBook())
        );

    /**
     * Updates one entry through PATCH, then reloads the book. The default is
     * not a field of one address: `setDefaultAddress` moves it.
     *
     * @param addressId - Which entry.
     * @param changes - The fields to change.
     * @returns A promise resolving with the updated book.
     */
    const updateAddress = (addressId: string, changes: UpdateAddressRequest) =>
        fetchAny(() => apiUpdateAddress(addressId, changes).then(() => readBook()));

    /**
     * Makes one entry the book's default — `PUT /account/addresses/{addressId}/default`, an
     * idempotent action — then reloads the book, since the demoted holder is another row.
     *
     * @param addressId - Which entry.
     * @returns A promise resolving with the updated book.
     */
    const setDefaultAddress = (addressId: string) =>
        fetchAny(() => apiSetDefaultAddress(addressId).then(() => readBook()));

    /**
     * Removes one entry (the API answers `204`), then reloads the book: removing the default
     * promotes the oldest survivor server-side, and the client must not guess which.
     *
     * @param addressId - Which entry.
     * @returns A promise resolving with the updated book.
     */
    const removeAddress = (addressId: string) =>
        fetchAny(() => apiDeleteAddress(addressId).then(() => readBook()));

    /**
     * Forgets the previous person's book and any read still on the wire for them, so the next
     * person's address picker reads again.
     */
    useResetOnViewerChange(() => {
        addresses.value = [];
        tickets.reset();
    });

    return {
        addresses,
        loading,
        fetchAddresses,
        addAddress,
        updateAddress,
        setDefaultAddress,
        removeAddress
    };
});
