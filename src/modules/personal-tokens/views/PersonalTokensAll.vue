<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PersonalTokensAllPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Everyone's personal tokens, for staff: filtered by a token's public name or its owner, revoked
 * from the row.
 *
 * The one text box must never hold a whole token: the URL helper writes the live filters into the
 * address on every page change, so the value is cut to its public name as it is typed. A link's own
 * is cut by the router (`src/app/router/index.ts`), and here when only part of the secret is left.
 */
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import type { PersonalToken } from '@types';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { canAccess } from '@/kernel/route-access.ts';
import { linkIfRouted } from '@/kernel/route-link.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { toKeyName, writeKeyName } from '@/infrastructure/utils/credential-name.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useListSearch } from '@/ui/composables/use-list-search.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useRowActions } from '@/ui/composables/use-row-actions.ts';
import { useServerSort } from '@/ui/composables/use-server-sort.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import ListSearchActions from '@/ui/molecules/ListSearchActions.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import { useAllPersonalTokensStore } from '../stores/all.ts';
import PersonalTokensTable from '../components/PersonalTokensTable.vue';

/** Translation function. */
const { t } = useI18n();

/** Toast dispatcher, used to report every outcome to the visitor. */
const { addMessage } = useNotificationsStore();

/** The session: who is looking (revoking one's own token mails nobody), and the audit link's gate. */
const session = useSessionStore();

/** The router, for the audit link in the revoke question. */
const router = useRouter();

/** Staff store actions. */
const { watchAllPersonalTokensSearch, revokeToken } = useAllPersonalTokensStore();

/** The current page window, the pagination counters and the filters. */
const {
    filters,
    pageItemList,
    isPlaceholder,
    pageCurrent,
    pageSize,
    pageTotal,
    totalItems,
    loading
} = storeToRefs(useAllPersonalTokensStore());

/** Keeps the filters, page and page size in the URL. */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: pageCurrent,
    pageSize,
    params: { credential: 'string', owner: 'string', sort: 'string' }
});

// The router cuts a whole token out of the link. This cuts one whose end was lost in the copying.
const openedCredential = filters.value.credential;

const openedName = toKeyName(openedCredential);

if (openedName !== openedCredential) {
    filters.value.credential = openedName;
    syncUrl();
}

/** The search bound to the store's filters and pagination, and `error` for the empty table. */
const { search, error: searchError } = watchAllPersonalTokensSearch({
    onError: (error) => notifyErrorMessages(addMessage, error)
});

/** Apply and clear, both restarting from the first page and keeping the URL in step. */
const { handleSearch, handleReset } = useListSearch({
    filters,
    page: pageCurrent,
    search,
    onApplied: syncUrl
});

/** The header's sort state, kept in `filters.sort` so it travels in the URL and the request. */
const { sortBy } = useServerSort({ filters, apply: handleSearch });

/**
 * The text box's value, cut before it reaches the filters.
 *
 * @param value - What was typed or pasted.
 */
const setCredential = (value: string) => writeKeyName(filters.value, value);

/**
 * Narrows the list to one account: the token filter is dropped, or only the found token would show.
 *
 * @param id - The owner's account id.
 * @returns A promise settling once the list is loaded.
 */
const showOwner = (id: string) => {
    const { credential: _credential, ...rest } = filters.value;
    filters.value = { ...rest, owner: id };
    return handleSearch();
};

/**
 * Drops the owner filter and searches again.
 *
 * @returns A promise settling once the list is loaded.
 */
const removeOwner = () => {
    const { owner: _owner, ...rest } = filters.value;
    filters.value = rest;
    return handleSearch();
};

/** The filtered owner's name as the rows say it, else their id. */
const ownerName = computed(
    () =>
        pageItemList.value.find((row) => row.owner?.id === filters.value.owner)?.owner?.username ??
        filters.value.owner ??
        ''
);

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
 * The question of a revoke: the owner is told by mail, unless the token is the viewer's own.
 *
 * @param token - The token to revoke.
 */
const revokeQuestion = (token: PersonalToken): string => {
    if (token.owner && token.owner.id === session.viewer?.id)
        return t('personal-tokens-list-page.confirm-revoke', { name: token.name });
    return token.owner
        ? t('personal-tokens-all-page.confirm-revoke', {
              name: token.name,
              owner: token.owner.username
          })
        : t('personal-tokens-all-page.confirm-revoke-unknown-owner', { name: token.name });
};

/**
 * Revokes anyone's token after an explicit confirmation.
 *
 * @param token - The token to revoke.
 * @returns A promise settling once the viewer has answered and, on a yes, the revoke finished.
 */
const handleRevoke = (token: PersonalToken) => {
    // The audit trail is a sibling's route, reached by name and only if this build ships it.
    // The stored name of a token is `pat_` + the list's `publicPrefix`.
    const trail = linkIfRouted(router, 'AuditLog', undefined, {
        'audit-credential': `pat_${token.publicPrefix}`
    });
    // Offered only to a visitor the route lets in (`read:AuditLog`), as the History link is.
    const mayRead = trail && canAccess(router.resolve(trail).meta, session);

    return runConfirmed({
        confirm: revokeQuestion(token),
        ...(mayRead && {
            link: {
                to: routerLinkI18n(trail),
                label: t('personal-tokens-all-page.link-token-trail'),
                note: t('personal-tokens-all-page.note-token-trail')
            }
        }),
        action: () => revokeToken(token.id),
        success: t('personal-tokens-list-page.success-revoke')
    });
};
</script>

<template>
    <div id="personal-tokens-all-page">
        <v-card class="mb-6 p-5" variant="flat" border>
            <form novalidate @submit.prevent="handleSearch">
                <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                    <v-text-field
                        :model-value="filters.credential ?? ''"
                        :label="t('personal-tokens-all-page.filter-credential')"
                        name="credential"
                        autocomplete="off"
                        data-test="filter-credential"
                        hide-details
                        @update:model-value="setCredential"
                    />
                    <PageSizeSelect v-model="pageSize" />
                </div>
                <ListSearchActions @reset="handleReset" />
            </form>
        </v-card>

        <div v-if="filters.owner" class="mb-4">
            <v-chip
                closable
                data-test="personal-token-owner-chip"
                :close-label="t('personal-tokens-all-page.button-remove-owner')"
                @click:close="removeOwner"
            >
                {{ t('personal-tokens-all-page.chip-owner', { owner: ownerName }) }}
            </v-chip>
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
            :empty-text="t('personal-tokens-all-page.empty')"
            show-owner
            @revoke="handleRevoke"
            @owner="showOwner"
        />

        <ListPagination v-model="pageCurrent" :length="pageTotal" />
    </div>
</template>
