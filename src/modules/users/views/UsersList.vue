<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'UsersListPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Users list/search page. Wires the store's paginated search to a filter
 * form and a `DataTable`, with per-row view/edit/delete/hard-delete actions.
 */
import { computed } from 'vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { UserPlus } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useUsersStore } from '../store';
import { useUserAccessDialog } from '../composables/use-user-access-dialog.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { useAnyFilterChoice } from '@/ui/composables/use-any-filter-choice.ts';
import { formatDate, formatDeadline } from '@/infrastructure/utils/formatters.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import type { UserListItem } from '@types';

import { useListSearch } from '@/ui/composables/use-list-search.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useServerSort } from '@/ui/composables/use-server-sort.ts';
import { sortFieldsOf } from '@/infrastructure/utils/sort.ts';
import { DeletedFilter, UserSortItem } from '../enums.ts';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import ListSearchActions from '@/ui/molecules/ListSearchActions.vue';
import RowDeletedChip from '@/ui/molecules/RowDeletedChip.vue';
import DataTable from '@/ui/organisms/DataTable.vue';
import LazyImage from '@/ui/molecules/LazyImage.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import UserAccessDialog from '../components/UserAccessDialog.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { useRowActions } from '@/ui/composables/use-row-actions.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import {
    useDeletedFilterChoice,
    useDeletedFilterOptions
} from '@/ui/composables/use-deleted-filter-options.ts';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Users store actions.
 */
const { watchSearchUsers, applyAccessChange, deleteUser, hardDeleteUser, restoreUser } =
    useUsersStore();

/**
 * `UserAccessDialog`'s open state, target and picker options, plus the promise-returning
 * `request()` this row action awaits — see `use-user-access-dialog.ts`.
 */
const {
    isOpen: accessDialogOpen,
    target: accessDialogTarget,
    options: accessDialogOptions,
    request: requestAccessChange,
    confirm: confirmAccessChange,
    cancel: cancelAccessChange
} = useUserAccessDialog();

/**
 * Users store reactive state — filters, the current page window and the pagination counters.
 */
const {
    filters,
    pageItemList,
    isPlaceholder,
    selectedUserId,
    pageCurrent,
    pageSize,
    pageTotal,
    totalItems,
    loading
} = storeToRefs(useUsersStore());

/**
 * The session, for the create button: `create:User` is a key some staff roles lack. The row
 * actions are not the session's call: each row carries its own `actions` — the server's answer for
 * THIS admin on THIS account, key and rank together — and a button the backend would answer with
 * 403 is a button not to show.
 */
const session = useSessionStore();

/**
 * Row-action button size: `small` on desktop, Vuetify's bigger default below `sm`, where a tap
 * replaces a click and `small` misses the WCAG touch-target recommendation.
 */
const rowActionSize = useTouchFriendlySize();

/**
 * Options of the "Deleted" filter select.
 */
const deletedOptions = useDeletedFilterOptions();

/**
 * Options of the "active" filter select. The "all" row's value is `null`, not `undefined`
 * — Vuetify reads an `undefined` item value as "use the title", which would post the
 * translated label instead of no filter at all.
 *
 * @returns The localized options, re-translated on locale change.
 */
const activeOptions = computed(() => [
    { value: null, label: t('users-list-page.filter-active-all') },
    { value: true, label: t('users-list-page.filter-active-yes') },
    { value: false, label: t('users-list-page.filter-active-no') }
]);

/**
 * The "active" select's model: `null` (the "all" row) on screen, no `active` filter in
 * {@link filters}.
 */
const activeChoice = useAnyFilterChoice(
    () => filters.value.active,
    (value) => {
        filters.value.active = value;
    }
);

/**
 * The "Deleted" select's model: `exclude` on screen, no `deleted` filter in {@link filters}.
 */
const deletedChoice = useDeletedFilterChoice(
    () => filters.value.deleted,
    (value) => {
        filters.value.deleted = value;
    }
);

/**
 * Columns of the users table.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const tableHeaders = computed<CoreDataTableHeader<UserListItem>[]>(() => [
    /*
     * `synthetic` although `imageUrl` IS a field: the cell renders the picture, not the string,
     * and a sortable column of URLs is a control that offers an ordering nobody wants.
     */
    { title: t('users-list-page.column-image'), key: 'image', synthetic: true, width: '72px' },
    { title: t('users-list-page.column-id'), key: 'id' },
    { title: t('users-list-page.column-username'), key: 'username' },
    { title: t('users-list-page.column-email'), key: 'email' },
    { title: t('users-list-page.column-role'), key: 'role' },
    { title: t('users-list-page.column-active'), key: 'active' },
    { title: t('users-list-page.column-created-at'), key: 'createdAt' },
    // Reads no field on the row: the cell is the `item.actions` slot below.
    { title: t('users-list-page.column-actions'), key: 'actions', synthetic: true }
]);

