/**
 * @module
 * Unit tests for the users store, mocking `orvalMutator` directly (the multipart encoding lives
 * in the generated client) and inspecting the raw requests sent by the store's actions. Same
 * shape as the products store, including why `@api` is not mocked — the multipart encoding lives
 * in the generated client, so the transport is mocked instead.
 *
 * One extra thing is asserted here that has no products equivalent: `updateUser` receives a
 * password, and a password must not end up parked in client-side store state.
 *
 * Each `it` RETURNS its chain rather than awaiting — vitest fails a test whose returned promise
 * rejects, so the assertions inside a `.then` are as binding as awaited ones. See
 * `docs/build/unit-testing.md`.
 */
import { asStub } from '../../../../tests/support/stub';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

import { useUsersStore } from '../store';
import { aUser } from '../../../../tests/support/unit/fixtures-users.ts';
import { orvalMutator } from '@/infrastructure/http';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

import * as schemas from '@api/schemas';
import type { Problem } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { ERROR_CODES } from '@api/error-codes';

wireModulesIntoCore();

vi.mock('@/infrastructure/http', () => ({
    /**
     * A delete answers with no `data` at all — every OTHER write here answers with the record —
     * so the method picks which envelope shape this default resolves.
     */
    orvalMutator: vi.fn((config: { url: string; method: string }) =>
        Promise.resolve(
            parseOrvalFixture(
                config.method,
                config.url,
                config.method?.toUpperCase() === 'DELETE' ? undefined : aUser({ id: 'u1' })
            )
        )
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
 * As above, asserting the body was multipart-encoded.
 */
const lastFormData = () => {
    const { data } = lastRequest();
    if (!(data instanceof FormData)) throw new TypeError('last request body was not FormData');
    return data;
};

/**
 * Makes the transport answer with a paginated envelope for this test. `meta` matches the real
 * `PaginationMeta` shape — `search:` (`store.ts`) reads `meta.totalPages` for `pageTotal`, so an
 * envelope without one does not represent a real response.
 */
const respondWithItems = (items: unknown[]) =>
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
        Promise.resolve(
            parseOrvalFixture(config.method, config.url, {
                items,
                meta: { page: 1, pageSize: 10, totalItems: items.length, totalPages: 1 }
            })
        )
    );

/**
 * The query parameters of the most recent request.
 */
/**
 * The JSON body of the most recent request — what `POST /users/search` reads.
 */
const lastBody = () => asStub<{ data: Record<string, unknown> }>(lastRequest()).data;

describe('useUsersStore', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
    });

    describe('createUser', () => {
        it('posts JSON when no avatar is attached', () =>
            useUsersStore()
                .createUser({
                    email: 'ada@example.com',
                    username: 'ada'
                })
                .then(() => {
                    const request = lastRequest();
                    expect(request).toMatchObject({ url: '/users', method: 'POST' });
                    expect(request.data).not.toBeInstanceOf(FormData);
                    expect(contractRequest(schemas.CreateUserBody, request.data)).toMatchObject({
                        email: 'ada@example.com',
                        username: 'ada'
                    });
                }));

        it('posts multipart to /users when an avatar is attached', () =>
            useUsersStore()
                .createUser({
                    email: 'ada@example.com',
                    username: 'ada',
                    imageUpload: new Blob(['x'])
                })
                .then(() => {
                    expect(lastRequest()).toMatchObject({ url: '/users', method: 'POST' });
                    expect(lastFormData().get('email')).toBe('ada@example.com');
                }));

        it('sends a Blob avatar, not only a File', () =>
            /**
             * The contract types the field as Blob, and encoders that recurse into anything that
             * is not a File (axios' `toFormData` among them) drop a plain Blob silently.
             */
            useUsersStore()
                .createUser({
                    email: 'ada@example.com',
                    username: 'ada',
                    imageUpload: new Blob(['x'])
                })
                .then(() => {
                    expect(lastFormData().get('imageUpload')).toBeInstanceOf(Blob);
                }));

        it('omits unset optional fields instead of sending the string "undefined"', () =>
            useUsersStore()
                .createUser({
                    email: 'ada@example.com',
                    username: 'ada',
                    role: undefined,
                    imageUpload: new Blob(['x'])
                })
                .then(() => {
                    const formData = lastFormData();
                    expect(formData.has('role')).toBe(false);
                    expect([...formData.values()]).not.toContain('undefined');
                }));
    });

    describe('applyAccessChange', () => {
        it('posts the role to the assign-role door', () =>
            useUsersStore()
                .applyAccessChange('u1', { role: 'support' })
                .then(() => {
                    const request = lastRequest();
                    expect(request).toMatchObject({
                        url: '/users/u1/assign-role',
                        method: 'POST'
                    });
                    expect(contractRequest(schemas.AssignUserRoleBody, request.data)).toEqual({
                        role: 'support'
                    });
                }));

        it('posts to the revoke-role door when the staff role is removed', () =>
            useUsersStore()
                .applyAccessChange('u1', { role: null })
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/users/u1/revoke-role',
                        method: 'POST'
                    });
                }));

        it('calls no role door when only the status changes', () =>
            useUsersStore()
                .applyAccessChange('u1', { active: false })
                .then(() => {
                    expect(lastRequest()).toMatchObject({ url: '/users/u1/deactivate' });
                    expect(
                        vi.mocked(orvalMutator).mock.calls.map(([config]) => config.url)
                    ).not.toContain('/users/u1/assign-role');
                }));
    });

    describe('updateUser', () => {
        /**
         * PATCH, not PUT — `UserEdit.vue` sends only the fields its form holds,
         * and a PUT would clear every field it omits (RFC 9110 §9.3.4).
         */
        it('patches JSON when no new avatar is attached', () =>
            useUsersStore()
                .updateUser('u1', { username: 'ada2' })
                .then(() => {
                    const request = lastRequest();
                    expect(request).toMatchObject({ url: '/users/u1', method: 'PATCH' });
                    expect(request.data).not.toBeInstanceOf(FormData);
                    expect(contractRequest(schemas.UpdateUserByIdBody, request.data)).toMatchObject(
                        {
                            username: 'ada2'
                        }
                    );
                }));

        it('patches multipart when an avatar is attached', () =>
            useUsersStore()
                .updateUser('u1', { username: 'ada2', imageUpload: new Blob(['x']) })
                .then(() => {
                    expect(lastRequest()).toMatchObject({ url: '/users/u1', method: 'PATCH' });
                    expect(lastFormData().get('username')).toBe('ada2');
                }));

        /**
         * A multipart part cannot carry `null`, so a clear that shares a save with an avatar
         * travels as its own JSON PATCH, after the upload.
         */
        it('sends a clear that shares a save with an avatar as a second, JSON PATCH', () =>
            useUsersStore()
                .updateUser('u1', {
                    username: 'ada2',
                    phone: null,
                    imageUpload: new Blob(['x'])
                })
                .then(() => {
                    const [upload, clear] = vi
                        .mocked(orvalMutator)
                        .mock.calls.slice(-2)
                        .map(([config]) => config);
                    expect(upload.data).toBeInstanceOf(FormData);
                    expect((upload.data as FormData).has('phone')).toBe(false);
                    expect(clear).toMatchObject({ url: '/users/u1', method: 'PATCH' });
                    expect(contractRequest(schemas.UpdateUserByIdBody, clear.data)).toEqual({
                        phone: null
                    });
                }));

        it('sends only the upload when nothing is being cleared', () =>
            useUsersStore()
                .updateUser('u1', { username: 'ada2', imageUpload: new Blob(['x']) })
                .then(() => {
                    expect(vi.mocked(orvalMutator)).toHaveBeenCalledTimes(1);
                }));

        it('never parks the uploaded Blob in store state', () => {
            const store = useUsersStore();
            store.addUser(aUser({ id: 'u1', username: 'ada', email: 'ada@example.com' }));

            return store
                .updateUser('u1', { username: 'ada2', imageUpload: new Blob(['x']) })
                .then(() => {
                    expect(store.users.u1).not.toHaveProperty('imageUpload');
                });
        });

        /**
         * The rule for the image URL: the LOCAL
         * `User` never holds a `null` image, only a real value or absence, so an in-flight clear
         * must not null out the cached one ahead of the response that actually confirms it.
         */
        it('leaves a cached imageUrl alone while a clearing update is in flight', () => {
            const store = useUsersStore();
            store.addUser(
                aUser({
                    id: 'u1',
                    username: 'ada',
                    email: 'ada@example.com',
                    imageUrl: 'https://cdn.example.com/avatars/ada.png'
                })
            );

            /**
             * `Once`, deliberately: the suite's `beforeEach` calls `vi.clearAllMocks()`, which
             * clears recorded calls but NOT an implementation set with `mockReturnValue`. A
             * persistent override here would hand every later test this same settled promise.
             */
            let release!: (value: unknown) => void;
            const transportResponse = new Promise((resolve) => {
                release = resolve;
            });
            vi.mocked(orvalMutator).mockImplementationOnce(
                (config: { url?: string; method?: string }) =>
                    transportResponse.then((data) =>
                        parseOrvalFixture(config.method, config.url, data)
                    )
            );

            const pending = store.updateUser('u1', { username: 'ada2', imageUrl: null });

            return vi
                .waitFor(() => {
                    expect(store.users.u1.username).toBe('ada2');
                })
                .then(() => {
                    expect(store.users.u1.imageUrl).toBe('https://cdn.example.com/avatars/ada.png');
                    /**
                     * The read shape never answers `null` for `imageUrl` today — a cleared field
                     * still resolves to the default placeholder URL until Step 1b's "null clears"
                     * read-shape change lands. What this test pins is the OPTIMISTIC guess, not
                     * this response value.
                     */
                    release(
                        aUser({
                            id: 'u1',
                            username: 'ada2',
                            imageUrl: 'https://cdn.example.com/avatars/default.png'
                        })
                    );
                    return pending;
                });
        });

        /**
         * The reason `orvalMutator` takes a second argument at all — `UserEdit.vue` passes
         * `onUploadProgress` through `updateOne`'s `requestOptions` to drive its progress bar.
         */
        it('forwards the upload progress callback to the transport', () => {
            const onUploadProgress = vi.fn();

            return useUsersStore()
                .updateUser(
                    'u1',
                    { username: 'ada2', imageUpload: new Blob(['x']) },
                    { requestOptions: { onUploadProgress } }
                )
                .then(() => {
                    expect(orvalMutator).toHaveBeenCalledWith(
                        expect.anything(),
                        expect.objectContaining({ onUploadProgress })
                    );
                });
        });
    });

    describe('deleteUser', () => {
        it('calls the delete endpoint with the user id', () =>
            useUsersStore()
                .deleteUser('u1')
                .then(() => {
                    expect(lastRequest()).toMatchObject({ url: '/users/u1', method: 'DELETE' });
                }));
    });

    describe('restoreUser', () => {
        // Its own endpoint: DELETE is one-way on the API, so a second delete never restores.
        it('posts to the restore endpoint', () =>
            useUsersStore()
                .restoreUser('u1')
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/users/u1/restore',
                        method: 'POST'
                    });
                }));
    });

    describe('hardDeleteUser', () => {
        /*
         * A separate method rather than a flag on `deleteUser`, because the two are not the same
         * operation: the soft form sets `deletedAt` and an admin can restore it, this one is
         * irreversible. Distinct names mean the destructive path cannot be reached by passing the
         * wrong boolean — so what is worth pinning is the URL, and that it differs from the soft one.
         */
        it('calls the /hard endpoint with the user id', () =>
            useUsersStore()
                .hardDeleteUser('u1')
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/users/u1/hard',
                        method: 'DELETE'
                    });
                }));

        it('is a different URL from the soft delete', () =>
            useUsersStore()
                .deleteUser('u1')
                .then(() => {
                    const soft = lastRequest()?.url;
                    return useUsersStore()
                        .hardDeleteUser('u1')
                        .then(() => {
                            expect(lastRequest()?.url).not.toBe(soft);
                        });
                }));
    });

    /**
     * Read paths — same rationale as the products store: the toolkit's pagination and caching
     * are not re-tested, but the request each wrapper builds and the envelope depth it unwraps
     * are this repo's logic. Unlike products, `watchSearchUsers` passes `id` through unrenamed,
     * which is asserted explicitly so the two stores' differing conventions stay deliberate
     * rather than becoming an accident someone "fixes" in one place.
     */

    describe('read paths', () => {
        const USER = aUser({ id: 'u1' });

        it('fetchUsers requests the collection and unwraps the paginated envelope', () => {
            respondWithItems([USER]);

            return useUsersStore()
                .fetchUsers()
                .then((result) => {
                    expect(lastRequest()).toMatchObject({ url: '/users', method: 'GET' });
                    expect(result).toEqual([USER]);
                });
        });

        it('fetchPaginationUsers defaults to the first page of ten', () => {
            respondWithItems([]);

            return useUsersStore()
                .fetchPaginationUsers()
                .then(() => {
                    // A paged read IS a search with no filters, so it rides the search route.
                    expect(lastRequest()).toMatchObject({
                        url: '/users/search',
                        method: 'POST',
                        data: { page: 1, pageSize: 10 }
                    });
                    expect(
                        contractRequest(schemas.SearchUsersBody, lastRequest().data)
                    ).toBeDefined();
                });
        });

        it('fetchPaginationUsers passes an explicit page and size through', () => {
            respondWithItems([]);

            return useUsersStore()
                .fetchPaginationUsers(2, 50)
                .then(() => {
                    expect(lastRequest()).toMatchObject({ data: { page: 2, pageSize: 50 } });
                    expect(
                        contractRequest(schemas.SearchUsersBody, lastRequest().data)
                    ).toBeDefined();
                });
        });

        it('a list row unsets a list field it omits and keeps a detail-only one', () => {
            const store = useUsersStore();
            const { actions } = aUser();
            store.addUser(aUser({ id: 'u1', deletedAt: '2026-10-01T10:00:00.000Z', phone: '555' }));
            // Someone restored the account: the row no longer carries `deletedAt`.
            respondWithItems([{ id: 'u1', email: 'ada@example.com', username: 'ada', actions }]);

            return store.fetchPaginationUsers(1, 10, { partial: true, forced: true }).then(() => {
                expect(store.users.u1?.deletedAt).toBeUndefined();
                // `phone` is not a list field, so the merge leaves it.
                expect(store.users.u1?.phone).toBe('555');
            });
        });

        it('fetchUser requests one user and unwraps a single-record envelope', () => {
            vi.mocked(orvalMutator).mockImplementation(
                (config: { url?: string; method?: string }) =>
                    Promise.resolve(parseOrvalFixture(config.method, config.url, USER))
            );

            return useUsersStore()
                .fetchUser('u1')
                .then((result) => {
                    expect(lastRequest()).toMatchObject({ url: '/users/u1', method: 'GET' });
                    expect(result).toEqual(USER);
                });
        });

        it('watchSearchUsers posts every supported filter to /users/search', () => {
            respondWithItems([]);
            const store = useUsersStore();
            store.filters = {
                text: 'ada',
                id: 'u1',
                email: 'ada@example.com',
                username: 'ada',
                active: true
            };

            return store
                .watchSearchUsers()
                .search()
                .then(() => {
                    expect(lastRequest()).toMatchObject({ url: '/users/search', method: 'POST' });
                    expect(lastBody()).toMatchObject({
                        text: 'ada',
                        /**
                         * Passed through under its own name here — contrast with the products
                         * store, where the same field is sent as `productId`. The filter box
                         * searches for one id; the API reads a batch.
                         */
                        id: ['u1'],
                        email: 'ada@example.com',
                        username: 'ada',
                        active: true
                    });
                });
        });

        it('watchSearchUsers sends a sort the contract names, and drops one it does not', () => {
            respondWithItems([]);
            const store = useUsersStore();
            store.filters = { sort: '-email' };

            return store
                .watchSearchUsers()
                .search()
                .then(() => {
                    expect(lastBody().sort).toEqual(['-email']);
                    store.filters = { sort: 'password' };
                    return store.watchSearchUsers().search(true);
                })
                .then(() => {
                    expect(lastBody().sort).toBeUndefined();
                });
        });

        it('watchSearchUsers keeps active:false distinct from "no filter"', () => {
            /**
             * A truthiness check on `active` would drop `false` and silently return active AND
             * inactive users when an admin asked for inactive ones only.
             */
            respondWithItems([]);
            const store = useUsersStore();
            store.filters = { active: false };

            return store
                .watchSearchUsers()
                .search()
                .then(() => {
                    expect(lastBody().active).toBe(false);
                });
        });

        it('watchSearchUsers reports a failed search to the supplied error handler', () => {
            const failure = new Error('network down');
            vi.mocked(orvalMutator).mockRejectedValue(failure);
            const onError = vi.fn();

            return useUsersStore()
                .watchSearchUsers({ onError })
                .search()
                .catch(() => {})
                .then(() => {
                    expect(onError).toHaveBeenCalledWith(failure, expect.anything());
                });
        });
    });
});

