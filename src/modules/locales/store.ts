/**
 * @module
 * Pinia store split into two halves behind one `defineStore` setup function: languages
 * (read the manifest or one language, write through explicit wrappers that fold the answer in) and one
 * language's entries (the ordinary toolkit-driven paginated CRUD resource, via
 * `useStructureCrudApi`).
 */
import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useStructureCrudApi } from '@guebbit/vue-toolkit';
import {
    listLocales,
    getLocale,
    getLocaleEntry,
    getLocaleDictionary,
    listLocaleApps,
    createLocale,
    updateLocale as apiUpdateLocale,
    activateLocale,
    deactivateLocale,
    deleteLocale,
    listLocaleEntries,
    listAppLocaleEntries,
    createLocaleEntry,
    replaceLocaleEntry,
    deleteLocaleEntry,
    replaceLocaleEntries,
    updateLocaleEntries,
    getEntityTranslations,
    updateEntityTranslations as apiUpdateEntityTranslations,
    LocaleAppKind
} from '@api';
import type {
    Language,
    LocaleEntry,
    LocaleAppDescriptor,
    CreateLocaleRequest,
    UpdateLocaleRequest,
    CreateLocaleEntryRequest,
    LocaleImportResult,
    EntityTranslations,
    UpdateEntityTranslationsRequest
} from '@types';
import { flattenDictionary, type DictionaryRow } from './dictionaries.ts';
import { loadBundledDictionary, type TranslationDictionaries } from '@/i18n';
import { localeApp } from '@/infrastructure/locale-overrides.ts';
import { queryClient as sharedQueryClient } from '@/infrastructure/query-client.ts';
import { forgetEtag } from '@/infrastructure/http/etag.ts';
import { orAlreadyDone, orAlreadyGone } from '@/infrastructure/utils/already-done.ts';
import { hasErrorCode, isPreconditionFailed } from '@/infrastructure/utils/errors.ts';
import { ERROR_CODES } from '@api/error-codes';

/**
 * Search criteria for one language's entries.
 *
 * `tag` is in here rather than in a separate ref ON PURPOSE: the toolkit keys its search cache on
 * the filters object, so a tag outside it would let two languages with the same text filter serve
 * each other's cached pages. Inside it, switching language is just another filter change.
 */
export interface LocaleEntriesFilters {
    tag?: string;
    text?: string;
    app?: string;
}

/**
 * The API's OWN deployed dictionary for one language, flattened to dotted keys — tier 1.
 *
 * What a backend-app entry OVERRIDES, so the dictionary board can show the deployed text
 * under an empty cell: a translator deciding whether to override a string needs to see the
 * string. Never merged into anything — it is the backend's keyspace, read here only to be
 * displayed beside the rows that shadow it.
 *
 * Resolves with an empty dictionary for a language the API has no file for (404) — a
 * dynamic-only language is the normal case for a freshly added one, not an error.
 *
 * @param tag - Which language.
 * @returns A promise resolving with `key → deployed value`.
 */
const fetchApiDictionary = (tag: string): Promise<Record<string, string>> =>
    getLocaleDictionary(tag)
        .then((response) =>
            Object.fromEntries(
                flattenDictionary(response.messages as TranslationDictionaries).map(
                    ({ key, value }) => [key, value]
                )
            )
        )
        .catch(() => ({}));

/**
 * This frontend's BUNDLED dictionary for one language, flattened — what an entry of its own app
 * overrides. Empty for a language this build does not ship. Never rejects.
 *
 * @param tag - Which language.
 * @returns A promise resolving with `key → bundled value`.
 */
const fetchBundledDictionary = (tag: string): Promise<Record<string, string>> =>
    loadBundledDictionary(tag).then((dictionary) =>
        Object.fromEntries(flattenDictionary(dictionary).map(({ key, value }) => [key, value]))
    );

