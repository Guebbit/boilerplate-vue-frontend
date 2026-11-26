/**
 * @module
 * Pinia store for the products domain. Declares the CRUD/search endpoints once and lets
 * `useStructureCrudApi` derive dictionary, pagination, caching and optimistic-update state from
 * them, then layers on a hard-delete action and a facets read that the toolkit has no shape for.
 */
import { defineStore } from 'pinia';
import { useStructureCrudApi } from '@guebbit/vue-toolkit';
import type { AxiosRequestConfig } from 'axios';

import { computed, ref } from 'vue';
import { omitNulls, uploadThenClear } from '@/infrastructure/utils/forms.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import { getCurrentLocale } from '@/i18n';
import { runtimeValue } from '@/infrastructure/runtime-config';
import { boundOf } from '@/infrastructure/utils/money.ts';
import { sortTokensOf } from '@/infrastructure/utils/sort.ts';
import {
    listProducts,
    searchProducts,
    getCatalogFacets,
    getProductById,
    createProduct as apiCreateProduct,
    createProductWithMultipart,
    updateProductById,
    updateProductByIdWithMultipart,
    deleteProductById,
    hardDeleteProductById,
    restoreProductById,
    listLocales,
    LocaleDirection,
    LocaleSource,
    ProductSortItem
} from '@api';
import type {
    Language,
    Product,
    CreateProductRequest,
    UpdateProductRequest,
    SearchProductsRequest
} from '@types';

/**
 * Search criteria for the products list, i.e. everything but pagination (which
 * is owned by the toolkit's search state).
 *
 * `id` stays a single string here — the filter box searches for one id — and is wrapped into the
 * one-element array `SearchProductsRequest.id` now requires, in `search:` below. `sort` likewise
 * stays the CSV and becomes the contract's token list there.
 */
type ProductsFilters = Omit<SearchProductsRequest, 'page' | 'pageSize' | 'id' | 'sort'> & {
    id?: string;
    /** The API's `sort` as one CSV (`-price,title`): the form a URL and a select hold. */
    sort?: string;
};

/**
 * `createProduct`'s payload: the JSON write body plus the optional file the form attaches.
 *
 * `translations` stays the JSON body's own shape (an object, not the multipart operation's
 * JSON-encoded string) — the store is where that encoding happens, once, on the branch that
 * actually needs it, rather than asking every caller to know two different wire shapes for the
 * same field.
 */
export type CreateProductData = CreateProductRequest & { imageUpload?: Blob };

/**
 * `updateProduct`'s payload — the merging `PATCH` body plus the optional replacement image. See
 * {@link CreateProductData} for why `translations` stays an object here too.
 */
export type UpdateProductData = UpdateProductRequest & { imageUpload?: Blob };

/**
 * First segment of every products query key: the store's `resourceKey`.
 */
const PRODUCTS_RESOURCE_KEY = 'products';

/**
 * The deployment's fallback locale for a build whose `GET /locales` is gone.
 *
 * `GET /locales` is 404 once `locales` is uninstalled — the same fallback-locale-only resolution
 * `@/i18n`'s own `i18n` instance falls back to, so the one tab offered names the language the UI
 * is actually rendered in.
 */
const configuredFallbackLocale = (): string =>
    runtimeValue('APP_FALLBACK_LOCALE') || import.meta.env.VITE_APP_FALLBACK_LOCALE || 'en';

/**
 * A single-tab manifest good enough for `TranslationTabs` to render a form with — everything a
 * real manifest row carries, filled with the least assuming values: this deployment can only
 * confirm the language exists (`@/i18n` has it bundled), not what apps or rows the (unreachable)
 * `locales` collection would otherwise report.
 */
const fallbackOnlyManifest = (tag: string): Language => ({
    tag,
    baseLanguage: tag.slice(0, 2),
    name: tag,
    nativeName: tag,
    direction: LocaleDirection.ltr,
    active: true,
    apps: ['frontend'],
    source: LocaleSource.static,
    entryCount: 0,
    revision: 0,
    // No manifest was readable, so no row is known to be switchable.
    actions: { update: false, activate: false, deactivate: false, delete: false }
});

/**
 * Cache key of the locale manifest the product forms read (`isLoading` matches on it).
 */
