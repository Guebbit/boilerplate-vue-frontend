/**
 * @module
 * Unit tests for the note store, mocking `orvalMutator` and inspecting the raw requests the
 * store's actions send. Every canned response is run through the real contract schema first
 * (`parseOrvalFixture`), so a fixture that drifts from `openapi.yaml` fails here.
 *
 * Each `it` RETURNS its chain rather than awaiting: vitest fails a test whose returned promise
 * rejects, so the assertions inside a `.then` are as binding as awaited ones. See
 * `docs/build/unit-testing.md`.
 */
import type { ZodType } from 'zod';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

import { useNoteStore } from '../store';
import { orvalMutator } from '@/infrastructure/http';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

import * as schemas from '@api/schemas';
import { aNote } from '../../../../tests/support/unit/fixtures-notes.ts';
import { keyedWriteCases } from '../../../../tests/support/unit/keyed-write-cases.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/** A note record, the shape the mocked API returns. */
const NOTE = aNote({
    id: 'a'.repeat(24),
    userId: 'b'.repeat(24),
    updatedAt: '2026-01-01T00:00:00.000Z'
});

/**
 * The default answer of the transport: one note, validated against its contract, or an empty
 * envelope for a DELETE. Hoisted with the mock below so the factory can reach it.
 */
const { defaultAnswer } = vi.hoisted(() => ({
    defaultAnswer: {
        current: undefined as undefined | ((config: { url?: string; method?: string }) => unknown)
    }
}));

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url?: string; method?: string }) =>
        Promise.resolve(defaultAnswer.current?.(config))
    )
}));

defaultAnswer.current = (config) =>
    parseOrvalFixture(
        config.method,
        config.url,
        config.method?.toUpperCase() === 'DELETE' ? undefined : NOTE
    );

/**
 * The config handed to `orvalMutator` on its most recent call.
 */
const lastRequest = () => {
    const call = vi.mocked(orvalMutator).mock.calls.at(-1);
    if (!call) throw new Error('orvalMutator was never called');
    return call[0] as { url: string; method: string; data?: unknown; params?: { sort?: unknown } };
};

/**
 * The JSON body of the most recent request, proven against its contract schema.
 */
const lastBody = (schema: ZodType) => contractRequest(schema, lastRequest().data);

/**
 * Makes the transport answer every call with a page of `items`.
 */
const answerWithPage = (items: unknown[]) =>
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
        Promise.resolve(
            parseOrvalFixture(config.method, config.url, {
                items,
                meta: { page: 1, pageSize: 10, totalItems: items.length, totalPages: 1 }
            })
        )
    );

/** The `Idempotency-Key` header of the most recent request. */
const keyOfLastRequest = () =>
    (
        vi.mocked(orvalMutator).mock.calls.at(-1)?.[1] as
            { headers?: Record<string, string> } | undefined
    )?.headers?.['Idempotency-Key'];