/**
 * One page of a language's entries: one app's slice when an app is picked, every app's
 * otherwise. Two routes, because the API keeps the app in the path rather than in a filter.
 *
 * @param tag - Which language.
 * @param app - Narrow to one app's dictionary; omitted, every app.
 * @param query - The page and the text search.
 * @returns A promise resolving with the API's page envelope.
 */
const listEntriesOf = (
    tag: string,
    app: string | undefined,
    query: Parameters<typeof listLocaleEntries>[1]
) => (app ? listAppLocaleEntries(tag, app, query) : listLocaleEntries(tag, query));

/**
 * The translation admin surface: languages on one side, one language's entries on the other.
 *
 * Two halves rather than one CRUD resource: a language has no search and no paging, while its
 * entries do. A language is one shape everywhere (list, read, every write), so a write's answer
 * is folded straight into the list the board renders, with no refetch.
 *
 * The entries half is the ordinary paginated resource the users and products stores are, and uses
 * the same toolkit surface. Only the writes differ: every operation needs the language tag as
 * well as the row id, so they are explicit wrappers rather than the generic `createOne` family.
 *
 * Nothing here touches the RUNNING app's dictionaries. Reloading what the visitor is looking at
 * after an edit is the view's business — see `applyLiveOverrides` in `LocaleEntries.vue` — because
 * a store that reached into `i18n` would couple every import of this module to boot order.
 */