/**
 * Keeps the filters and page in the URL: a deep link renders filtered, and a reload keeps the view.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: pageCurrent,
    pageSize: pageSize,
    params: {
        text: 'string',
        id: 'string',
        email: 'string',
        username: 'string',
        active: 'boolean',
        deleted: Object.values(DeletedFilter),
        sort: 'string'
    }
});

/**
 * Search function bound to the store's reactive `filters`/pagination, reporting
 * a failed request as a toast, and `error` (null after a success) for the table's empty text.
 * `partial`: a row is a list item, merged over a full account already
 * cached and never replacing it, so the detail page still reads the whole account.
 */
const { search, error: searchError } = watchSearchUsers({
    partial: true,
    // Staff act on these rows: a cached answer is never reused.
    staleTime: 0,
    onError: (error) => notifyErrorMessages(addMessage, error)
});

/**
 * Apply and clear, both restarting from the first page and keeping the URL in step.
 */
const { handleSearch, handleReset } = useListSearch({
    filters,
    page: pageCurrent,
    search,
    onApplied: syncUrl
});

/**
 * The columns the API can order by (the contract's `UserSort` enum) — the table's other headers
 * stay inert rather than reorder one page.
 */
const sortableKeys = sortFieldsOf(UserSortItem);

/**
 * The header's sort state, kept in `filters.sort` so it travels in the URL and the request.
 */
const { sortBy } = useServerSort({ filters, apply: handleSearch });

/**
 * The row actions' own blocked state — delete and hard-delete share one instance, since both
 * are write actions behind a confirm dialog rather than a form with its own field to block: the
 * table keeps working either way, so one alert above it is where a failure belongs. A search
 * failure is a different kind of thing (ambient, the table just hasn't refreshed) and keeps
 * toasting through {@link notifyErrorMessages} above — see docs/understand/request-flow.md.
 */
const {
    message: rowActionError,
    report: reportRowActionError,
    clear: clearRowActionError
} = useBlockingError();

/**
 * The row-write pipelines, straight and confirmed, failing into {@link rowActionError}.
 */
const { run, runConfirmed } = useRowActions({
    report: reportRowActionError,
    clear: clearRowActionError
});

/**
 * Deletes a user after an explicit confirmation.
 *
 * A soft delete, not a removal: the row leaves the default live list and stays reachable (with its
 * `row-deleted` badge) under the "Include deleted"/"Deleted only" filter. `deleteOne`'s own optimism drops the row from
 * local state outright, same as a hard delete would — reloaded afterwards for the same reason
 * {@link handleRestore} reloads, so the active filter's view of this row matches the server again.
 *
 * @param userId - Identifier of the user to delete.
 * @param username - The row's own display name, named in the confirmation so accepting or
 *  declining is about a specific user rather than "the one I last clicked".
 * @returns A promise settling once the viewer has answered and, if they accepted, the
 *  delete and the reload have finished; a failure blocks the list in place
 *  ({@link rowActionError}).
 */
const handleDelete = (userId: string, username: string) =>
    runConfirmed({
        confirm: t('users-list-page.confirm-delete', { name: username }),
        action: () => deleteUser(userId),
        success: t('users-list-page.success-delete'),
        afterwards: () => search(true)
    });

/**
 * Asks the admin to confirm restoring an account its OWNER asked to delete: erasure is the owner's
 * right and their own choice, so undoing it needs a deliberate yes and a warning about why.
 *
 * @param item - The row, named in the question.
 * @returns A promise resolving with the admin's answer.
 */
const confirmScheduledRestore = (item: UserListItem) =>
    useDialogStore().confirm({
        title: t('users-list-page.confirm-restore-scheduled-title'),
        message: t('users-list-page.confirm-restore-scheduled', { name: item.username }),
        confirmLabel: t('users-list-page.button-confirm-restore-scheduled'),
        color: 'warning'
    });

