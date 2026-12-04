/**
 * @module
 * Unit tests for the address-book store, mocking only the transport (`orvalMutator`) so the
 * store's own fetch-after-write logic runs for real.
 *
 * Only the read answers with the book; every write answers one entry or nothing, so each case
 * pins the same invariant: exactly one default, and the local list replaced by a reload rather
 * than patched. `removeAddress` matters most — deleting the default promotes the oldest survivor
 * server-side, so a store that removed the row locally would show no default until reload.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';

import { useAddressesStore } from '../stores/addresses.ts';
import { orvalMutator } from '@/infrastructure/http';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';

wireModulesIntoCore();

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) =>
        Promise.resolve(parseOrvalFixture(config.method, config.url, { addresses: [] }))
    )
}));

/**
 * The axios config handed to orvalMutator on its most recent call.
 */
const lastRequest = () => {
    const call = vi.mocked(orvalMutator).mock.calls.at(-1);
    if (!call) throw new Error('orvalMutator was never called');
    return call[0] as { url: string; method: string; data: unknown };
};

/**
 * Makes the transport answer the read with this book, a delete with nothing (204), and a write
 * to one entry with that entry alone — what the contract says each answers. Every answer is
 * proven against the operation's schema by `parseOrvalFixture`.
 *
 * @param addresses - the book as the server holds it after the write
 * @param written - the entry a create, PUT or PATCH answers with
 */
const respondWithBook = (addresses: unknown[], written?: unknown) =>
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
        const answers =
            config.method === 'GET'
                ? { addresses }
                : // A DELETE answers 204, which has no body to prove.
                  config.method === 'DELETE'
                  ? undefined
                  : written;
        return Promise.resolve(parseOrvalFixture(config.method, config.url, answers));
    });

/**
 * The `METHOD url` of every request the transport has seen, in order.
 */
const requestLog = () =>
    vi.mocked(orvalMutator).mock.calls.map((call) => {
        const { method, url } = call[0] as { method: string; url: string };
        return `${method} ${url}`;
    });

describe('useAddressesStore', () => {
    /** The default entry the mocked address book starts with. */
    const HOME = {
        id: 'a1',
        label: 'home',
        fullName: 'Ada Lovelace',
        street: '1 Main St',
        city: 'Springfield',
        zip: '11111',
        country: 'US',
        default: true
    };

    /** A second, non-default entry. */
    const WORK = {
        id: 'a2',
        label: 'office',
        fullName: 'Ada Lovelace',
        street: '2 Side St',
        city: 'Shelbyville',
        zip: '22222',
        country: 'US',
        default: false
    };

    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
    });

    it('starts empty, before anything is fetched', () => {
        expect(useAddressesStore().addresses).toEqual([]);
    });

    it('fetches the book and stores it', () => {
        respondWithBook([HOME, WORK]);
        const store = useAddressesStore();

        return store.fetchAddresses().then((result) => {
            expect(lastRequest()).toMatchObject({ url: '/account/addresses', method: 'GET' });
            expect(store.addresses).toEqual([HOME, WORK]);
            expect(result).toEqual([HOME, WORK]);
        });
    });

    /**
     * A create answers the entry it made (201), which says nothing of a demoted default — so the
     * store re-reads the book and renders THAT.
     */
    it('posts a new entry, then reloads the book rather than trusting the one row it got back', () => {
        respondWithBook([HOME, WORK], WORK);
        const store = useAddressesStore();

        const { id: _id, default: _default, ...input } = WORK;

        return store.addAddress(input).then(() => {
            expect(requestLog()).toEqual(['POST /account/addresses', 'GET /account/addresses']);
            expect(store.addresses).toEqual([HOME, WORK]);
        });
    });

    it('patches a change to one entry, addressed by id, then reloads the book', () => {
        const changed = { ...HOME, city: 'Ogdenville' };
        respondWithBook([changed], changed);
        const store = useAddressesStore();

        return store.updateAddress('a1', { city: 'Ogdenville' }).then(() => {
            expect(requestLog()).toEqual(['PATCH /account/addresses/a1', 'GET /account/addresses']);
            expect(store.addresses).toEqual([changed]);
        });
    });

    /**
     * The default is the book's pointer: an action of its own, and the demoted holder is another
     * row, which only the reload shows.
     */
    it('makes an entry the default through its own action, then reloads the book', () => {
        respondWithBook(
            [
                { ...HOME, default: false },
                { ...WORK, default: true }
            ],
            {
                ...WORK,
                default: true
            }
        );
        const store = useAddressesStore();

        return store.setDefaultAddress('a2').then(() => {
            expect(requestLog()).toEqual([
                'PUT /account/addresses/a2/default',
                'GET /account/addresses'
            ]);
            expect(store.addresses).toEqual([
                { ...HOME, default: false },
                { ...WORK, default: true }
            ]);
        });
    });

    it('deletes an entry, then reloads the book to see the promoted default', () => {
        const store = useAddressesStore();
        respondWithBook([HOME, WORK]);

        return store
            .fetchAddresses()
            .then(() => {
                // The server promotes WORK on deleting the default; the client must not guess it.
                respondWithBook([{ ...WORK, default: true }]);
                return store.removeAddress('a1');
            })
            .then(() => {
                expect(requestLog()).toEqual([
                    'GET /account/addresses',
                    'DELETE /account/addresses/a1',
                    'GET /account/addresses'
                ]);
                expect(store.addresses).toEqual([{ ...WORK, default: true }]);
            });
    });
});

