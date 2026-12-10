// requires-module: notes, users
/**
 * @module
 * `forgetQueriesOnViewerChange`: when the signed-in person leaves or is replaced, the query cache
 * of every module is emptied (a watcher still mounted is emptied in place, never detached), nothing
 * is asked for a page the new visitor may not be on, and a write still running is left to finish.
 *
 * The real notes and users stores, the shared `queryClient`; only the transport is mocked, and it
 * answers with the rows of whoever is signed in when the request arrives.
 */
import { effectScope, nextTick, ref, watch } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { useStructureRestApi } from '@guebbit/vue-toolkit';
import { forgetQueriesOnViewerChange } from '@/app/forget-viewer-queries.ts';
import { orvalMutator } from '@/infrastructure/http';
import { knownEtag, onEtagResponse } from '@/infrastructure/http/etag.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { useNoteStore } from '@/modules/notes';
import { useUsersStore } from '@/modules/users';
import { aUser } from '../../support/unit/fixtures-users.ts';
import { aProblem } from '../../support/unit/fixtures.ts';
import { signInForTest, signOutForTest } from '../../support/unit/fake-session.ts';
import { aNote } from '../../support/unit/fixtures-notes.ts';
import { parseOrvalFixture } from '../../support/unit/orval-fixture-schema.ts';
import { asStub } from '../../support/stub.ts';
import { wireModulesIntoCore } from '../../support/unit/wire-modules.ts';

wireModulesIntoCore();

vi.mock('@/infrastructure/http', () => ({ orvalMutator: vi.fn() }));

/**
 * One note, shaped as the API answers it. The id is the viewer's first letter repeated, as long as
 * a real one and within the contract's 64-character limit even for `guest`.
 */
const noteOf = (viewer: string) => {
    const id = viewer.slice(0, 1).repeat(24);
    return aNote({ id, title: `${viewer} row`, userId: id, updatedAt: '2026-01-01T00:00:00.000Z' });
};

/** What each watched list is read through, and what its rows are called. */
const LISTS = [
    {
        name: 'notes',
        url: '/notes',
        row: (viewer: string) => noteOf(viewer),
        watch: () => useNoteStore().watchNotesSearch(),
        titles: () => useNoteStore().pageItemList.map(({ title }) => title)
    },
    {
        name: 'users',
        url: '/users/search',
        row: (viewer: string) => aUser({ id: viewer.repeat(24), username: `${viewer} row` }),
        watch: () => useUsersStore().watchSearchUsers(),
        titles: () => useUsersStore().pageItemList.map(({ username }) => username)
    }
];

/** The route the stub router reports: a private page, or a public one. */
const route = ref<{ meta: { access?: 'auth' } }>({ meta: {} });

/**
 * Makes the transport answer a list with the rows of whoever is signed in at the moment the
 * request arrives, and anything else with that person's note.
 */
const answerAsViewer = () =>
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
        const viewer = useSessionStore().viewer?.id.slice(0, 1) ?? 'guest';
        const list = LISTS.find(({ url }) => url === config.url);
        return Promise.resolve(
            list
                ? parseOrvalFixture(config.method, config.url, {
                      items: [list.row(viewer)],
                      meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 }
                  })
                : parseOrvalFixture(config.method, config.url, noteOf(viewer))
        );
    });

/** How many times the transport saw a `GET` of this path. */
const reads = (url: string) =>
    vi.mocked(orvalMutator).mock.calls.filter(([config]) => config.url === url).length;

/** Signs a person in: the credential, then the viewer (what the real login does). */
const signInAs = (letter: string) => {
    signInForTest();
    useSessionStore().setViewer(
        asStub<SessionViewer>({ id: letter.repeat(24), email: `${letter}@x.y` })
    );
};

/**
 * The toolkit's `fetchAny` for a throwaway resource: the door every store's write goes through.
 */