/**
 * Undoes a soft delete. An admin's own soft delete needs no confirmation: nothing is lost by it,
 * and a mistaken restore is one delete away. An account its owner asked to delete (`purgeAt` set)
 * does: see {@link confirmScheduledRestore}. The list is reloaded afterwards, since the active
 * filter may no longer match.
 *
 * @param item - The row to restore.
 * @returns A promise settling once the restore and the reload have finished; a failure blocks the
 *  list in place ({@link rowActionError}).
 */
const handleRestore = (item: UserListItem) =>
    (item.purgeAt ? confirmScheduledRestore(item) : Promise.resolve(true)).then((accepted) =>
        accepted
            ? run({
                  action: () => restoreUser(item.id),
                  success: t('users-list-page.success-restore'),
                  afterwards: () => search(true)
              })
            : undefined
    );

/**
 * Whether the page was left while a row action was still travelling.
 */
const pageGone = usePageGone();

/**
 * Opens `UserAccessDialog` for one row and, once the admin confirms a role or active-status
 * change, sends only the fields that actually changed — see `UserAccessDialog.vue`'s own note on
 * why an unchanged `role` must never reach the role door.
 *
 * @param item - The row's user, read for its id, display name and loaded role/active.
 * @returns A promise settling once the dialog closes and, if accepted, the update has finished; a
 *  failure blocks the list in place ({@link rowActionError}).
 */
const handleManageAccess = (item: UserListItem) =>
    requestAccessChange({
        id: item.id,
        name: item.username,
        role: item.role,
        active: item.active,
        actions: item.actions
    }).then((result) => {
        if (!result) return;
        clearRowActionError();
        return applyAccessChange(item.id, result)
            .then(() => addMessage(t('users-list-page.success-access-update')))
            .catch((error: unknown) =>
                // Once the page is gone, the toast has to name the action.
                reportRowActionError(
                    error,
                    pageGone() ? t('users-list-page.error-access') : undefined
                )
            );
    });

/**
 * Permanently deletes a user after an explicit confirmation. Unlike {@link handleDelete}, this
 * bypasses the soft-delete and cannot be undone.
 *
 * @param userId - Identifier of the user to hard-delete.
 * @param username - The row's own display name, named in the confirmation.
 * @returns A promise settling once the viewer has answered and, if they accepted, the
 *  hard-delete has finished; a failure blocks the list in place ({@link rowActionError}).
 */
const handleHardDelete = (userId: string, username: string) =>
    runConfirmed({
        confirm: t('users-list-page.confirm-hard-delete', { name: username }),
        action: () => hardDeleteUser(userId),
        success: t('users-list-page.success-hard-delete')
    });
</script>

