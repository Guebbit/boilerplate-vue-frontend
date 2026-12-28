/**
 * @module
 * Unit tests for the connected-providers store: the list, and removing one reloads it. Mocks only
 * the transport, keyed by request URL, same pattern as `sessions.spec.ts`.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';

import { startProviderLink, useAccountOAuthLinksStore } from '../stores/oauth-links.ts';
import { orvalMutator } from '@/infrastructure/http';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/**
 * Responses per endpoint, consulted by the mocked transport below and reset in `beforeEach`.
 */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
    })
}));

/**
 * Every request the transport saw, as `METHOD url`, in order.
 */
const requests = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.map(
            (call) =>
                `${(call[0] as { method: string }).method} ${(call[0] as { url: string }).url}`
        );

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    responses = {
        'GET /account': accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com',
            role: 'customer'
        }),
        'GET /account/oauth/links': {
            links: [{ provider: 'google', connectedAt: '2026-01-01T00:00:00.000Z' }]
        },
        'DELETE /account/oauth/links/google': { links: [] },
        'POST /account/oauth/links/google': {
            authorizeUrl: 'https://accounts.example/consent?state=x'
        }
    };
});

describe('useAccountOAuthLinksStore', () => {
    it('fetchLinks keeps the providers and when each was connected', () => {
        const store = useAccountOAuthLinksStore();

        return store.fetchLinks().then(() => {
            expect(store.links).toEqual([
                { provider: 'google', connectedAt: '2026-01-01T00:00:00.000Z' }
            ]);
        });
    });

    it('unlinkProvider deletes the one link, keeps the links the answer carries and reads the profile again', () => {
        const store = useAccountOAuthLinksStore();

        return store
            .fetchLinks()
            .then(() => store.unlinkProvider('google'))
            .then(() => {
                /**
                 * The list is not read again; the profile is, since the write changed the user record
                 * and dropped the tag held for `/account`.
                 */
                expect(requests()).toEqual([
                    'GET /account/oauth/links',
                    'DELETE /account/oauth/links/google',
                    'GET /account'
                ]);
                expect(store.links).toEqual([]);
            });
    });
});

describe('startProviderLink', () => {
    it('posts to the provider and answers the consent URL, carrying where to land', async () => {
        const url = await startProviderLink('google', { continueTo: '/en/profile', locale: 'it' });

        expect(url).toBe('https://accounts.example/consent?state=x');
        const call = vi
            .mocked(orvalMutator)
            .mock.calls.find(
                ([config]) => (config as { method: string }).method === 'POST'
            )?.[0] as {
            url: string;
            params: Record<string, string>;
        };
        expect(call.url).toBe('/account/oauth/links/google');
        expect(call.params).toEqual({ continue: '/en/profile', locale: 'it' });
    });

    it('is an error when the server answers no URL', async () => {
        responses['POST /account/oauth/links/google'] = {};
        vi.mocked(orvalMutator).mockImplementationOnce(() => Promise.resolve({}));

        await expect(startProviderLink('google')).rejects.toThrow('no consent URL');
    });
});

/** A signed-in person, by id. */
const person = (id: string) => asStub<SessionViewer>({ id, email: `${id}@x.y` });

/** The links answer carrying one provider. */
const linksOf = (provider: string) =>
    parseOrvalFixture('GET', '/account/oauth/links', {
        links: [{ provider, connectedAt: '2026-01-01T00:00:00.000Z' }]
    });

describe('the connected providers of the person who left', () => {
    it("forgets the previous person's links when they leave, and keeps them on a refresh", () => {
        const store = useAccountOAuthLinksStore();
        useSessionStore().setViewer(person('a'));

        return store
            .fetchLinks()
            .then(() => {
                useSessionStore().setViewer(asStub<SessionViewer>({ id: 'a', email: 'new@x.y' }));
                return nextTick();
            })
            .then(() => {
                expect(store.links).toHaveLength(1);
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                expect(store.links).toEqual([]);
            });
    });

    it('keeps the newer read when the older one lands last', () => {
        const older = Promise.withResolvers<unknown>();
        const newer = Promise.withResolvers<unknown>();
        vi.mocked(orvalMutator)
            .mockImplementationOnce(() => older.promise)
            .mockImplementationOnce(() => newer.promise);
        const store = useAccountOAuthLinksStore();

        const reads = Promise.all([store.fetchLinks(), store.fetchLinks()]);
        newer.resolve(linksOf('github'));
        older.resolve(linksOf('google'));

        return reads.then(() => {
            expect(store.links.map(({ provider }) => provider)).toEqual(['github']);
        });
    });

    it('keeps an unlink answer still on the wire for the previous person out of the next list', () => {
        const late = Promise.withResolvers<unknown>();
        vi.mocked(orvalMutator).mockImplementationOnce(() => late.promise);
        const store = useAccountOAuthLinksStore();
        useSessionStore().setViewer(person('a'));

        const unlink = store.unlinkProvider('google');

        return flushPromises()
            .then(() => {
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                late.resolve(linksOf('of-a'));
                return unlink;
            })
            .then(() => {
                expect(store.links).toEqual([]);
            });
    });
});

/** The problem a delete of something gone is answered with. */
const GONE = aProblem(404, [{ code: 'NOT_FOUND', message: 'Not found' }]);

/**
 * Every write is answered 404; a `GET` then answers `read`, or fails with it when it is itself a
 * problem.
 */
const refusesGone = (read: unknown) =>
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
        if (config.method?.toUpperCase() !== 'GET')
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
            return Promise.reject(GONE);
        return read instanceof Object && 'status' in read
            ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- as above
              Promise.reject(read)
            : Promise.resolve(parseOrvalFixture(config.method, config.url, read));
    });

/** A read that answers nothing usable. */
const DOWN = aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]);

describe('useAccountOAuthLinksStore, disconnecting twice', () => {
    it('is done when the provider is no longer linked', () => {
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            config.method === 'DELETE'
                ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
                  Promise.reject(GONE)
                : Promise.resolve(
                      parseOrvalFixture(config.method, config.url, responses[`GET ${config.url}`])
                  )
        );
        responses['GET /account/oauth/links'] = { links: [] };
        const store = useAccountOAuthLinksStore();
        return store.unlinkProvider('google').then((left) => {
            expect(left).toEqual([]);
            expect(store.links).toEqual([]);
        });
    });

    it('is refused while the provider is still linked, or the list cannot be read', () => {
        refusesGone(responses['GET /account/oauth/links']);
        const store = useAccountOAuthLinksStore();
        return expect(store.unlinkProvider('google'))
            .rejects.toBe(GONE)
            .then(() => {
                refusesGone(DOWN);
                return expect(store.unlinkProvider('google')).rejects.toBe(GONE);
            });
    });
});
