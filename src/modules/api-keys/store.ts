/**
 * @module
 * Pinia store for machine-to-machine credentials — one `useStructureCrudApi` instance (search
 * only: no filters beyond the sort, since `ListApiKeysParams` takes only `page`/`pageSize` and `sort`), plus the two hand-written actions that do
 * not fit the generic shape.
 *
 * `mintCredential` is hand-written rather than the generic `createOne`: the response carries a
 * plaintext secret meant to be shown exactly once, and the generic path (`createTarget`) caches
 * whatever the API call resolves to verbatim — caching the raw response would park that plaintext
 * in this store's state forever, readable by anything with `getRecord(id)`. Same reasoning as
 * `webhooks/store.ts`'s `createSubscription`.
 */
import { useStructureCrudApi } from '@guebbit/vue-toolkit';
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useSessionStore } from '@/infrastructure/session.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { sortTokensOf } from '@/infrastructure/utils/sort.ts';
import { listApiKeys, createApiKey, revokeApiKey, ApiKeySortItem } from '@api';
import type { ApiKey, CreateApiKeyRequest } from '@types';

/**
 * Search criteria for the list, i.e. everything but pagination: only the sort, as the API's
 * JSON:API grammar in one CSV, the form a URL holds.
 */
export interface ApiKeyFilters {
    sort?: string;
}

/**
 * Machine-to-machine credentials: list, mint, revoke.
 */
export const useApiKeysStore = defineStore('api-keys', () => {
    /**
     * The latest `expiresAt` a mint accepts, as the last list response published it. Absent until
     * the list has loaded; the server's 422 is the guard either way.
     */
    const maxExpiresAt = ref<string>();

    /**
     * Credentials: search only. No `list`/`get`/`update`: the screens read the list and never
     * one key, and nothing updates a key. No `create`/`remove` either, since both need the hand-written scrubbing below.
     */
    const {
        itemDictionary: apiKeys,
        itemList: apiKeysList,
        addRecord: addApiKeyRecord,
        editRecord: editApiKeyRecord,

        filters,
        loading,
        pageCurrent,
        pageSize,
        pageTotal,
        totalItems,
        pageItemList,
        isPlaceholder,

        watchList: watchApiKeysSearch,
        fetchAny
    } = useStructureCrudApi<ApiKey, string, ApiKeyFilters>(
        {
            search: (searchFilters, page, size) =>
                listApiKeys({
                    page,
                    pageSize: size,
                    sort: sortTokensOf(searchFilters.sort, ApiKeySortItem)
                }).then((response) => {
                    maxExpiresAt.value = response.maxExpiresAt;
                    return {
                        items: response.items,
                        totalItems: response.meta.totalItems
                    };
                })
        },
        {
            resourceKey: 'api-keys',
            queryClient,
            /**
             * Zero, not the toolkit's one-hour default: a mint writes one record and no page, so a
             * kept page would go on missing the new key.
             */
            staleTime: 0
        }
    );

    /**
     * Mints a credential.
     *
     * `fetchAny` runs the call with no caching at all; the non-secret fields are then cached by
     * hand via `editRecord`, and the full response (secret included) is returned to the caller so
     * the create view can still show the one-time reveal modal.
     *
     * The scrub-and-cache sits INSIDE the call handed to `fetchAny`, where the response is known
     * to exist, rather than in a `.then` on its result. `fetchAny` widens its return to
     * `| undefined`: no `key`, so no cached path; a cancelled read resolves empty, and only a
     * `dependsOn` change or a `resetAll` on this resource cancels one. This store has neither.
     *
     * @param data - name, permissions and the expiry (required) for the new credential
     * @returns The full response, including the plaintext `secret` — the caller must not persist
     *  it anywhere beyond the reveal modal
     */
    const mintCredential = (data: CreateApiKeyRequest) =>
        fetchAny(() =>
            createApiKey(data).then((created) => {
                const { secret: _secret, ...record } = created;
                /**
                 * A key just minted is live. The mint response carries neither a status nor
                 * `actions`; the next list read replaces this row with the server's own answer.
                 */
                editApiKeyRecord(
                    {
                        ...record,
                        status: 'active',
                        actions: { revoke: useSessionStore().can('delete', 'ApiKey') }
                    },
                    record.id
                );
                return created;
            })
        );

    /**
     * Revokes a credential. The revoke answers 204 with no body, so there is no updated record
     * (unlike webhooks' replay) and this cannot be `updateTarget` over the raw response — the row
     * is patched by hand instead.
     *
     * An optimistic local timestamp is fine: revocation is immediate server-side, no grace
     * window. `false` (the `create` argument) is load-bearing — `editRecord` defaults to
     * `create: true` and would otherwise insert a ghost record holding nothing but `revokedAt` if
     * the id were not cached.
     *
     * @param id - the credential to revoke
     */
    const revokeCredential = (id: string) =>
        fetchAny(() => revokeApiKey(id)).then(() => {
            editApiKeyRecord(
                {
                    revokedAt: new Date().toISOString(),
                    status: 'revoked',
                    actions: { revoke: false }
                },
                id,
                false
            );
        });

    return {
        apiKeys,
        apiKeysList,
        maxExpiresAt,
        addApiKeyRecord,

        filters,
        loading,
        pageCurrent,
        pageSize,
        pageTotal,
        totalItems,
        pageItemList,
        isPlaceholder,

        watchApiKeysSearch,
        mintCredential,
        revokeCredential
    };
});
