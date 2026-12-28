/**
 * @module
 * In any module: the Pinia store holds the domain's state and every call it makes to the generated
 * client. `useStructureCrudApi` declares the resource; hand-written actions cover what does not fit.
 * Here: the status door, the cover, the public read, and a create that is safe to retry.
 * @see docs/understand/state-and-routing.md
 */
import { defineStore } from 'pinia';
import { useStructureCrudApi } from '@guebbit/vue-toolkit';
import type { AxiosRequestConfig } from 'axios';
import { queryClient } from '@/infrastructure/query-client.ts';
import { sendKeyed, useIdempotencyKey } from '@/infrastructure/http/idempotency.ts';
import { sortTokensOf } from '@/infrastructure/utils/sort.ts';
import { absentIs, rethrowUnlessAbsent } from '@/infrastructure/utils/errors.ts';
import {
    listNotes,
    getNoteById,
    createNote as apiCreateNote,
    updateNoteById,
    deleteNoteById,
    replaceNoteCover,
    publishNote,
    archiveNote,
    unarchiveNote,
    NoteSortItem
} from '@api';
import type { CreateNoteRequest, Note, NoteStatus, UpdateNoteRequest } from '@types';

/**
 * The lifecycle events a note has, each its own door on the server
 * (`POST /notes/{id}/<event>`). The server says which are open through `Note.actions`.
 */
export type NoteEvent = 'publish' | 'archive' | 'unarchive';

/** The generated call behind each event. */
const EVENT_DOORS = {
    publish: publishNote,
    archive: archiveNote,
    unarchive: unarchiveNote
} as const;

/**
 * Search criteria for the list, i.e. everything but pagination (which the toolkit's search state
 * owns). `sort` is the API's JSON:API grammar as one CSV, the form a URL holds.
 */
export interface NoteFilters {
    text?: string;
    status?: NoteStatus;
    sort?: string;
}

/**
 * Notes: list, read, create, edit, delete, plus the cover image and the public read.
 *
 * See the users store for the shape this follows: one `defineStore`, `useStructureCrudApi` for the
 * generic reads and writes, hand-written actions beside it for whatever does not fit.
 */
export const useNoteStore = defineStore('note', () => {
    /**
     * Record cache, list and pagination state, and the CRUD actions, generated from the type
     * parameters (entity, id, filters, create body, update body) and the calls below.
     * `resourceKey` is what the layout's loading indicator and the query cache know it by.
     */
    const {
        itemDictionary: notes,
        itemList: notesList,
        getRecord: getNote,
        addRecord: addNoteRecord,
        editRecord: editNoteRecord,
        selectedIdentifier: selectedNoteId,
        selectedRecord: currentNote,

        filters,
        loading,
        pageCurrent,
        pageSize,
        pageTotal,
        totalItems,
        pageItemList,
        isPlaceholder,

        fetchOne: fetchNote,
        watchOne: watchNote,
        watchList: watchNotesSearch,
        createOne,
        updateOne: updateNote,
        deleteOne: deleteNote,
        fetchAny
    } = useStructureCrudApi<
        Note,
        string,
        NoteFilters,
        CreateNoteRequest,
        UpdateNoteRequest,
        AxiosRequestConfig
    >(
        {
            search: (searchFilters, page, size) =>
                listNotes({
                    page,
                    pageSize: size,
                    text: searchFilters.text,
                    status: searchFilters.status,
                    sort: sortTokensOf(searchFilters.sort, NoteSortItem)
                }).then((response) => ({
                    items: response.items,
                    totalItems: response.meta.totalItems
                })),

            get: (id) => getNoteById(id),

            create: (data, options) => apiCreateNote(data, options),

            // PATCH: the edit form sends the fields it holds, and an omitted one stays as it is.
            update: (id, data = {}, options) => updateNoteById(id, data, options),

            // A 404 is a note already gone (a press the browser sent twice), unless it can still
            // be read: the API answers 404 to a caller who may not delete it, too.
            remove: (id) =>
                deleteNoteById(id).catch((error: unknown) => {
                    rethrowUnlessAbsent(error, 404);
                    return getNoteById(id).then(
                        () => {
                            throw error;
                        },
                        (readError: unknown) => {
                            if (!absentIs(readError, 404)) throw error;
                        }
                    );
                })
        },
        { resourceKey: 'note', queryClient }
    );

    /**
     * `Idempotency-Key` for `createNote`: a lost connection or `IDEMPOTENCY_IN_FLIGHT` resends the
     * SAME key, so a lost response never creates two drafts; any answer, a 5xx included, mints a
     * fresh one.
     */
    const createIdempotencyKey = useIdempotencyKey();

    /**
     * Creates a draft, safe to retry. Wraps the generic `createOne` rather than replacing it, so
     * the record still lands in the cache; the key rides in the request options.
     *
     * @param data - Title and body.
     * @param options - Request options; the idempotency key is added to them.
     * @returns The created note.
     */
    const createNote = (data: CreateNoteRequest, options?: AxiosRequestConfig) =>
        sendKeyed(
            createIdempotencyKey,
            (keyed) => createOne(data, { requestOptions: keyed }),
            options
        );

    /**
     * Applies a lifecycle event to a note through its own door, and replaces the cached record
     * with the answer (which carries the new `actions`).
     *
     * @param id - The note to move.
     * @param event - The event to apply.
     * @returns The moved note.
     */
    const transitionNote = (id: string, event: NoteEvent) =>
        fetchAny(() =>
            EVENT_DOORS[event](id).then((moved) => {
                editNoteRecord(moved, id);
                return moved;
            })
        );

    /**
     * Sets a note's cover image. Hand-written rather than the generic `updateOne`: the cover
     * is its own multipart route, not a field of the JSON body, and its answer is the whole
     * note, which replaces the cached record.
     *
     * @param id - The note to change.
     * @param imageUpload - The picked image.
     * @param options - Request options, e.g. the upload-progress tracker's.
     * @returns The note with its new cover.
     */
    const setCover = (id: string, imageUpload: File, options?: AxiosRequestConfig) =>
        fetchAny(() =>
            replaceNoteCover(id, { imageUpload }, options).then((updated) => {
                editNoteRecord(updated, id);
                return updated;
            })
        );

    /**
     * Reads one note for the public screen through the caller-scoped `GET /notes/{id}` (a
     * published one is anyone's, no session needed). Not cached with the signed-in records: a
     * stranger's read and an owner's list are different answers.
     *
     * @param id - The note to read.
     * @returns The published note.
     */
    const fetchPublished = (id: string) => fetchAny(() => getNoteById(id));

    return {
        notes,
        notesList,
        getNote,
        addNoteRecord,
        selectedNoteId,
        currentNote,

        filters,
        loading,
        pageCurrent,
        pageSize,
        pageTotal,
        totalItems,
        pageItemList,
        isPlaceholder,

        fetchNote,
        watchNote,
        watchNotesSearch,
        createNote,
        updateNote,
        deleteNote,
        transitionNote,
        setCover,
        fetchPublished
    };
});