const probe = () => useStructureRestApi({ resourceKey: 'probe', queryClient }).fetchAny;

describe('forgetQueriesOnViewerChange', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
        signOutForTest();
        route.value = { meta: {} };
        answerAsViewer();
        forgetQueriesOnViewerChange(asStub({ currentRoute: route }));
    });

    describe.each(LISTS)('$name', (list) => {
        it("never shows the previous person's rows, and asks again for the next one", async () => {
            signInAs('a');
            const first = effectScope();
            first.run(() => list.watch());
            await flushPromises();
            expect(list.titles()).toEqual(['a row']);
            first.stop();

            signOutForTest();
            signInAs('b');
            const seen: string[][] = [];
            const before = reads(list.url);
            const second = effectScope();
            second.run(() => {
                watch(list.titles, (titles) => seen.push(titles), { flush: 'sync' });
                list.watch();
            });
            await flushPromises();

            expect(list.titles()).toEqual(['b row']);
            expect(seen.flat()).not.toContain('a row');
            expect(reads(list.url)).toBe(before + 1);
            second.stop();
        });
    });

    it('asks again for a record the previous person read', async () => {
        signInAs('a');
        const store = useNoteStore();
        await store.fetchNote('a'.repeat(24));
        expect(reads(`/notes/${'a'.repeat(24)}`)).toBe(1);

        signOutForTest();
        signInAs('b');
        await store.fetchNote('a'.repeat(24));

        expect(reads(`/notes/${'a'.repeat(24)}`)).toBe(2);
    });

    it('empties a watcher left mounted on a private page and asks nothing for it', async () => {
        route.value = { meta: { access: 'auth' } };
        signInAs('a');
        const scope = effectScope();
        const handle = scope.run(() => useNoteStore().watchNotesSearch());
        await flushPromises();
        expect(useNoteStore().pageItemList).toHaveLength(1);
        const before = reads('/notes');

        signOutForTest();
        await flushPromises();

        expect(useNoteStore().pageItemList).toHaveLength(0);
        expect(handle?.error.value).toBeNull();
        expect(reads('/notes')).toBe(before);
        scope.stop();
    });

    it('keeps that watcher alive: the next person on the page is asked once and sees their rows', async () => {
        route.value = { meta: { access: 'auth' } };
        signInAs('a');
        const scope = effectScope();
        scope.run(() => useNoteStore().watchNotesSearch());
        await flushPromises();
        const before = reads('/notes');

        signInAs('b');
        await flushPromises();

        expect(reads('/notes')).toBe(before + 1);
        expect(useNoteStore().pageItemList.map(({ title }) => title)).toEqual(['b row']);
        scope.stop();
    });

    it('asks a watcher on a public page exactly once after a sign-out', async () => {
        signInAs('a');
        const scope = effectScope();
        scope.run(() => useNoteStore().watchNotesSearch());
        await flushPromises();
        const before = reads('/notes');

        signOutForTest();
        await flushPromises();

        expect(reads('/notes')).toBe(before + 1);
        scope.stop();
    });

    it("keeps an answer still on the wire for the previous person out of the next one's rows", async () => {
        const late = Promise.withResolvers<unknown>();
        signInAs('a');
        vi.mocked(orvalMutator).mockImplementation(() => late.promise);
        const store = useNoteStore();
        const read = store.watchNotesSearch().search();
        await nextTick();

        signOutForTest();
        answerAsViewer();
        late.resolve(
            parseOrvalFixture('GET', '/notes', {
                items: [noteOf('a')],
                meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 }
            })
        );
        await read.catch(() => undefined);
        await flushPromises();

        expect(store.notesList.map(({ title }) => title)).not.toContain('a row');
    });

    describe.each([
        ['unkeyed', undefined],
        ['keyed', { key: ['write', 'a'], forced: true }]
    ])('a %s write whose own call ends the session', (_name, options) => {
        it('still rejects with its own failure', async () => {
            signInAs('a');
            const failure = new Error('refused');

            await expect(
                probe()(() => {
                    signOutForTest();
                    return Promise.reject(failure);
                }, options)
            ).rejects.toBe(failure);
            expect(queryClient.getQueryCache().findAll({ queryKey: ['probe'] })).toHaveLength(0);
        });

        it('hands its answer over, and a keyed one leaves no entry behind', async () => {
            signInAs('a');

            const answer = await probe()(() => {
                signOutForTest();
                return Promise.resolve('done');
            }, options);
            await flushPromises();

            expect(answer).toBe('done');
            expect(queryClient.getQueryCache().findAll({ queryKey: ['probe'] })).toHaveLength(0);
        });
    });

    it('leaves a guest’s cache, running read and failed watcher alone at the first sign-in', async () => {
        const store = useNoteStore();
        await store.fetchNote('g'.repeat(24));
        // A watcher on a public page whose read was refused: no data, idle, still mounted.
        const base = vi.mocked(orvalMutator).getMockImplementation();
        vi.mocked(orvalMutator).mockImplementation((config, options) =>
            config.url === '/notes'
                ? Promise.reject(
                      Object.assign(
                          new Error('refused'),
                          aProblem(500, [{ code: 'BOOM', message: 'refused' }])
                      )
                  )
                : (base?.(config, options) ?? Promise.reject(new Error('no transport')))
        );
        const scope = effectScope();
        scope.run(() => store.watchNotesSearch());
        await flushPromises();
        const running = Promise.withResolvers<string>();
        const pending = probe()(() => running.promise);
        const cached = queryClient.getQueryCache().getAll().length;
        const sent = vi.mocked(orvalMutator).mock.calls.length;

        signInAs('a');
        await flushPromises();

        expect(queryClient.getQueryCache().getAll()).toHaveLength(cached);
        expect(vi.mocked(orvalMutator).mock.calls).toHaveLength(sent);
        running.resolve('its own answer');
        await expect(pending).resolves.toBe('its own answer');
        expect(vi.mocked(orvalMutator).mock.calls).toHaveLength(sent);
        scope.stop();
    });

    it('empties once and asks once when a person signs out and the same person signs in again', async () => {
        signInAs('a');
        const seen: string[][] = [];
        const scope = effectScope();
        scope.run(() => {
            watch(
                () => useNoteStore().pageItemList.map(({ title }) => title),
                (titles) => seen.push(titles),
                { flush: 'sync' }
            );
            useNoteStore().watchNotesSearch();
        });
        await flushPromises();
        const before = reads('/notes');
        seen.length = 0;

        signOutForTest();
        await flushPromises();
        signInAs('a');
        await flushPromises();

        expect(seen.filter((titles) => titles.length === 0)).toHaveLength(1);
        expect(reads('/notes')).toBe(before + 1);
        scope.stop();
    });

    it('drops nothing and sends nothing when the same person’s record is refreshed', async () => {
        const store = useNoteStore();
        signInAs('a');
        await store.fetchNote('a'.repeat(24));
        const cached = queryClient.getQueryCache().getAll().length;
        const sent = vi.mocked(orvalMutator).mock.calls.length;

        useSessionStore().setViewer(
            asStub<SessionViewer>({ id: 'a'.repeat(24), email: 'new@x.y', username: 'renamed' })
        );
        await flushPromises();

        expect(queryClient.getQueryCache().getAll()).toHaveLength(cached);
        expect(vi.mocked(orvalMutator).mock.calls).toHaveLength(sent);
    });

    it('forgets the record versions the previous person held', () => {
        signInAs('a');
        onEtagResponse(
            asStub({
                config: { method: 'get', url: '/account' },
                headers: { etag: '"v1"' }
            })
        );
        expect(knownEtag('/account')).toBe('"v1"');

        signInAs('b');

        expect(knownEtag('/account')).toBeUndefined();
    });
});