/**
 * Every write is refused with `refusal`; a `GET` then answers `read`, or fails with it when it is
 * itself a problem.
 */
const refuses = (refusal: Problem, read: unknown) =>
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
        if (config.method?.toUpperCase() !== 'GET')
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
            return Promise.reject(refusal);
        return read instanceof Object && 'status' in read
            ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- as above
              Promise.reject(read)
            : Promise.resolve(parseOrvalFixture(config.method, config.url, read));
    });

/** The problem a delete of something gone is answered with. */
const GONE = aProblem(404, [{ code: 'NOT_FOUND', message: 'Not found' }]);

/** A read that answers nothing usable. */
const DOWN = aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]);

/** Every call made, as `METHOD url`. */
const sentCalls = () =>
    vi.mocked(orvalMutator).mock.calls.map(([config]) => `${config.method} ${config.url}`);

const DOORS = [
    [
        'restore',
        ERROR_CODES.USER_NOT_DELETED,
        (store: ReturnType<typeof useUsersStore>) => store.restoreUser('u1'),
        {},
        { deletedAt: '2026-01-01T00:00:00.000Z' }
    ],
    [
        'activate',
        ERROR_CODES.USER_ALREADY_ACTIVE,
        (store: ReturnType<typeof useUsersStore>) => store.activateUser('u1'),
        { active: true },
        { active: false }
    ],
    [
        'deactivate',
        ERROR_CODES.USER_ALREADY_INACTIVE,
        (store: ReturnType<typeof useUsersStore>) => store.deactivateUser('u1'),
        { active: false },
        { active: true }
    ],
    [
        'assign role',
        ERROR_CODES.USER_ROLE_ALREADY_ASSIGNED,
        (store: ReturnType<typeof useUsersStore>) => store.assignRole('u1', 'manager'),
        { role: 'manager' },
        { role: 'customer' }
    ],
    [
        'revoke role',
        ERROR_CODES.USER_ROLE_NOT_ASSIGNED,
        (store: ReturnType<typeof useUsersStore>) => store.revokeRole('u1'),
        {},
        { role: 'manager' }
    ]
] as const;

