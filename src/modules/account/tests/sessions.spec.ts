/**
 * @module
 * Unit tests for the device-sessions store — the list, and revoking one entry — mocking only the
 * transport and keying answers by request URL, same pattern as `profile.spec.ts`.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';

import { useAccountSessionsStore } from '../stores/sessions.ts';
import { orvalMutator } from '@/infrastructure/http';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';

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
 * One session as the list answers it: the current device, with the dates the contract requires.
 *
 * @param id - the session's id
 */
const aSession = (id: string) => ({
    id,
    current: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    expiration: '2026-02-01T00:00:00.000Z'
});

/**
 * Every request URL handed to the transport, in order.
 */
const requestedUrls = () =>
    vi.mocked(orvalMutator).mock.calls.map((call) => (call[0] as { url: string }).url);

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    responses = {
        'GET /account/sessions': { sessions: [aSession('s1')] },
        'DELETE /account/sessions/s1': undefined
    };
});

describe('useAccountSessionsStore', () => {
    it('revokeSession reloads the list it changed', () => {
        const store = useAccountSessionsStore();
        return store
            .fetchSessions()
            .then(() => store.revokeSession('s1'))
            .then(() => {
                expect(requestedUrls().slice(-3)).toEqual([
                    '/account/sessions',
                    '/account/sessions/s1',
                    '/account/sessions'
                ]);
                expect(store.sessions.map(({ id }) => id)).toEqual(['s1']);
            });
    });

    it('revokeSession of the caller’s own session does not reload: its cookies are already gone', () => {
        const store = useAccountSessionsStore();
        return store
            .fetchSessions()
            .then(() => store.revokeSession('s1', { current: true }))
            .then(() => {
                expect(requestedUrls().slice(-2)).toEqual([
                    '/account/sessions',
                    '/account/sessions/s1'
                ]);
            });
    });
});

/** A signed-in person, by id. */
const person = (id: string) => asStub<SessionViewer>({ id, email: `${id}@x.y` });

/** The list answer carrying one session of this id. */
const listOf = (id: string) =>
    parseOrvalFixture('GET', '/account/sessions', { sessions: [aSession(id)] });

describe('the sessions of the person who left', () => {
    it("forgets the previous person's sessions when they leave, and keeps them on a refresh", () => {
        const store = useAccountSessionsStore();
        useSessionStore().setViewer(person('a'));

        return store
            .fetchSessions()
            .then(() => {
                useSessionStore().setViewer(asStub<SessionViewer>({ id: 'a', email: 'new@x.y' }));
                return nextTick();
            })
            .then(() => {
                expect(store.sessions).toHaveLength(1);
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                expect(store.sessions).toEqual([]);
            });
    });

    it('keeps the newer read when the older one lands last', () => {
        const older = Promise.withResolvers<unknown>();
        const newer = Promise.withResolvers<unknown>();
        vi.mocked(orvalMutator)
            .mockImplementationOnce(() => older.promise)
            .mockImplementationOnce(() => newer.promise);
        const store = useAccountSessionsStore();

        const reads = Promise.all([store.fetchSessions(), store.fetchSessions()]);
        newer.resolve(listOf('newer'));
        older.resolve(listOf('older'));

        return reads.then(() => {
            expect(store.sessions.map(({ id }) => id)).toEqual(['newer']);
        });
    });

    it("keeps a read still on the wire for the previous person out of the next person's list", () => {
        const late = Promise.withResolvers<unknown>();
        vi.mocked(orvalMutator).mockImplementationOnce(() => late.promise);
        const store = useAccountSessionsStore();
        useSessionStore().setViewer(person('a'));

        const read = store.fetchSessions();

        return flushPromises()
            .then(() => {
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                late.resolve(listOf('of-a'));
                return read;
            })
            .then(() => {
                expect(store.sessions).toEqual([]);
            });
    });
});
