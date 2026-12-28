/**
 * @module
 * Pinia store for the staff view of everyone's personal tokens: one `useStructureCrudApi` instance
 * (search only), filtered by a token's public name or its owner, plus the staff revoke.
 */
import { useStructureCrudApi } from '@guebbit/vue-toolkit';
import { defineStore } from 'pinia';
import { queryClient } from '@/infrastructure/query-client.ts';
import { sortTokensOf } from '@/infrastructure/utils/sort.ts';
import { listAllPersonalTokens, revokePersonalTokenAsStaff, PersonalTokenSortItem } from '@api';
import type { PersonalToken } from '@types';

/**
 * Search criteria for the staff list: the token's public name (`pat_` plus 8, the audit trail's
 * spelling), its owner's account id, and the sort as one CSV.
 */
export interface AllPersonalTokenFilters {
    credential?: string;
    owner?: string;
    sort?: string;
}

/**
 * Everyone's tokens: list, revoke.
 */
export const useAllPersonalTokensStore = defineStore('personal-tokens-all', () => {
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

        watchList: watchAllPersonalTokensSearch,
        fetchAny
    } = useStructureCrudApi<PersonalToken, string, AllPersonalTokenFilters>(
        {
            search: (searchFilters, page, size) =>
                listAllPersonalTokens({
                    page,
                    pageSize: size,
                    credential: searchFilters.credential || undefined,
                    owner: searchFilters.owner || undefined,
                    sort: sortTokensOf(searchFilters.sort, PersonalTokenSortItem)
                }).then((response) => ({
                    items: response.items,
                    totalItems: response.meta.totalItems
                }))
        },
        {
            resourceKey: 'personal-tokens-all',
            queryClient,
            /**
             * Zero, not the toolkit's one-hour default: a token is created and revoked through the
             * own list's store too, which never writes to this one's pages.
             */
            staleTime: 0
        }
    );

    /**
     * Revokes anyone's token. Answers 204, so the row is patched by hand: see the own store's
     * `revokeToken` for why it must never insert.
     *
     * @param id - the token to revoke
     */
    const revokeToken = (id: string) =>
        fetchAny(() => revokePersonalTokenAsStaff(id)).then(() => {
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

    return {
        filters,
        loading,
        pageCurrent,
        pageSize,
        pageTotal,
        totalItems,
        pageItemList,
        isPlaceholder,

        watchAllPersonalTokensSearch,
        revokeToken
    };
});
