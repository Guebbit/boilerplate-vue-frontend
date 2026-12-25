// requires-module: account
/**
 * @module
 * `forgetQueriesOnViewerChange` through the REAL interceptor chain: the request whose 401 ends the
 * session is itself a store write (or a public read) in flight, and the cache drop that follows
 * must not cancel it, or its caller would see a success with nothing in it.
 *
 * Both session modes, against MSW's node interceptor, as `account/tests/session-refresh.spec.ts`.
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

/** How the server answers `GET /orders`, set by each case. */
const scenario = { publicRead: false };

/** The stub endpoints: a protected route that refuses every token, and a refresh that is refused for good. */
const handlers = [
    http.get(`${API}/orders`, ({ request }) =>
        scenario.publicRead && !request.headers.get('authorization')
            ? HttpResponse.json({ items: ['public'] })
            : HttpResponse.json(
                  aProblem(401, [{ code: 'UNAUTHORIZED', message: 'Unauthorized' }]),
                  {
                      status: 401
                  }
              )
    ),
    http.post(`${API}/account/refresh`, () =>
        HttpResponse.json(aProblem(401, [{ code: 'UNAUTHORIZED', message: 'Unauthorized' }]), {
            status: 401
        })
    )
];

/**
 * Builds the app's pieces on one fresh copy of the modules, so the interceptors, the credential
 * and the cache all talk to each other: the way `main.ts` wires them at boot.
 *
 * @param mode - How the session is kept: a bearer token, or an httpOnly cookie.
 * @returns The transport, the shared toolkit's `fetchAny` for a throwaway resource, and the cache.
 */
const boot = (mode: 'jwt' | 'cookie') => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', API);
    return import('@/infrastructure/http').then((transport) =>
        Promise.all([
            import('@/infrastructure/session.ts'),
            import('@/modules/account/module.ts'),
            import('@/modules/account/stores/credential.ts'),
            import('@/infrastructure/query-client.ts'),
            import('@/app/forget-viewer-queries.ts'),
            import('@guebbit/vue-toolkit')
        ]).then(([session, account, credential, cache, forget, toolkit]) => {
            session.registerSessionCredential(account.default.session);
            return installInterceptors().then(() => {
                const credentials = credential.useCredentialStore();
                credentials.mode = mode;
                if (mode === 'cookie') credentials.startCookieSession();
                else credentials.setAccessToken('token');
                session.useSessionStore().viewer = {
                    id: '1',
                    email: 'a@b.c',
                    role: 'customer'
                };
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
    scenario.publicRead = false;
    // Each `vi.resetModules()` makes a new module-level BroadcastChannel; no case here is cross-tab.
    vi.stubGlobal('BroadcastChannel', undefined);
});

describe.each(['jwt', 'cookie'] as const)('a write whose own 401 ends the session (%s)', (mode) => {
    it.each([
        ['unkeyed', undefined],
        ['keyed', { key: ['write', '1'], forced: true }]
    ])('%s: still rejects with the 401, and the cache keeps nothing', (_name, options) =>
        boot(mode).then(({ orvalMutator, queryClient, fetchAny, session }) =>
            expect(fetchAny(() => orvalMutator({ url: '/orders', method: 'GET' }), options))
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
    it('jwt: resolves with the guest replay, never with nothing', () => {
        scenario.publicRead = true;

        return boot('jwt').then(({ orvalMutator, fetchAny }) =>
            expect(
                fetchAny(() => orvalMutator({ url: '/orders', method: 'GET' }))
            ).resolves.toEqual({
                items: ['public']
            })
        );
    });

    // The cookie rides every request, so the server refuses it as it refuses a token; nothing is replayed.
    it('cookie: has no replay, so it rejects', () => {
        return boot('cookie').then(({ orvalMutator, fetchAny }) =>
            expect(
                fetchAny(() => orvalMutator({ url: '/orders', method: 'GET' }))
            ).rejects.toMatchObject({ status: 401 })
        );
    });
});