/** A signed-in person, by id. */
const person = (id: string) => asStub<SessionViewer>({ id, email: `${id}@x.y` });

/** The address book person A's read answers with: one entry. */
const bookOfA = () =>
    parseOrvalFixture('GET', '/account/addresses', {
        addresses: [
            {
                id: 'of-a',
                label: 'home',
                fullName: 'Ada Lovelace',
                street: 'Street of A',
                city: 'Springfield',
                zip: '11111',
                country: 'US',
                default: true
            }
        ]
    });

describe('the address book of the person who left', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
    });

    it("forgets the previous person's book when they leave, and keeps it on a refresh", () => {
        vi.mocked(orvalMutator).mockImplementation(() => Promise.resolve(bookOfA()));
        const store = useAddressesStore();
        useSessionStore().setViewer(person('a'));

        return store
            .fetchAddresses()
            .then(() => {
                useSessionStore().setViewer(asStub<SessionViewer>({ id: 'a', email: 'new@x.y' }));
                return nextTick();
            })
            .then(() => {
                expect(store.addresses).toHaveLength(1);
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                expect(store.addresses).toEqual([]);
            });
    });

    it('never shows a read that was still on the wire when the person left', () => {
        const late = Promise.withResolvers<unknown>();
        vi.mocked(orvalMutator).mockImplementationOnce(() => late.promise);
        const store = useAddressesStore();
        useSessionStore().setViewer(person('a'));
        const read = store.fetchAddresses();

        return flushPromises()
            .then(() => {
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                late.resolve(bookOfA());
                return read;
            })
            .then(() => {
                expect(store.addresses).toEqual([]);
            });
    });

    it('never shows the reload of a write that was still on the wire when the person left', () => {
        const lateReload = Promise.withResolvers<unknown>();
        vi.mocked(orvalMutator)
            .mockImplementationOnce((config) =>
                Promise.resolve(parseOrvalFixture(config.method, config.url, undefined))
            )
            .mockImplementationOnce(() => lateReload.promise);
        const store = useAddressesStore();
        useSessionStore().setViewer(person('a'));
        const write = store.removeAddress('a1');

        return flushPromises()
            .then(() => {
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                lateReload.resolve(bookOfA());
                return write;
            })
            .then(() => {
                expect(store.addresses).toEqual([]);
            });
    });
});
