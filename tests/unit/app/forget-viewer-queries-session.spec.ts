// requires-module: account
/**
 * @module
 * `forgetQueriesOnViewerChange` through the REAL interceptor chain: the request whose 401 ends the
 * session is itself a store write (or a public read) in flight, and the cache drop that follows
 * must not cancel it, or its caller would see a success with nothing in it. The profile store's
 * own writes are run too, as is one still travelling when the session is ended from this tab.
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

/** The session is over: what every protected route answers. */
const unauthorized = () =>
    HttpResponse.json(aProblem(401, [{ code: 'UNAUTHORIZED', message: 'Unauthorized' }]), {
        status: 401
    });

/** The stub endpoints: a protected route that refuses every token, and a refresh that is refused for good. */
const handlers = [
    http.post(`${API}/account/email-change`, unauthorized),
    http.post(`${API}/account/email-change/resend`, unauthorized),
    http.delete(`${API}/account/email-change`, unauthorized),
    http.delete(`${API}/account`, unauthorized),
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
 * @returns The transport, the shared toolkit's `fetchAny` for a throwaway resource, the cache,
 *  and the account module's own stores.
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
            import('@guebbit/vue-toolkit'),
            import('@/modules/account/stores/profile.ts'),
            import('@/modules/account/stores/auth.ts')
        ]).then(([session, account, credential, cache, forget, toolkit, profile, auth]) => {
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
                    session: session.useSessionStore(),
                    profile: profile.useAccountProfileStore(),
                    auth: auth.useAccountAuthStore()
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

/** The app's pieces as {@link boot} wires them. */
type App = Awaited<ReturnType<typeof boot>>;

describe.each(['jwt', 'cookie'] as const)(
    'a profile press whose 401 ends the session (%s)',
    (mode) => {
        it.each<[string, (profile: App['profile']) => Promise<unknown>]>([
            ['requestEmailChange', (profile) => profile.requestEmailChange('new@example.com')],
            ['resendPendingEmail', (profile) => profile.resendPendingEmail()],
            ['cancelPendingEmailChange', (profile) => profile.cancelPendingEmailChange()],
            ['requestAccountDelete', (profile) => profile.requestAccountDelete()]
        ])('%s: rejects, so the page never says it was done', (_name, press) =>
            boot(mode).then(({ profile }) =>
                expect(press(profile)).rejects.toMatchObject({ status: 401 })
            )
        );
    }
);

/** A sign-out the server confirmed. */
const signedOut = () => HttpResponse.json({ success: true, status: 200, message: '' });

describe.each(['jwt', 'cookie'] as const)(
    'a press still travelling when this tab signs out (%s)',
    (mode) => {
        it.each<[string, (app: App) => unknown]>([
            ['logout', ({ auth }) => auth.logout()],
            ['logoutEverywhere', ({ auth }) => auth.logoutEverywhere()],
            ['endLocalSession', ({ profile }) => profile.endLocalSession()]
        ])('%s: the press is still refused, never taken for done', (_name, end) => {
            const reached = Promise.withResolvers<undefined>();
            const answer = Promise.withResolvers<undefined>();
            server.use(
                http.post(`${API}/account/email-change/resend`, () => {
                    reached.resolve(undefined);
                    // A refusal that says nothing about the session, so only the press itself is judged.
                    return answer.promise.then(() =>
                        HttpResponse.json(aProblem(409, [{ code: 'CONFLICT', message: 'No' }]), {
                            status: 409
                        })
                    );
                }),
                http.post(`${API}/account/logout`, signedOut),
                http.delete(`${API}/account/sessions`, signedOut)
            );

            return boot(mode).then((app) => {
                const press = app.profile.resendPendingEmail().then(
                    (value) => ({ resolved: value }),
                    (error: unknown) => ({ rejected: error })
                );
                return reached.promise
                    .then(() => end(app))
                    .then(() => {
                        answer.resolve(undefined);
                        return expect(press).resolves.toMatchObject({ rejected: { status: 409 } });
                    });
            });
        });
    }
);
