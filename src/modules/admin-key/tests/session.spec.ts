/**
 * @module
 * The admin key as the session, through the real interceptor chain against a real HTTP server
 * (MSW's node interceptor): what arrives is the bearer, no account call is made, and a refused key
 * is forgotten.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { createPinia, setActivePinia } from 'pinia';
import { installInterceptors } from '../../../../tests/support/unit/install-interceptors.ts';
import { server } from '../../../../tests/support/unit/msw-server.ts';

/** Base URL the axios instance is built against; also what the handlers below are mounted on. */
const API = 'http://api.test';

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
        import('../session.ts')
    ]).then(([httpPlugin, shell, session]) => {
        shell.registerSessionCredential(session.adminKeySession);
        return installInterceptors().then(() => ({ ...httpPlugin, shell, session }));
    });
};

describe('the admin key as the session', () => {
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
        return load().then(({ orvalMutator, shell, session }) => {
            session.signInWithKey(KEY);
            return orvalMutator({ url: '/notes', method: 'GET' }).then(
                () => {
                    throw new Error('the refused key was accepted');
                },
                () => {
                    expect(shell.useSessionStore().isAuth).toBe(false);
                    expect(sessionStorage.getItem('app:admin-key')).toBeNull();
                }
            );
        });
    });
});