const TRANSLATION_LOCALES_KEY = ['translation-locales'];

/**
 * Marks everything cached about products stale, and refetches what is on screen.
 *
 * Exported through the barrel for a caller that learns the cached details are out of date (a
 * checkout the server refused over a changed product): cached copies keep rendering while the
 * refetch runs, so nothing flickers. TanStack matches the key by PREFIX, so every list, page,
 * search and record is reached:
 * https://tanstack.com/query/latest/docs/reference/QueryClient#queryclientinvalidatequeries
 */
export const invalidateProductsCache = (): void => {
    /**
     * Fire-and-forget on purpose: it resolves once the on-screen refetches finish, and a failed
     * background refetch leaves the cached copy showing; no caller has anything to do with either.
     */
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- invalidateQueries resolves even when a refetch fails (no throwOnError)
    void queryClient.invalidateQueries({ queryKey: [PRODUCTS_RESOURCE_KEY] });
};

/**
 * How many ids one `POST /products/search` accepts — the contract's own cap on `id`.
 */
const SEARCH_ID_BATCH = 100;

/**
 * Splits ids into request-sized batches.
 *
 * @param ids - Every id still to fetch.
 * @returns Consecutive slices of at most {@link SEARCH_ID_BATCH}.
 */
const idBatches = (ids: string[]): string[][] =>
    Array.from({ length: Math.ceil(ids.length / SEARCH_ID_BATCH) }, (_, index) =>
        ids.slice(index * SEARCH_ID_BATCH, (index + 1) * SEARCH_ID_BATCH)
    );

/**
 * Loads one batch of products by id, in one search request.
 *
 * @param batch - At most {@link SEARCH_ID_BATCH} ids.
 * @returns A promise resolving with the products that came back.
 */
const searchBatch = (batch: string[]) =>
    searchProducts({ id: batch, page: 1, pageSize: batch.length }).then(
        (response) => response.items
    );

/**
 * Products CRUD, paginated search and image upload.
 *
 * The endpoints are declared once, up front, and `useStructureCrudApi` derives the whole store
 * from them — dictionary, filters, pagination, caching, optimistic updates and rollback included.
 */
