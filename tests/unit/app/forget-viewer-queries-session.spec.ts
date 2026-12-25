/**
 * @module
 * `forgetQueriesOnViewerChange` through the REAL interceptor chain: the request whose 401 ends the
 * session is itself a store write (or a public read) in flight, and the cache drop that follows
 * must not cancel it, or its caller would see a success with nothing in it.
 *
 * The session is the admin key's, against MSW's node interceptor: a refused key is dropped and the
 * 401 goes back to the caller, with no refresh and no replay.
 */
import { ref } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { http, HttpResponse } from 'msw';
import { installInterceptors } from '../../support/unit/install-interceptors.ts';
import { server } from '../../support/unit/msw-server.ts';
import { aProblem } from '../../support/unit/fixtures.ts';
import { asStub } from '../../support/stub.ts';

/** Base URL the axios instance is built against. */
const API = 'https://api.test';

/** The stub endpoint: a read that refuses every key. */
const handlers = [
    http.get(`${API}/notes`, () =>
        HttpResponse.json(aProblem(401, [{ code: 'UNAUTHORIZED', message: 'Unauthorized' }]), {
            status: 401
        })
    )
];

/**
 * Builds the app's pieces on one fresh copy of the modules, so the interceptors, the credential
 * and the cache all talk to each other: the way `main.ts` wires them at boot.
 *
 * @returns The transport, the shared toolkit's `fetchAny` for a throwaway resource, and the cache.
 */
const boot = () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', API);
    return import('@/infrastructure/http').then((transport) =>
        Promise.all([
            import('@/infrastructure/session.ts'),
            import('@/modules/admin-key/module.ts'),
            import('@/modules/admin-key/session.ts'),
            import('@/infrastructure/query-client.ts'),
            import('@/app/forget-viewer-queries.ts'),
            import('@guebbit/vue-toolkit')
        ]).then(([session, adminKey, keySession, cache, forget, toolkit]) => {
            session.registerSessionCredential(adminKey.default.session);
            return installInterceptors().then(() => {
                keySession.signInWithKey('a-key-the-server-refuses');
                forget.forgetQueriesOnViewerChange(asStub({ currentRoute: ref({ meta: {} }) }));
                return {
                    orvalMutator: transport.orvalMutator,
                    queryClient: cache.queryClient,
                    fetchAny: toolkit.useStructureRestApi({
                        resourceKey: 'probe',
                        queryClient: cache.queryClient
                    }).fetchAny,
                    session: session.useSessionStore()
                };
            });
        })
    );
};

beforeEach(() => {
    server.use(...handlers);
    setActivePinia(createPinia());
    // Each `vi.resetModules()` makes a new module-level BroadcastChannel; no case here is cross-tab.
    vi.stubGlobal('BroadcastChannel', undefined);
});

describe('a write whose own 401 ends the session', () => {
    it.each([
        ['unkeyed', undefined],
        ['keyed', { key: ['write', '1'], forced: true }]
    ])('%s: still rejects with the 401, and the cache keeps nothing', (_name, options) =>
        boot().then(({ orvalMutator, queryClient, fetchAny, session }) =>
            expect(fetchAny(() => orvalMutator({ url: '/notes', method: 'GET' }), options))
                .rejects.toMatchObject({ status: 401 })
                .then(() => {
                    expect(session.isAuth).toBe(false);
                    expect(
                        queryClient.getQueryCache().findAll({ queryKey: ['probe'] })
                    ).toHaveLength(0);
                })
        )
    );
});

describe('a public read whose session dies under it', () => {
    // The key rides every request, so the server refuses it as it refuses a token; nothing is replayed.
    it('has no replay, so it rejects, never resolving with nothing', () => {
        return boot().then(({ orvalMutator, fetchAny }) =>
            expect(
                fetchAny(() => orvalMutator({ url: '/notes', method: 'GET' }))
            ).rejects.toMatchObject({ status: 401 })
        );
    });
});