export const useLocalesStore = defineStore('locales', () => {
    /**
     * The toolkit's CRUD slice for locale entries. `queryClient`/`resourceKey` back
     * {@link invalidateEntrySearches} — the entries cache holds every language visited this
     * session, so a search page (unlike a record) is never patched locally, only invalidated.
     */
    const {
        filters,
        loading,
        isLoading,
        pageCurrent,
        pageSize,
        pageTotal: entriesPageTotal,
        pageItemList,
        isPlaceholder,
        watchList: watchSearchEntries,
        addRecord,
        deleteTarget,
        queryClient,
        resourceKey,
        fetchAny
    } = useStructureCrudApi<LocaleEntry, string, LocaleEntriesFilters>(
        {
            search: (searchFilters, page, size) =>
                listEntriesOf(searchFilters.tag ?? '', searchFilters.app, {
                    page,
                    pageSize: size,
                    text: searchFilters.text
                }).then((response) => ({
                    items: response.items,
                    totalItems: response.meta.totalItems
                }))
        },
        { resourceKey: 'locales', queryClient: sharedQueryClient }
    );

    /**
     * Marks every cached search page stale, so an active {@link watchSearchEntries} refetches and
     * anything else re-asks the server next time it's read.
     *
     * `addRecord`/bulk imports write straight into the cache rather than through `createTarget`
     * (there is no matching CRUD `create`), so they skip the automatic list invalidation a real
     * mutation gets — this is that invalidation, done by hand.
     *
     * TanStack: {@link https://tanstack.com/query/latest/docs/reference/QueryClient#queryclientinvalidatequeries}
     * `invalidateQueries` matches by key PREFIX, so `[resourceKey, 'search']` reaches every search
     * page of every language without touching the manifest's own `fetchAny` cache entries.
     */
    const invalidateEntrySearches = () =>
        queryClient.invalidateQueries({ queryKey: [resourceKey, 'search'] });

    /**
     * The manifest: every language, both tiers merged, as last fetched.
     */
    const capabilities = ref<Language[]>([]);

    /**
     * The app registry: every keyspace the API holds words for, as last fetched.
     *
     * Configuration read back, not something this app decides — the ids come from the API's
     * environment, and a screen that hardcoded them would accept an app the API refuses.
     */
    const apps = ref<LocaleAppDescriptor[]>([]);

    /**
     * This build's own app id — whose dictionary the running app downloads.
     */
    const ownApp = localeApp();

    /**
     * The backend's app id, from the registry; absent until it loads.
     */
    const backendApp = computed(
        () => apps.value.find(({ kind }) => kind === LocaleAppKind.backend)?.id
    );

    /**
     * An app's display name, from the registry — the id itself when the registry has not
     * answered or does not know it, so a row never renders blank.
     *
     * @returns The label to show.
     */
    const appLabel = (id: string): string => apps.value.find((app) => app.id === id)?.label ?? id;

    /**
     * Loads the app registry.
     *
     * @returns A promise resolving with the apps.
     */
    const fetchApps = () =>
        fetchAny(() =>
            listLocaleApps().then((response) => {
                apps.value = response.apps;
                return apps.value;
            })
        );

    /**
     * The deployment's default language, from the manifest.
     */
    const defaultLocale = ref<string>();

    /**
     * The deployment's fallback language, from the manifest.
     */
    const fallbackLocale = ref<string>();

    /**
     * Puts one language into the list, replacing the row with its tag, keeping tag order.
     *
     * @param language - The language as the API last answered it.
     * @returns The same language, for chaining.
     */
    const upsertLanguage = (language: Language) => {
        capabilities.value = [
            ...capabilities.value.filter(({ tag }) => tag !== language.tag),
            language
        ].toSorted((left, right) => left.tag.localeCompare(right.tag));
        return language;
    };

    /**
     * Reads a language past the cache and folds it into the list: for a write refused although it
     * may be done, and after an entry write, which moved the language's count and revision.
     *
     * @param tag - Which language.
     * @returns A promise resolving with the language.
     */
    const readAgain = (tag: string) => getLocale(tag).then((language) => upsertLanguage(language));

    /**
     * Reads a language again after its words changed.
     *
     * @param tag - Which language.
     * @returns A promise resolving once the list holds the language as it is now.
     */
    const refreshLanguage = (tag: string): Promise<void> => readAgain(tag).then(() => undefined);

    /**
     * Reads the language after an entry write, then answers with the write's own result.
     *
     * A failed read still resolves: the write landed, and a rejection would make a retry of it
     * collide (409).
     *
     * @param tag - Which language.
     * @param result - What the write answered.
     * @returns A promise resolving with `result`, whatever the read did.
     */
    const resolveAfterRefresh = <T>(tag: string, result: T): Promise<T> =>
        refreshLanguage(tag).then(
            () => result,
            () => result
        );

    /**
     * Loads the language manifest.
     *
     * @returns A promise resolving with the capabilities.
     */
    const fetchLanguages = () =>
        fetchAny(() =>
            listLocales().then((response) => {
                capabilities.value = response.locales;
                defaultLocale.value = response.default;
                fallbackLocale.value = response.fallback;
                return capabilities.value;
            })
        );

    /**
     * Loads one language and folds it into the list, for a page that shows only that one.
     *
     * @param tag - Which language.
     * @returns A promise resolving with the language.
     */
    const fetchLanguage = (tag: string) =>
        fetchAny(() => getLocale(tag).then((response) => upsertLanguage(response)));

    /**
     * Registers a language in the dynamic tier, then adds it to the list.
     *
     * @param body - Tag, names, direction and visibility of the new language.
     * @returns A promise resolving with the created `Language` row.
     */
    const createLanguage = (body: CreateLocaleRequest) =>
        fetchAny(() => createLocale(body).then((response) => upsertLanguage(response)));

    /**
     * Whether a language holds what an edit sent, trimmed as the server keeps it.
     *
     * @param body - The edit; an omitted field was not asked for.
     * @returns The test of one language.
     */
    const holdsEdit = (body: UpdateLocaleRequest) => (language: Language) =>
        (['name', 'nativeName', 'direction'] as const).every(
            (field) => body[field] === undefined || language[field] === body[field].trim()
        );

    /**
     * Edits a language's display names or direction, then updates the list. Whether it is
     * switched on is not editable here: {@link activateLanguage} and {@link deactivateLanguage}.
     *
     * The tag is not editable — it is what every entry references.
     *
     * @param tag - Which language.
     * @param body - The fields to change; an omitted field is left alone.
     * @returns A promise resolving with the updated `Language` row.
     */
    const editLanguage = (tag: string, body: UpdateLocaleRequest) =>
        fetchAny(() =>
            apiUpdateLocale(tag, body)
                .catch((error: unknown) => {
                    // Stale only: our own lost save may be what moved the language.
                    if (!isPreconditionFailed(error)) throw error;
                    return orAlreadyDone(error, () => readAgain(tag), holdsEdit(body));
                })
                .then((response) => upsertLanguage(response))
        );

    /**
     * What a status door does with its "already so" refusal: the language is read again, and the
     * write counts as done when it holds what was asked.
     *
     * @param code - The door's "already so" code; any other refusal is thrown as it is.
     * @param tag - Which language.
     * @param active - Whether the write asked for it to be on.
     * @returns The `.catch` handler.
     */
    const alreadySo = (code: string, tag: string, active: boolean) => (error: unknown) => {
        if (!hasErrorCode(error, code)) throw error;
        return orAlreadyDone(
            error,
            () => readAgain(tag),
            (language) => language.active === active
        );
    };

    /**
     * Switches a language on, then updates the list.
     *
     * @param tag - Which language.
     * @returns A promise resolving with the updated `Language` row.
     */
    const activateLanguage = (tag: string) =>
        fetchAny(() =>
            activateLocale(tag)
                .catch(alreadySo(ERROR_CODES.LOCALE_LANGUAGE_ALREADY_ACTIVE, tag, true))
                .then((response) => upsertLanguage(response))
        );

    /**
     * Switches a language off, then updates the list. The fallback language refuses (409).
     *
     * @param tag - Which language.
     * @returns A promise resolving with the updated `Language` row.
     */
    const deactivateLanguage = (tag: string) =>
        fetchAny(() =>
            deactivateLocale(tag)
                .catch(alreadySo(ERROR_CODES.LOCALE_LANGUAGE_ALREADY_INACTIVE, tag, false))
                .then((response) => upsertLanguage(response))
        );

    /**
     * Drops a language from the local capability list. A named step so `removeLanguage` stays
     * inside the nesting cap.
     *
     * @param tag - Which language.
     */
    const forgetLanguage = (tag: string) => {
        capabilities.value = capabilities.value.filter((language) => language.tag !== tag);
    };

    /**
     * Removes a language and every entry translated into it, then updates the list.
     *
     * The API deletes an active language directly; the confirm that guards it belongs to the page.
     *
     * @param tag - Which language.
     * @returns A promise resolving once the language is gone from the list.
     */
    const removeLanguage = (tag: string) =>
        fetchAny(() =>
            deleteLocale(tag)
                .catch((error: unknown) => orAlreadyGone(error, () => readAgain(tag)))
                .then(() => {
                    forgetLanguage(tag);
                })
        );

    /**
     * Adds one translation entry.
     *
     * A 409 carries the server's explanation of the key collision — both keys, named — and is
     * rethrown untouched so the view can show it verbatim.
     *
     * @param tag - Which language.
     * @param app - Whose dictionary the row belongs to — a path segment, not a body field.
     * @param body - Key and value of the new row.
     * @returns A promise resolving with the created entry.
     */
    const addEntry = (tag: string, app: string, body: CreateLocaleEntryRequest) =>
        fetchAny(() =>
            createLocaleEntry(tag, app, body).then((response) => {
                addRecord(response);
                /** The new row's page position is the server's call, so cached pages are stale. */
                // eslint-disable-next-line @typescript-eslint/no-floating-promises -- invalidateQueries resolves even when a refetch fails (no throwOnError)
                void invalidateEntrySearches();
                // The write moved the language's count and revision: it is read again.
                return resolveAfterRefresh(tag, response);
            })
        );

    /**
     * Updates one entry's value. The key is not editable — changing it is a delete plus an add.
     *
     * @param tag - Which language.
     * @param app - The app the row belongs to (`entry.app`).
     * @param entryId - Which row.
     * @param value - The new translation.
     * @param etag - The version of the row the person was shown.
     * @returns A promise resolving with the updated entry.
     */
    const editEntry = (tag: string, app: string, entryId: string, value: string, etag: string) =>
        fetchAny(() =>
            // The entry's own tag: the transport keeps a caller's `If-Match`.
            replaceLocaleEntry(
                tag,
                app,
                entryId,
                { value },
                { headers: { 'If-Match': etag } }
            ).then((response) => {
                addRecord(response);
                // Same reason as `addEntry`: our own write moved the language's revision.
                return resolveAfterRefresh(tag, response);
            })
        );

    /**
     * Reads one word again, behind a save that was refused or not answered. Outside `fetchAny`:
     * the page must not show as loading for it.
     *
     * @param tag - Which language.
     * @param app - The app the row belongs to (`entry.app`).
     * @param entryId - Which row.
     * @returns A promise resolving with the entry as stored now.
     */
    const fetchEntry = (tag: string, app: string, entryId: string) =>
        getLocaleEntry(tag, app, entryId).then((entry) => {
            addRecord(entry);
            return entry;
        });

    /**
     * Removes one entry from one language. The other languages keep theirs.
     *
     * @param tag - Which language.
     * @param app - The app the row belongs to (`entry.app`).
     * @param entryId - Which row.
     * @returns A promise resolving once the row is gone locally as well.
     */
    const removeEntry = (tag: string, app: string, entryId: string) =>
        deleteTarget(
            () =>
                deleteLocaleEntry(tag, app, entryId).catch((error: unknown) =>
                    orAlreadyGone(error, () => getLocaleEntry(tag, app, entryId).then(addRecord))
                ),
            entryId
        ).then((result) =>
            // Same reason as `addEntry`: our own write moved the language's count and revision.
            resolveAfterRefresh(tag, result)
        );

    /**
     * Bulk import into ONE app, with the semantics spelled by the method it maps to.
     *
     * `merge` upserts what is sent and deletes nothing; `replace` makes the app exactly what the
     * body carries — what is not sent is DELETED. The choice lives in the HTTP method on purpose,
     * so this wrapper keeps the two words rather than a boolean someone can pass inverted.
     *
     * Sent without `If-Match` on purpose: the import dialog warns that a colleague's recent edits
     * are overwritten, then the write goes out unconditionally.
     *
     * @param tag - Which language.
     * @param mode - `merge` or `replace`.
     * @param app - Whose dictionary the batch belongs to.
     * @param rows - The rows, flat and dotted; sent as a key-to-text map.
     * @returns A promise resolving with what the import actually did, counted.
     */
    const importEntries = (
        tag: string,
        mode: 'merge' | 'replace',
        app: string,
        rows: DictionaryRow[]
    ): Promise<LocaleImportResult | undefined> => {
        /**
         * The body is a key-to-text map. The dialog has already refused a key named twice, so
         * `fromEntries` loses nothing.
         */
        const entries = Object.fromEntries(rows.map(({ key, value }) => [key, value]));
        /**
         * No `If-Match`: a whole-dictionary tag cannot say WHICH key a colleague changed, so the
         * dialog warns before the import instead. The transport would still attach the tag it
         * holds for the target app's list URL, so that one is dropped first.
         */
        forgetEtag(`/locales/${tag}/apps/${app}/entries`);
        return fetchAny(() =>
            (mode === 'replace'
                ? replaceLocaleEntries(tag, app, { entries })
                : updateLocaleEntries(tag, app, { entries })
            ).then((response) => {
                /** An import rewrote an unknown slice of the table; every cached page is stale. */
                // eslint-disable-next-line @typescript-eslint/no-floating-promises -- invalidateQueries resolves even when a refetch fails (no throwOnError)
                void invalidateEntrySearches();
                return response;
            })
        );
    };

    /**
     * Every entry of one language, paged to completion — what the export dialog folds back into
     * a nested dictionary.
     *
     * Reads the entries collection rather than `GET /locales/{tag}/messages` deliberately: the
     * messages route serves one frontend app only and 404s for an inactive language, while an
     * export should carry exactly what is stored, every app, visible or not.
     *
     * @param tag - Which language.
     * @param app - Narrow to one app's dictionary; omitted, every app.
     * @returns A promise resolving with every matching row.
     */
    const fetchAllEntries = (tag: string, app?: string) =>
        fetchAny(() => {
            const pageSize = 100;
            const collect = (page: number, soFar: LocaleEntry[]): Promise<LocaleEntry[]> =>
                listEntriesOf(tag, app, { page, pageSize }).then((response) => {
                    const items = [...soFar, ...response.items];
                    const { totalPages } = response.meta;
                    return page < totalPages ? collect(page + 1, items) : items;
                });
            return collect(1, []);
        });

    /**
     * Every language one entity has a row for, plus the field set the `translatables` registry
     * declares for it — as the generic `translations.manage` door reads it, and what
     * `EntityTranslations.vue` populates its tabs and fields from.
     *
     * Not part of the toolkit's paginated resource above: this is one whole-entity read/write,
     * never searched or paged, the same reasoning `fetchLanguages` already uses for the manifest.
     *
     * @param entityType - Which `translatables` registry entry, e.g. `product`.
     * @param entityId - The entity's own id.
     * @returns A promise resolving with the entity's own text, every other language's row and the entity's field set.
     */
    const fetchEntityTranslations = (
        entityType: string,
        entityId: string
    ): Promise<Pick<EntityTranslations, 'source' | 'translations' | 'fields'> | undefined> =>
        fetchAny(() => getEntityTranslations(entityType, entityId));

    /**
     * Merges one or more locales of one entity's translations — an object upserts a locale, `null`
     * deletes it, an absent key leaves it untouched: the same three-way table the editor's own
     * `PATCH /notes/{id}` door uses.
     *
     * @param entityType - Which `translatables` registry entry, e.g. `product`.
     * @param entityId - The entity's own id.
     * @param body - The locales to change.
     * @returns A promise resolving with the entity's own text, every other language's row and the entity's field set, post-write.
     */
    const saveEntityTranslations = (
        entityType: string,
        entityId: string,
        body: UpdateEntityTranslationsRequest
    ): Promise<Pick<EntityTranslations, 'source' | 'translations' | 'fields'> | undefined> =>
        fetchAny(
            () => apiUpdateEntityTranslations(entityType, entityId, body),
            /**
             * Own bucket so the save button spins apart from every read; `forced` because a keyed
             * fetchAny would otherwise be served from cache.
             */
            {
                key: ['entity-translations-save', useSessionStore().viewer?.id ?? 'guest'],
                forced: true
            }
        );

    /**
     * Whether an entity's translations are being saved.
     */
    const savingEntityTranslations = computed(() => isLoading(['entity-translations-save']));

    return {
        capabilities,
        apps,
        ownApp,
        backendApp,
        appLabel,
        fetchApps,
        defaultLocale,
        fallbackLocale,
        fetchLanguages,
        fetchLanguage,
        createLanguage,
        editLanguage,
        activateLanguage,
        deactivateLanguage,
        removeLanguage,
        fetchEntityTranslations,
        saveEntityTranslations,
        savingEntityTranslations,

        filters,
        loading,
        pageCurrent,
        pageSize,
        pageItemList,
        isPlaceholder,
        entriesPageTotal,
        watchSearchEntries,
        addEntry,
        editEntry,
        fetchEntry,
        removeEntry,
        importEntries,
        refreshLanguage,
        fetchAllEntries,
        fetchApiDictionary,
        fetchBundledDictionary
    };
});