export const useProductsStore = defineStore('products', () => {
    /**
     * The store's public surface, all derived from `useStructureCrudApi`: dictionary/list views,
     * selection, filters, pagination and the CRUD operations themselves.
     */
    const {
        itemDictionary: products,
        itemList: productsList,
        addRecord: addProduct,
        deleteRecord: dropProduct,
        selectedIdentifier: selectedProductId,
        selectedRecord: currentProduct,

        filters,
        loading,
        isLoading,
        pageCurrent,
        pageSize,
        pageTotal,
        pageItemList,

        fetchList: fetchProducts,
        fetchPage: fetchPaginationProducts,
        watchList: watchSearchProducts,
        fetchOne: fetchProduct,
        watchOne: watchProduct,
        createOne: createProduct,
        updateOne: updateProduct,
        deleteOne: deleteProduct,
        deleteTarget,
        resetAll,
        fetchAny,
        fetchMultiple
    } = useStructureCrudApi<
        Product,
        string,
        ProductsFilters,
        CreateProductData,
        UpdateProductData,
        AxiosRequestConfig
    >(
        {
            list: () => listProducts().then((response) => response.items),

            search: (filters, page, pageSize) =>
                searchProducts({
                    page,
                    pageSize,
                    text: filters.text,
                    /**
                     * `id`, not `productId`: the spec names it `id` on both the GET query and the
                     * POST /products/search body, and that is what the API reads. The API now
                     * reads a batch of ids; the filter box searches for one, so it's wrapped here.
                     */
                    id: filters.id ? [filters.id] : undefined,
                    sort: sortTokensOf(filters.sort, ProductSortItem),
                    priceMin: boundOf(filters.priceMin, getCurrentLocale()),
                    priceMax: boundOf(filters.priceMax, getCurrentLocale()),
                    category: filters.category,
                    tag: filters.tag,
                    /**
                     * Admin-only: the public storefront's own search always
                     * forces `active: true` at the API regardless of what this sends — see
                     * `SearchProductsRequest.active`'s own doc in the contract.
                     */
                    active: filters.active,
                    purchasable: filters.purchasable,
                    deleted: filters.deleted
                }).then((response) => ({
                    items: response.items,
                    totalItems: response.meta.totalItems
                })),

            get: (productId) => getProductById(productId),

            /**
             * Multipart only when there is a file: a JSON body is cheaper and, more to the point,
             * the multipart endpoints are the only ones that have to parse a stream. Either way
             * `translations` is built by the caller as an object; JSON-encoding it into the one
             * multipart field that carries it happens here, not at every call site.
             */
            create: ({ imageUpload, translations, ...productData }, options) =>
                imageUpload
                    ? createProductWithMultipart(
                          {
                              ...productData,
                              translations: JSON.stringify(translations),
                              imageUpload
                          },
                          options
                      )
                    : apiCreateProduct({ ...productData, translations }, options),

            /**
             *
             * A save that uploads AND clears goes as two requests (`uploadThenClear`): a multipart
             * part cannot carry `null`, so the clears follow as a JSON PATCH.
             */
            update: (productId, { imageUpload, translations, ...productData }, options) =>
                imageUpload
                    ? uploadThenClear(
                          productData,
                          (rest) =>
                              updateProductByIdWithMultipart(
                                  productId,
                                  {
                                      ...rest,
                                      /**
                                       * `translations` is OPTIONAL on a PATCH: omitting the field entirely
                                       * means every locale is left alone, which is different from sending
                                       * an empty map. JSON-encoding `undefined` would produce the string
                                       * `"undefined"`, so the key itself is left off instead.
                                       */
                                      ...(translations !== undefined && {
                                          translations: JSON.stringify(translations)
                                      }),
                                      imageUpload
                                  },
                                  options
                              ),
                          (clears) =>
                              updateProductById(productId, clears, { signal: options?.signal })
                      )
                    : updateProductById(
                          productId,
                          /**
                           * Same omission as the multipart branch above: `translations: undefined`
                           * would still be a key ON the object, and axios serialises that key
                           * away only for a top-level `undefined` — inconsistent with the
                           * multipart branch and not worth relying on either way.
                           */
                          { ...productData, ...(translations !== undefined && { translations }) },
                          options
                      ),

            remove: (productId) => deleteProductById(productId),

            /**
             * Neither the uploaded Blob nor `translations` belongs in the optimistic patch: the
             * new `imageUrl` comes back from the API, and a product's rendered `title`/
             * `description` are resolved server-side in the request's language — the body's own
             * pair is the DEFAULT language, which is not necessarily the one on screen — so this
             * store has no way to guess them ahead of the response, and they stay whatever they
             * were until the real one arrives.
             *
             * `weight`/`imageUrl`/`taxClass`/`rateType`/`sku`/`releaseDate`/`restockDate` accept `null` on the wire (clears the
             * field) but the LOCAL `Product` never does; `null` reads as "leave the optimistic
             * guess alone" here, same as omitting the field, since the real clear only takes
             * visible effect once the response the two lines above already wait for lands.
             */
            optimisticPatch: ({
                imageUpload: _uploaded,
                translations: _translations,
                title: _title,
                description: _description,
                weight,
                imageUrl,
                taxClass,
                rateType,
                sku,
                releaseDate,
                restockDate,
                ...productData
            }) => ({
                ...productData,
                ...omitNulls(
                    { weight, imageUrl, taxClass, rateType, sku, releaseDate, restockDate },
                    [
                        'weight',
                        'imageUrl',
                        'taxClass',
                        'rateType',
                        'sku',
                        'releaseDate',
                        'restockDate'
                    ]
                )
            })
        },
        {
            resourceKey: PRODUCTS_RESOURCE_KEY,
            queryClient,
            /**
             * Cache scope: the language the request carried.
             *
             * Every cached record's server text (`title`, `description`) was resolved in the
             * caller's language, so it is only valid under it. Keyed on the locale, a switch reads
             * a different scope — nothing stale can be served — and the toolkit cancels and drops
             * the old one once no watcher shows it.
             * https://github.com/Guebbit/vue-toolkit (`dependsOn` in `useStructureRestApi`)
             */
            dependsOn: () => [getCurrentLocale()],
            /**
             * Five minutes instead of the toolkit's one-hour default — the LISTS' window.
             *
             * Products are the one resource here that a visitor sees and an admin edits at the
             * same time: a price change made in the admin has to reach the public list in
             * something like minutes, not at the end of a session. Read-through is still instant
             * — an expired entry keeps rendering while the refetch runs — so the cost of the
             * shorter window is a background request, not a spinner.
             *
             * The product PAGE does not wait for it: `ProductTarget.vue` refetches on every open. A
             * checkout the server refuses for good also ends this window early
             * (`invalidateProductsCache`).
             */
            staleTime: 5 * 60 * 1000
        }
    );

    /**
     * Forgets every cached product when the viewer changes.
     *
     * The cache scope is the language alone, but what an answer holds depends on who asked: a
     * staff member's draft-language text and admin-only rows must not outlive their sign-out in
     * the same tab.
     *
     * Two steps: the toolkit's `resetAll` empties the store's own dictionary and every watcher
     * refetches under the new viewer; the cache sweep then drops what NO watcher shows. A blanket
     * `removeQueries` would also pull the entry out from under a mounted watcher, which never
     * refetches it.
     */
    useResetOnViewerChange(() => {
        resetAll();
        queryClient.removeQueries({
            queryKey: [PRODUCTS_RESOURCE_KEY],
            predicate: (query) => query.getObserversCount() === 0
        });
    });

    /**
     * Permanently deletes a product, bypassing the soft delete.
     *
     * `deleteOne` leaves the record in place with `deletedAt` set, which an admin can list with the
     * deleted filter and restore; this removes it outright and cannot be undone. Distinct methods rather than a
     * flag, so the irreversible one is never reached by passing the wrong boolean.
     *
     * Written against `deleteTarget` rather than declared as an operation because a resource has
     * one `remove`, and the reversible one is the right default for everything that is not this.
     *
     * @param productId - Identifier of the product to destroy.
     * @returns A promise resolving once the product is gone.
     */
    const hardDeleteProduct = (productId: string) =>
        deleteTarget(() => hardDeleteProductById(productId), productId);

    /**
     * Undoes a soft delete — `POST /products/{id}/restore`. A second `deleteProduct` never does:
     * DELETE is one-way on the API, and safe to retry. The restored record replaces the cached one.
     *
     * @param productId - Identifier of the product to restore.
     * @returns A promise resolving with the restored product.
     */
    const restoreProduct = (productId: string) =>
        fetchAny(() =>
            restoreProductById(productId).then((response) => {
                addProduct(response);
                return response;
            })
        );

    /**
     * One product for the edit form: `GET /products/{id}`, which answers every language in
     * `translations` to a caller holding `read:Translation`, beside the resolved `title`.
     *
     * Not a `useStructureCrudApi` slice: `forced` skips the shared cache, since the screen someone
     * is actively editing must show the row as it is now, and the own `key` bucket disables the
     * form's controls apart from other reads.
     *
     * @param productId - Which product.
     * @returns A promise resolving with the product.
     */
    const fetchProductForEdit = (productId: string): Promise<Product | undefined> =>
        fetchAny(() => getProductById(productId), {
            key: ['edit'],
            forced: true
        });

    /**
     * Whether the edit form's product is being read.
     */
    const loadingProductForEdit = computed(() => isLoading(['edit']));

    /**
     * Reads many products at once — the join a cart or wishlist needs for its lines, in one
     * request per {@link SEARCH_ID_BATCH} ids instead of one per line.
     *
     * Goes through the toolkit's `fetchMultiple`, so every record lands in the same
     * {@link products} dictionary the product page reads, and `forced` makes a cart opened
     * after a price change show the new price rather than a cached one. `pageSize` is set to
     * the batch length because the endpoint's default page is 10. An id the caller may not see
     * (deleted, inactive) is simply not answered: its slot comes back `undefined`, and a record held
     * from an earlier read is dropped.
     *
     * @param productIds - The products to load; duplicates are folded.
     * @returns A promise resolving with one entry per distinct id, `undefined` where none came back.
     */
    const fetchProductsByIds = (productIds: string[]) => {
        /**
         * What the server itself answered, kept apart from `fetchMultiple`'s result, which is read
         * back from the dictionary and so still holds a stale record for an id the server dropped.
         */
        const answered = new Set<string>();
        let read = false;
        return fetchMultiple(
            (missing) =>
                Promise.all(idBatches(missing).map((batch) => searchBatch(batch))).then(
                    (batches) => {
                        const records = batches.flat();
                        for (const record of records) answered.add(record.id);
                        read = true;
                        return records;
                    }
                ),
            [...new Set(productIds)],
            { forced: true }
        ).then((records) => {
            /**
             * An id the read did not answer is gone for this viewer (hidden, deleted): a record the
             * dictionary still holds from an earlier visit is stale, and a cart line would keep
             * reading it as on sale. Dropped, so `isRemoved` sees what the server says now. Only a read
             * that COMPLETED with an answer drops: one aborted (a language switch cancels the read) or
             * failed never reaches `read = true`, and an empty answer from a cancelled read drops nothing.
             */
            if (read) for (const id of productIds) if (!answered.has(id)) dropProduct(id);
            return records;
        });
    };

    /**
     * Every locale the caller was offered — live ones and, for staff, draft ones (`active: false`).
     * What `TranslationTabs`'s `locales` prop renders. For staff holding `display:Locale` that
     * includes the languages switched off, so an editor can start a DRAFT in one.
     */
    const translationLocales = ref<Language[]>([]);

    /**
     * The deployment's fallback locale — the tab that is always present and never removable.
     */
    const translationFallbackLocale = ref<string>();

    /**
     * Whether the locale manifest fetch is in flight.
     */
    const loadingTranslationLocales = computed(() => isLoading(TRANSLATION_LOCALES_KEY));

    /**
     * Loads the locale manifest the product forms offer as language tabs, from the cache while it
     * is fresh (`staleTime`); the viewer-change reset drops it, so a staff member signing in
     * gets the draft languages on the next call.
     *
     * Calls `listLocales` from `@api` itself rather than reaching `useLocalesStore`: the `locales`
     * module is optional, mirroring the paired backend's rule that
     * `products` never imports `locales`. `@api` is infrastructure, not a sibling module.
     *
     * A failed fetch (`locales` uninstalled, or unreachable) still leaves a WORKING form: one tab
     * for the configured fallback language, rather than an empty manifest that leaves the
     * caller's skeleton up forever. The fallback is not cached, so the next call asks again.
     *
     * @returns A promise resolving once `translationLocales`/`translationFallbackLocale` are populated. Never rejects.
     */
    const fetchTranslationLocales = () =>
        fetchAny(() => listLocales(), { key: TRANSLATION_LOCALES_KEY })
            .then((response) => {
                if (!response) return;
                translationLocales.value = response.locales;
                translationFallbackLocale.value = response.fallback;
            })
            .catch(() => {
                const fallback = configuredFallbackLocale();
                translationLocales.value = [fallbackOnlyManifest(fallback)];
                translationFallbackLocale.value = fallback;
            });

    /**
     * The catalogue's filter chips: every public category and tag with its count. Fetched once
     * per visit to the listing — the API caches it under the products tag, so the counts follow
     * catalogue writes without this store having to know when they happen.
     */
    const facets = ref<{
        categories: { name: string; count: number }[];
        tags: { name: string; count: number }[];
    }>();

    /**
     * Loads the facets.
     *
     * @returns A promise resolving with them.
     */
    const fetchFacets = () =>
        fetchAny(() =>
            getCatalogFacets().then((response) => {
                facets.value = response;
                return response;
            })
        );

    return {
        facets,
        fetchFacets,
        fetchProductsByIds,
        products,
        productsList,
        addProduct,
        selectedProductId,
        currentProduct,

        filters,
        loading,
        pageCurrent,
        pageSize,
        pageTotal,
        pageItemList,

        fetchProducts,
        fetchPaginationProducts,
        watchSearchProducts,
        fetchProduct,
        watchProduct,
        fetchProductForEdit,
        loadingProductForEdit,
        translationLocales,
        translationFallbackLocale,
        loadingTranslationLocales,
        fetchTranslationLocales,
        createProduct,
        updateProduct,
        deleteProduct,
        hardDeleteProduct,
        restoreProduct
    };
});
