<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PersonalTokensListPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The viewer's own personal tokens. No filter form: `ListPersonalTokensParams` takes only
 * `page`/`pageSize` and `sort`, so the one criterion is the header's sort. Revoked rows stay in the
 * list; the status chip is the server's `status`, not derived here.
 */
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { Plus } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import type { PersonalToken } from '@types';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useListSearch } from '@/ui/composables/use-list-search.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useRowActions } from '@/ui/composables/use-row-actions.ts';
import { useServerSort } from '@/ui/composables/use-server-sort.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import { usePersonalTokensStore } from '../stores/own.ts';
import PersonalTokensTable from '../components/PersonalTokensTable.vue';

/** Translation function. */
const { t } = useI18n();

/** Toast dispatcher, used to report every outcome to the visitor. */
const { addMessage } = useNotificationsStore();

/** The session, for the create button: it has no row, so no `actions` to follow. */
const session = useSessionStore();

/** Own-tokens store actions. */
const { watchPersonalTokensSearch, revokeToken } = usePersonalTokensStore();

/** The current page window and the pagination counters; `filters` holds only the header's sort. */
const {
    filters,
    pageItemList,
    isPlaceholder,
    pageCurrent,
    pageSize,
    pageTotal,
    totalItems,
    loading
} = storeToRefs(usePersonalTokensStore());

/** Keeps the sort, page and page size in the URL, before the first read uses them. */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: pageCurrent,
    pageSize,
    params: { sort: 'string' }
});

/** The search bound to the store's filters and pagination, and `error` for the empty table. */
const { search, error: searchError } = watchPersonalTokensSearch({
    onError: (error) => notifyErrorMessages(addMessage, error)
});

/** Applies a new sort from the first page, keeping the URL in step. */
const { handleSearch } = useListSearch({
    filters,
    page: pageCurrent,
    search,
    onApplied: syncUrl
});

/** The header's sort state, kept in `filters.sort` so it travels in the URL and the request. */
const { sortBy } = useServerSort({ filters, apply: handleSearch });

/** The revoke's own blocked state: its confirm dialog is closed by the time the answer lands. */
const {
    message: rowActionError,
    report: reportRowActionError,
    clear: clearRowActionError
} = useBlockingError();

/** The confirm → write → toast pipeline, failing into {@link rowActionError}. */
const { runConfirmed } = useRowActions({
    report: reportRowActionError,
    clear: clearRowActionError
});

/**
 * Revokes one of the viewer's tokens after an explicit confirmation.
 *
 * @param token - The token to revoke.
 * @returns A promise settling once the viewer has answered and, on a yes, the revoke finished.
 */
const handleRevoke = (token: PersonalToken) =>
    runConfirmed({
        confirm: t('personal-tokens-list-page.confirm-revoke', { name: token.name }),
        action: () => revokeToken(token.id),
        success: t('personal-tokens-list-page.success-revoke')
    });
</script>

<template>
    <div id="personal-tokens-list-page">
        <p class="mb-4">{{ t('personal-tokens-list-page.intro') }}</p>

        <div class="mb-6 flex flex-wrap items-center gap-2">
            <PageSizeSelect v-model="pageSize" class="max-w-40" />
            <v-spacer />
            <v-btn
                v-if="session.can('create', 'PersonalToken')"
                color="secondary"
                data-test="personal-token-new"
                :to="routerLinkI18n({ name: 'PersonalTokenCreate' })"
            >
                <Plus :size="16" class="mr-1" aria-hidden="true" />
                {{ t('personal-tokens-list-page.button-create') }}
            </v-btn>
        </div>

        <InlineErrorAlert
            :message="rowActionError"
            class="mb-4"
            data-test="personal-tokens-row-action-error"
        />

        <PersonalTokensTable
            v-model:sort-by="sortBy"
            :items="searchError && isPlaceholder ? [] : pageItemList"
            :total="searchError ? undefined : totalItems"
            :loading="loading"
            :failed="Boolean(searchError)"
            :empty-text="t('personal-tokens-list-page.empty')"
            @revoke="handleRevoke"
        />

        <ListPagination v-model="pageCurrent" :length="pageTotal" />
    </div>
</template>