<template>
    <div id="users-list-page">
        <v-card class="mb-6 p-5" variant="flat" border>
            <form novalidate @submit.prevent="handleSearch">
                <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    <v-text-field
                        v-model="filters.text"
                        :label="t('users-list-page.filter-text')"
                        data-test="filter-text"
                        maxlength="200"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.id"
                        :label="t('users-list-page.filter-id')"
                        data-test="filter-id"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.email"
                        :label="t('users-list-page.filter-email')"
                        data-test="filter-email"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.username"
                        :label="t('users-list-page.filter-username')"
                        data-test="filter-username"
                        hide-details
                    />
                    <v-select
                        v-model="activeChoice"
                        :label="t('users-list-page.filter-active')"
                        :items="activeOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-active"
                        hide-details
                    />
                    <v-select
                        v-model="deletedChoice"
                        :label="t('generic.filter-deleted')"
                        :items="deletedOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-deleted"
                        hide-details
                    />
                    <PageSizeSelect v-model="pageSize" />
                </div>
                <ListSearchActions @reset="handleReset">
                    <v-spacer />
                    <v-btn
                        v-if="session.can('create', 'User')"
                        color="secondary"
                        :to="routerLinkI18n({ name: 'UserCreate' })"
                    >
                        <UserPlus :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('users-list-page.button-create-user') }}
                    </v-btn>
                </ListSearchActions>
            </form>
        </v-card>

        <InlineErrorAlert
            :message="rowActionError"
            class="mb-4"
            data-test="users-list-row-action-error"
        />

        <DataTable
            v-model="selectedUserId"
            v-model:sort-by="sortBy"
            :server-sort-keys="sortableKeys"
            :headers="tableHeaders"
            :items="searchError && isPlaceholder ? [] : pageItemList"
            :total="searchError ? undefined : totalItems"
            :caption="t('users-list-page.table-caption')"
            :loading="loading"
            :loading-text="t('generic.loading-state')"
            :no-data-text="searchError ? t('generic.load-failed') : t('generic.no-data')"
        >
            <template #[`item.image`]="{ item }">
                <LazyImage
                    :src="item.imageUrl"
                    :thumbnail-src="item.thumbnailUrl"
                    :alt="t('users-list-page.image-alt', { name: item.username })"
                    :width="56"
                    :height="56"
                    rounded-class="rounded-full"
                />
            </template>

            <template #[`item.role`]="{ item }">
                <v-chip v-if="item.role" size="small" variant="tonal" color="tertiary">
                    {{ item.role }}
                </v-chip>
                <span v-else class="opacity-muted">—</span>
            </template>

            <template #[`item.active`]="{ item }">
                <v-chip
                    v-if="!item.deletedAt || !item.active"
                    size="small"
                    variant="tonal"
                    :color="item.active ? 'success' : 'error'"
                >
                    {{ item.active ? t('generic.enabled') : t('generic.disabled') }}
                </v-chip>
                <RowDeletedChip v-if="item.deletedAt" />
                <v-chip
                    v-if="item.purgeAt"
                    size="small"
                    variant="tonal"
                    color="warning"
                    class="ml-1 h-auto py-1 whitespace-normal"
                    data-test="row-erases-on"
                >
                    {{
                        t('users-list-page.chip-erases-on', { date: formatDeadline(item.purgeAt) })
                    }}
                </v-chip>
            </template>

            <template #[`item.createdAt`]="{ item }">
                {{ formatDate(item.createdAt) }}
            </template>

            <template #[`item.actions`]="{ item }">
                <div class="flex flex-wrap gap-1 py-2">
                    <v-btn
                        :size="rowActionSize"
                        variant="tonal"
                        data-test="row-view"
                        :aria-label="
                            t('users-list-page.button-view-named', { name: item.username })
                        "
                        :to="routerLinkI18n({ name: 'UserTarget', params: { id: item.id } })"
                    >
                        {{ t('users-list-page.button-view') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions?.update"
                        :size="rowActionSize"
                        variant="tonal"
                        color="secondary"
                        data-test="row-edit"
                        :aria-label="
                            t('users-list-page.button-edit-named', { name: item.username })
                        "
                        :to="routerLinkI18n({ name: 'UserEdit', params: { id: item.id } })"
                    >
                        {{ t('users-list-page.button-edit') }}
                    </v-btn>
                    <v-btn
                        v-if="
                            item.actions?.assignRole ||
                            item.actions?.activate ||
                            item.actions?.deactivate
                        "
                        :size="rowActionSize"
                        variant="tonal"
                        color="secondary"
                        data-test="row-access"
                        :aria-label="
                            t('users-list-page.button-access-named', { name: item.username })
                        "
                        :disabled="loading"
                        @click.stop="handleManageAccess(item)"
                    >
                        {{ t('users-list-page.button-access') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions?.restore"
                        :size="rowActionSize"
                        variant="tonal"
                        color="success"
                        data-test="row-restore"
                        :aria-label="
                            t('users-list-page.button-restore-named', { name: item.username })
                        "
                        :disabled="loading"
                        @click.stop="handleRestore(item)"
                    >
                        {{ t('users-list-page.button-restore') }}
                    </v-btn>
                    <v-btn
                        v-else-if="item.actions?.delete"
                        :size="rowActionSize"
                        variant="tonal"
                        color="error"
                        data-test="row-delete"
                        :aria-label="
                            t('users-list-page.button-delete-named', { name: item.username })
                        "
                        :disabled="loading"
                        @click.stop="handleDelete(item.id!, item.username)"
                    >
                        {{ t('users-list-page.button-delete') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions?.hardDelete"
                        :size="rowActionSize"
                        variant="tonal"
                        color="error"
                        data-test="row-hard-delete"
                        :aria-label="
                            t('users-list-page.button-hard-delete-named', { name: item.username })
                        "
                        :disabled="loading"
                        @click.stop="handleHardDelete(item.id!, item.username)"
                    >
                        {{ t('users-list-page.button-hard-delete') }}
                    </v-btn>
                </div>
            </template>
        </DataTable>

        <ListPagination v-model="pageCurrent" :length="pageTotal" />

        <UserAccessDialog
            v-model="accessDialogOpen"
            :target="accessDialogTarget"
            :options="accessDialogOptions"
            @confirm="confirmAccessChange"
            @cancel="cancelAccessChange"
        />
    </div>
</template>
