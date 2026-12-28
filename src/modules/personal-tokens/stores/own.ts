/**
 * @module
 * Pinia store for the viewer's own personal tokens — one `useStructureCrudApi` instance (search
 * only: no filters beyond the sort, since `ListPersonalTokensParams` takes only `page`/`pageSize`
 * and `sort`), plus the hand-written actions that do not fit the generic shape.
 *
 * `createToken` is hand-written rather than the generic `createOne`: the response carries a
 * plaintext secret meant to be shown exactly once, and the generic path (`createTarget`) caches
 * whatever the API call resolves to verbatim — caching the raw response would park that plaintext
 * in this store's state forever. Same reasoning as `api-keys/store.ts`'s `mintCredential`.
 */
import { useStructureCrudApi } from '@guebbit/vue-toolkit';
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useSessionStore } from '@/infrastructure/session.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { createRequestTickets } from '@/infrastructure/utils/request-ticket.ts';
import { sortTokensOf } from '@/infrastructure/utils/sort.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import {
    listPersonalTokens,
    getPersonalTokenOptions,
    createPersonalToken,
    revokePersonalToken,
    PersonalTokenSortItem
} from '@api';
import type { PersonalToken, PersonalTokenOptions, CreatePersonalTokenRequest } from '@types';

/**
 * Search criteria for the own list, i.e. everything but pagination: only the sort, as the API's
 * JSON:API grammar in one CSV, the form a URL holds.
 */
export interface PersonalTokenFilters {
    sort?: string;
}

/**
 * The viewer's own tokens: list, what a new one may hold, create, revoke.
 */
export const usePersonalTokensStore = defineStore('personal-tokens', () => {
    /**
     * What a creation accepts from this caller right now, as the last `loadOptions` answered it.
     */
    const options = ref<PersonalTokenOptions>();

    /**
     * Orders the answers that write {@link options}: a slow older answer never lands over a newer
     * one, and a viewer change kills every read still on the wire for the previous person.
     */
    const tickets = createRequestTickets();

    /**
     * Own tokens: search only. No `list`/`get`/`update`: the screen reads the list and never one
     * token, and nothing updates a token. No `create`/`remove` either, since both need the
     * hand-written handling below.
     */
    const {
        editRecord: editTokenRecord,

        filters,
        loading,
        pageCurrent,
        pageSize,
        pageTotal,
        totalItems,
        pageItemList,
        isPlaceholder,

        watchList: watchPersonalTokensSearch,
        fetchAny
    } = useStructureCrudApi<PersonalToken, string, PersonalTokenFilters>(
        {
            search: (searchFilters, page, size) =>
                listPersonalTokens({
                    page,
                    pageSize: size,
                    sort: sortTokensOf(searchFilters.sort, PersonalTokenSortItem)
                }).then((response) => ({
                    items: response.items,
                    totalItems: response.meta.totalItems
                }))
        },
        {
            resourceKey: 'personal-tokens',
            queryClient,
            /**
             * Zero, not the toolkit's one-hour default: a create writes one record and no page, so a
             * kept page would go on missing the new token, or showing as active one the staff have
             * revoked since.
             */
            staleTime: 0
        }
    );

    /**
     * Reads what a new token may hold. `fetchAny` without a key caches nothing: the answer follows
     * the caller's rules of this moment.
     *
     * @returns A promise settling once the answer has been applied, or dropped as outdated;
     *  rejects when the read fails
     */
    const loadOptions = () =>
        fetchAny(() => {
            const claim = tickets.take();
            return getPersonalTokenOptions().then((answer) => {
                if (claim()) options.value = answer;
            });
        });

    /**
     * Mints a token.
     *
     * `fetchAny` runs the call with no caching at all; the non-secret fields are then cached by
     * hand via `editRecord`, and the full response (secret included) is returned to the caller so
     * the create view can still show the one-time reveal modal.
     *
     * The scrub-and-cache sits INSIDE the call handed to `fetchAny`, where the response is known
     * to exist: `fetchAny` widens its return to `| undefined`, and only a cancelled read resolves
     * empty, which this store never does.
     *
     * @param data - name, permissions and the expiry for the new token
     * @returns The full response, including the plaintext `secret` — the caller must not persist
     *  it anywhere beyond the reveal modal
     */
    const createToken = (data: CreatePersonalTokenRequest) =>
        fetchAny(() =>
            createPersonalToken(data).then((created) => {
                const { secret: _secret, ...record } = created;
                /**
                 * A token just minted is live. The mint response carries neither a status nor
                 * `actions`; the next list read replaces this row with the server's own answer.
                 */
                editTokenRecord(
                    {
                        ...record,
                        status: 'active',
                        actions: { revoke: useSessionStore().can('delete', 'PersonalToken') }
                    },
                    record.id
                );
                return created;
            })
        );

    /**
     * Revokes a token. The revoke answers 204 with no body, so the row is patched by hand.
     *
     * An optimistic local timestamp is fine: revocation is immediate server-side. `false` (the
     * `create` argument) is load-bearing: `editRecord` defaults to inserting, which would leave a
     * ghost row holding nothing but `revokedAt` if the id were not cached.
     *
     * @param id - the token to revoke
     */
    const revokeToken = (id: string) =>
        fetchAny(() => revokePersonalToken(id)).then(() => {
            editTokenRecord(
                {
                    revokedAt: new Date().toISOString(),
                    status: 'revoked',
                    actions: { revoke: false }
                },
                id,
                false
            );
        });

    /**
     * Forgets the previous person's options and any read still on the wire for them.
     */
    useResetOnViewerChange(() => {
        options.value = undefined;
        tickets.reset();
    });

    return {
        options,

        filters,
        loading,
        pageCurrent,
        pageSize,
        pageTotal,
        totalItems,
        pageItemList,
        isPlaceholder,

        watchPersonalTokensSearch,
        loadOptions,
        createToken,
        revokeToken
    };
});
