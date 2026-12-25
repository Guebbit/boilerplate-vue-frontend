/**
 * @module
 * The admin key as the session, through the real interceptor chain against a real HTTP server
 * (MSW's node interceptor): what arrives is the bearer, no account call is made, and a refused key
 * is forgotten.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import { http, HttpResponse } from 'msw';
import { createPinia, setActivePinia } from 'pinia';
import { START_LOCATION } from 'vue-router';
import type { AxiosResponseErrorData } from '@/infrastructure/http/types.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { installInterceptors } from '../../../../tests/support/unit/install-interceptors.ts';
import { server } from '../../../../tests/support/unit/msw-server.ts';

/** Base URL the axios instance is built against; also what the handlers below are mounted on. */
const API = 'https://api.test';

/** The key the visitor types. */
const KEY = 'ab'.repeat(32);

/** Every request that reached the server: its path and the `Authorization` it carried. */
let arrived: { path: string; authorization: string | null }[] = [];

/** Whether the server accepts the key (`false`: every request answers 401). */
let accepts = true;

beforeEach(() => {
    arrived = [];
    accepts = true;
    sessionStorage.clear();
    setActivePinia(createPinia());
    server.use(
        http.get(`${API}/*`, ({ request }) => {
            arrived.push({
                path: new URL(request.url).pathname,
                authorization: request.headers.get('authorization')
            });
            return accepts
                ? HttpResponse.json({ items: [] })
                : HttpResponse.json(
                      { errors: [{ code: 'UNAUTHORIZED', message: 'Unauthorized' }] },
                      { status: 401 }
                  );
        })
    );
});

/**
 * A fresh http plugin, interceptors and session registered, so each case starts with no key.
 */
const load = () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', API);
    return Promise.all([
        import('@/infrastructure/http'),
        import('@/infrastructure/session.ts'),
        import('@/infrastructure/analytics-consent.ts'),
        import('../session.ts'),
        import('../routes.ts')
    ]).then(([httpPlugin, shell, consent, session, routes]) => {
        shell.registerSessionCredential(session.adminKeySession);
        return installInterceptors().then(() => ({
            ...httpPlugin,
            shell,
            consent,
            session,
            routes: routes.default
        }));
    });
};

describe('the admin key as the session', () => {
    /**
     * Called directly: through the interceptor chain the step-up flow takes this 401 first and
     * waits for a prompt; `onUnauthorized` only sees it when that flow has nothing left to do
     * (the request was already stepped up, or the asker left).
     */
    it('keeps the key through a 401 that asks for a step-up', () =>
        load().then(({ shell, session }) => {
            session.signInWithKey(KEY);
            const problem = aProblem(401, [{ code: 'REAUTH_REQUIRED', message: 'Prove it again' }]);
            const error = new AxiosError<AxiosResponseErrorData>(
                'refused',
                'ERR_BAD_REQUEST',
                undefined,
                undefined,
                {
                    status: 401,
                    statusText: 'Unauthorized',
                    data: problem,
                    headers: {},
                    config: { headers: new AxiosHeaders() }
                }
            );

            return session.adminKeySession.onUnauthorized(error, problem).then(
                () => {
                    throw new Error('the step-up refusal was swallowed');
                },
                () => {
                    expect(shell.useSessionStore().isAuth).toBe(true);
                    expect(sessionStorage.getItem('app:admin-key')).toBe(JSON.stringify(KEY));
                }
            );
        }));

    it('keeps the key through a failure that is not a 401', () => {
        server.use(
            http.get(`${API}/boom`, () =>
                HttpResponse.json(
                    { errors: [{ code: 'INTERNAL_SERVER_ERROR', message: 'Boom' }] },
                    { status: 500 }
                )
            )
        );
        return load().then(({ orvalMutator, shell, session }) => {
            session.signInWithKey(KEY);
            return orvalMutator({ url: '/boom', method: 'GET' }).then(
                () => {
                    throw new Error('the failure was swallowed');
                },
                () => {
                    expect(shell.useSessionStore().isAuth).toBe(true);
                    expect(sessionStorage.getItem('app:admin-key')).toBe(JSON.stringify(KEY));
                }
            );
        });
    });

    it('sends the key as the bearer on the next request, and calls no account route', () =>
        load().then(({ orvalMutator, session }) => {
            session.signInWithKey(KEY);
            return orvalMutator({ url: '/notes', method: 'GET' }).then(() => {
                expect(arrived).toEqual([{ path: '/notes', authorization: `Bearer ${KEY}` }]);
            });
        }));

    it('sends no credential before a key is entered', () =>
        load().then(({ orvalMutator }) =>
            orvalMutator({ url: '/notes', method: 'GET' }).then(() => {
                expect(arrived).toEqual([{ path: '/notes', authorization: null }]);
            })
        ));

    it('knows who is signed in once the key is kept, from the tab alone', () =>
        load().then(({ shell, session }) => {
            session.signInWithKey(KEY);
            const store = shell.useSessionStore();

            expect(store.isAuth).toBe(true);
            expect(store.can('create', 'Note')).toBe(true);
            expect(sessionStorage.getItem('app:admin-key')).toBe(JSON.stringify(KEY));
        }));

    it('forgets a key the server refuses, and the identity it gave', () => {
        accepts = false;
        return load().then(({ orvalMutator, shell, consent, session }) => {
            session.signInWithKey(KEY);
            const syncTracker = vi.spyOn(consent.useAnalyticsConsentStore(), 'syncTracker');
            return orvalMutator({ url: '/notes', method: 'GET' }).then(
                () => {
                    throw new Error('the refused key was accepted');
                },
                () => {
                    expect(shell.useSessionStore().isAuth).toBe(false);
                    expect(sessionStorage.getItem('app:admin-key')).toBeNull();
                    expect(syncTracker).toHaveBeenCalledTimes(1);
                }
            );
        });
    });

    it('forgets the key, clears the viewer, re-syncs the trackers and opens the key screen on Logout', () =>
        load().then(({ shell, consent, session, routes }) => {
            session.signInWithKey(KEY);
            const syncTracker = vi.spyOn(consent.useAnalyticsConsentStore(), 'syncTracker');
            const logout = routes.find((route) => route.name === 'Logout')?.component;
            if (typeof logout !== 'object') throw new TypeError('the Logout record has no guard');

            // The router calls a guard with no `this`; its type says the same.
            const destination = logout.beforeRouteEnter.call(undefined, {
                ...START_LOCATION,
                params: { locale: 'en' }
            });

            expect(destination).toEqual({ name: 'Login', params: { locale: 'en' } });
            expect(sessionStorage.getItem('app:admin-key')).toBeNull();
            expect(shell.useSessionStore().viewer).toBeUndefined();
            expect(syncTracker).toHaveBeenCalledTimes(1);
        }));

    it('does not call a refusal of a typed key an expired session', () => {
        accepts = false;
        return load().then(({ orvalMutator, shell }) => {
            const expired = shell.useSessionStore().expiredSignal;
            return orvalMutator({
                url: '/admin-key',
                method: 'GET',
                headers: { Authorization: `Bearer ${KEY}` }
            }).then(
                () => {
                    throw new Error('the refused key was accepted');
                },
                () => {
                    expect(shell.useSessionStore().expiredSignal).toBe(expired);
                }
            );
        });
    });
});