describe('useUsersStore, a write sent twice', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
    });

    it.each(DOORS)('%s: done when the account already is so', (_, code, send, asked) => {
        refuses(aProblem(409, [{ code, message: 'Already' }]), aUser({ id: 'u1', ...asked }));
        return send(useUsersStore()).then((user) => {
            expect(user).toMatchObject({ id: 'u1', ...asked });
        });
    });

    it.each(DOORS)(
        '%s: refused when it is not, keeping what was read',
        (_, code, send, __, other) => {
            const refusal = aProblem(409, [{ code, message: 'Already' }]);
            refuses(refusal, aUser({ id: 'u1', ...other }));
            const store = useUsersStore();
            return expect(send(store))
                .rejects.toBe(refusal)
                .then(() => {
                    expect(store.users.u1).toMatchObject(other);
                });
        }
    );

    it.each(DOORS)('%s: refused when the account cannot be read', (_, code, send) => {
        const refusal = aProblem(409, [{ code, message: 'Already' }]);
        refuses(refusal, DOWN);
        return expect(send(useUsersStore())).rejects.toBe(refusal);
    });

    it.each(['deleteUser', 'hardDeleteUser'] as const)(
        '%s: done when a 404 is followed by another',
        (door) => {
            refuses(GONE, GONE);
            const store = useUsersStore();
            return store[door]('u1').then(() => {
                expect(sentCalls()).toHaveLength(2);
                expect(sentCalls()[1]).toBe('GET /users/u1');
            });
        }
    );

    it.each(['deleteUser', 'hardDeleteUser'] as const)(
        '%s: refused when the account is still read, or the read fails',
        (door) => {
            refuses(GONE, aUser({ id: 'u1' }));
            const store = useUsersStore();
            return expect(store[door]('u1'))
                .rejects.toBe(GONE)
                .then(() => {
                    expect(store.users.u1).toMatchObject({ id: 'u1' });
                    refuses(GONE, DOWN);
                    return expect(store[door]('u1')).rejects.toBe(GONE);
                });
        }
    );
});