describe('useNoteStore', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
        // `answerWithPage` replaces the answer for good, so every case starts from the default one.
        vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
            Promise.resolve(defaultAnswer.current?.(config))
        );
    });

    describe('search', () => {
        it('asks for the current page and fills the list', () => {
            answerWithPage([NOTE]);

            return useNoteStore()
                .watchNotesSearch()
                .search()
                .then(() => {
                    expect(lastRequest()).toMatchObject({ url: '/notes', method: 'GET' });
                    expect(useNoteStore().notesList).toEqual([NOTE]);
                });
        });

        it('sends the text, status and sort filters', () => {
            answerWithPage([]);
            const store = useNoteStore();
            store.filters.text = 'puppy';
            store.filters.status = 'published';
            store.filters.sort = '-createdAt';

            return store
                .watchNotesSearch()
                .search()
                .then(() => {
                    expect(lastRequest().params).toMatchObject({
                        text: 'puppy',
                        status: 'published',
                        sort: ['-createdAt']
                    });
                });
        });

        it('leaves a sort the API does not know out of the request', () => {
            answerWithPage([]);
            const store = useNoteStore();
            store.filters.sort = 'price';

            return store
                .watchNotesSearch()
                .search()
                .then(() => {
                    expect(lastRequest().params?.sort).toBeUndefined();
                });
        });
    });

    describe('fetchNote', () => {
        it('reads one note by id and caches it', () =>
            useNoteStore()
                .fetchNote(NOTE.id)
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: `/notes/${NOTE.id}`,
                        method: 'GET'
                    });
                    expect(useNoteStore().notes[NOTE.id]).toMatchObject({
                        title: 'A title'
                    });
                }));
    });

    describe('createNote', () => {
        it('posts the new note and caches the answer', () =>
            useNoteStore()
                .createNote({ title: 'A title', body: 'A body' })
                .then((created) => {
                    expect(lastRequest()).toMatchObject({ url: '/notes', method: 'POST' });
                    expect(lastBody(schemas.CreateNoteBody)).toEqual({
                        title: 'A title',
                        body: 'A body'
                    });
                    expect(created?.id).toBe(NOTE.id);
                    expect(useNoteStore().notes[NOTE.id]).toBeDefined();
                }));
    });

    describe('createNote, idempotently', () => {
        it('keeps the caller’s request options beside the header', () => {
            const onUploadProgress = vi.fn();

            return useNoteStore()
                .createNote({ title: 'A title', body: 'A body' }, { onUploadProgress })
                .then(() => {
                    const [, options] = vi.mocked(orvalMutator).mock.calls.at(-1) ?? [];
                    expect(options).toMatchObject({ onUploadProgress });
                    expect(keyOfLastRequest()).toBeTruthy();
                });
        });

        keyedWriteCases(() => useNoteStore().createNote({ title: 'A title', body: 'A body' }));
    });

    describe('transitionNote', () => {
        it('posts to the event’s own door and replaces the cached record with the answer', () => {
            const store = useNoteStore();
            store.addNoteRecord({ ...NOTE });
            vi.mocked(orvalMutator).mockImplementationOnce(
                (config: { url?: string; method?: string }) =>
                    Promise.resolve(
                        parseOrvalFixture(config.method, config.url, {
                            ...NOTE,
                            status: 'published',
                            actions: {
                                publish: false,
                                archive: true,
                                unarchive: false,
                                update: true,
                                delete: true
                            }
                        })
                    )
            );

            return store.transitionNote(NOTE.id, 'publish').then(() => {
                expect(lastRequest()).toMatchObject({
                    url: `/notes/${NOTE.id}/publish`,
                    method: 'POST'
                });
                expect(store.notes[NOTE.id]?.status).toBe('published');
                expect(store.notes[NOTE.id]?.actions?.archive).toBe(true);
            });
        });
    });

    describe('updateNote', () => {
        it('merges with a PATCH, never a PUT, so an omitted field stays as it is', () => {
            const store = useNoteStore();
            store.addNoteRecord({ ...NOTE });

            return store.updateNote(NOTE.id, { title: 'Renamed' }).then(() => {
                expect(lastRequest()).toMatchObject({
                    url: `/notes/${NOTE.id}`,
                    method: 'PATCH'
                });
                expect(lastBody(schemas.UpdateNoteByIdBody)).toEqual({ title: 'Renamed' });
            });
        });
    });

    describe('deleteNote', () => {
        it('calls the delete endpoint with the id', () =>
            useNoteStore()
                .deleteNote(NOTE.id)
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: `/notes/${NOTE.id}`,
                        method: 'DELETE'
                    });
                }));

        it('takes a 404 for a note that cannot be read either as gone', () => {
            // A DELETE the browser sent twice: the first removed the note.
            const store = useNoteStore();
            store.addNoteRecord({ ...NOTE });
            vi.mocked(orvalMutator)
                .mockRejectedValueOnce(aProblem(404, []))
                .mockRejectedValueOnce(aProblem(404, []));

            return store.deleteNote(NOTE.id).then(() => {
                expect(lastRequest()).toMatchObject({ url: `/notes/${NOTE.id}`, method: 'GET' });
                expect(store.getNote(NOTE.id)).toBeUndefined();
            });
        });

        it('rejects with the refusal when the second read fails for another reason', () => {
            const store = useNoteStore();
            store.addNoteRecord({ ...NOTE });
            const refusal = aProblem(404, []);
            vi.mocked(orvalMutator)
                .mockRejectedValueOnce(refusal)
                .mockRejectedValueOnce(aProblem(500, []));

            return expect(store.deleteNote(NOTE.id))
                .rejects.toBe(refusal)
                .then(() => {
                    expect(store.getNote(NOTE.id)).toEqual(NOTE);
                });
        });

        it.each([
            ['the note can still be read: the caller may not delete it', 404],
            ['the server refuses', 403]
        ])('rejects with the refusal when %s', (_case, status) => {
            const store = useNoteStore();
            store.addNoteRecord({ ...NOTE });
            const refusal = aProblem(status, []);
            vi.mocked(orvalMutator).mockRejectedValueOnce(refusal);

            return expect(store.deleteNote(NOTE.id))
                .rejects.toBe(refusal)
                .then(() => {
                    expect(store.getNote(NOTE.id)).toEqual(NOTE);
                });
        });
    });

    describe('setCover', () => {
        it('sends the image as multipart to the cover route', () => {
            const image = new File(['x'], 'cover.png', { type: 'image/png' });

            return useNoteStore()
                .setCover(NOTE.id, image)
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: `/notes/${NOTE.id}/cover`,
                        method: 'PUT'
                    });
                    expect(lastRequest().data).toBeInstanceOf(FormData);
                });
        });

        it('replaces the cached note with the one the server answers with', () => {
            const store = useNoteStore();
            store.addNoteRecord({ ...NOTE });
            vi.mocked(orvalMutator).mockImplementationOnce(
                (config: { url?: string; method?: string }) =>
                    Promise.resolve(
                        parseOrvalFixture(config.method, config.url, {
                            ...NOTE,
                            imageUrl: '/images/a.png'
                        })
                    )
            );

            return store
                .setCover(NOTE.id, new File(['x'], 'cover.png', { type: 'image/png' }))
                .then(() => {
                    expect(store.notes[NOTE.id]?.imageUrl).toBe('/images/a.png');
                });
        });
    });

    describe('fetchPublished', () => {
        it('reads through the item route and returns the note', () =>
            useNoteStore()
                .fetchPublished(NOTE.id)
                .then((found) => {
                    expect(lastRequest()).toMatchObject({
                        url: `/notes/${NOTE.id}`,
                        method: 'GET'
                    });
                    expect(found?.title).toBe('A title');
                }));

        it('keeps the answer out of the signed-in cache', () =>
            useNoteStore()
                .fetchPublished(NOTE.id)
                .then(() => {
                    expect(useNoteStore().notes[NOTE.id]).toBeUndefined();
                }));
    });
});
