<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'HeldAccountsPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The staff page of held accounts: every account the shop paused or flagged for review, with its
 * hold and the actions on it. A person pauses an account here (a row's "Replace the hold", or the
 * picker above the table for any other account), ends a pause, or marks a flag reviewed; ending
 * a pause is also the review and restarts the count of cancellations.
 */
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useAnyFilterChoice } from '@/ui/composables/use-any-filter-choice.ts';
import { useListSearch } from '@/ui/composables/use-list-search.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useRowActions } from '@/ui/composables/use-row-actions.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import DataTable from '@/ui/organisms/DataTable.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import ListSearchActions from '@/ui/molecules/ListSearchActions.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import type { HeldAccount, PlacePurchaseHoldRequest } from '@types';
import UserPurchaseHoldDialog from '../components/UserPurchaseHoldDialog.vue';
import { useAccountPicker } from '../composables/use-account-picker.ts';
import { usePurchaseHoldsStore } from '../purchase-holds-store';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The session: placing and lifting are `update:PurchaseHold`, a key the support desk lacks, and
 * the picker reads accounts, which is `read:User`.
 */
const session = useSessionStore();

/**
 * Row-action button size: bigger below `sm`, where a tap replaces a click.
 */
const rowActionSize = useTouchFriendlySize();

/**
 * The list's state: rows, filters and the pager.
 */
const store = usePurchaseHoldsStore();

const { items, filters, pageCurrent, pageSize, pageTotal, loading } = storeToRefs(store);

/**
 * Whether the viewer may place and lift holds.
 */
const canManage = computed(() => session.can('update', 'PurchaseHold'));

/**
 * Options of the "held right now" filter: everyone with a record, or only paused checkouts.
 */
const heldOptions = computed(() => [
    { value: null, label: t('held-accounts-page.filter-held-all') },
    { value: true, label: t('held-accounts-page.filter-held-yes') }
]);

/**
 * Options of the "needs review" filter: everyone, or only the flagged accounts nobody acted on.
 */
const reviewOptions = computed(() => [
    { value: null, label: t('held-accounts-page.filter-review-all') },
    { value: true, label: t('held-accounts-page.filter-review-yes') }
]);

/**
 * The two selects' models: `null` (the "any" row) on screen, no filter in the store.
 */
const heldChoice = useAnyFilterChoice(
    () => filters.value.held,
    (value) => {
        filters.value.held = value === true ? true : undefined;
    }
);

const reviewChoice = useAnyFilterChoice(
    () => filters.value.review,
    (value) => {
        filters.value.review = value === true ? true : undefined;
    }
);

/**
 * Columns of the table.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const tableHeaders = computed<CoreDataTableHeader<HeldAccount>[]>(() => [
    { title: t('held-accounts-page.column-username'), key: 'username' },
    { title: t('held-accounts-page.column-email'), key: 'email' },
    { title: t('held-accounts-page.column-hold'), key: 'hold', synthetic: true },
    { title: t('held-accounts-page.column-review'), key: 'flaggedAt' },
    { title: t('held-accounts-page.column-actions'), key: 'actions', synthetic: true }
]);

/**
 * Whether the last read failed, so an empty table says so instead of "nothing held".
 */
const loadFailed = ref(false);

/**
 * Reads the page, reporting a failure as a toast (ambient: the table has not refreshed) and in
 * {@link loadFailed}.
 *
 * @returns A promise that always settles.
 */
const search = (): Promise<void> => {
    loadFailed.value = false;
    return store.load().catch((error: unknown) => {
        loadFailed.value = true;
        notifyErrorMessages(addMessage, error);
    });
};

/**
 * Keeps the filters and page in the URL: a deep link renders filtered, and a reload keeps the view.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: pageCurrent,
    pageSize,
    params: { held: 'boolean', review: 'boolean' }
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
 * The write pipelines' own blocked state: a failed place or lift is told in place above the table.
 */
const {
    message: rowActionError,
    report: reportRowActionError,
    clear: clearRowActionError
} = useBlockingError();

/**
 * The row-write pipeline, failing into {@link rowActionError}.
 */
const { run } = useRowActions({ report: reportRowActionError, clear: clearRowActionError });

/**
 * The account the hold dialog is open for, or `undefined` while it is closed.
 */
const holdTarget = ref<{ id: string; name: string }>();

const holdDialogOpen = computed({
    get: () => holdTarget.value !== undefined,
    set: (open) => {
        if (!open) holdTarget.value = undefined;
    }
});

/**
 * The picker above the table: pick any account, then pause its checkout.
 */
const {
    query: accountQuery,
    options: accountOptions,
    search: searchAccounts,
    pick: pickAccount
} = useAccountPicker();

const pickedAccount = ref<string | null>(null);

/**
 * Pins the picked account and keeps its id.
 *
 * @param id - The picked account id; falsy clears it.
 */
const setPickedAccount = (id: string | null | undefined) => {
    pickAccount(id);
    pickedAccount.value = id ?? null;
};

/**
 * Opens the dialog for the account the picker holds.
 */
const handlePickedHold = () => {
    const option = accountOptions.value.find(({ value }) => value === pickedAccount.value);
    if (option) holdTarget.value = { id: option.value, name: option.title };
};

/**
 * Writes the hold the dialog confirmed, then closes it.
 *
 * @param hold - The end date and optional note.
 * @returns A promise settling once the write finished; a failure blocks in place.
 */
const handleSetHold = (hold: PlacePurchaseHoldRequest) => {
    const target = holdTarget.value;
    holdTarget.value = undefined;
    if (!target) return Promise.resolve();

    return run({
        action: () => store.placeHold(target.id, hold),
        success: t('held-accounts-page.success-hold-set')
    });
};

/**
 * Lifts the hold at once, no confirmation: it only favours the buyer and is redone by pausing
 * checkout again. With no hold in force it is the review alone.
 *
 * @param item - The row.
 * @returns A promise settling once the write finished; a failure blocks in place.
 */
const handleLift = (item: HeldAccount) =>
    run({
        action: () => store.liftHold(item.userId),
        success: t(
            item.hold
                ? 'held-accounts-page.success-hold-lifted'
                : 'held-accounts-page.success-marked-reviewed',
            { name: item.username }
        )
    });

/**
 * The hold line of a row: who paused it, until when, and the buyer's note.
 *
 * @param hold - The hold in force.
 * @returns The sentence.
 */
const holdLine = (hold: NonNullable<HeldAccount['hold']>): string => {
    const line = t(
        hold.reason === 'staff'
            ? 'held-accounts-page.hold-staff'
            : 'held-accounts-page.hold-automatic',
        { date: formatDateTime(hold.until), setAt: formatDateTime(hold.setAt) }
    );
    return hold.note
        ? t('held-accounts-page.hold-with-note', {
              hold: line,
              note: t('held-accounts-page.hold-note', { note: hold.note })
          })
        : line;
};

onMounted(() => {
    // `search` reports its own failure as a toast; the catch only closes the chain.
    void search().catch(() => undefined);
});
</script>

<template>
    <div id="held-accounts-page">
        <v-card class="mb-6 p-5">
            <form novalidate @submit.prevent="handleSearch">
                <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                    <v-select
                        v-model="heldChoice"
                        :label="t('held-accounts-page.filter-held')"
                        :items="heldOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-held"
                        hide-details
                    />
                    <v-select
                        v-model="reviewChoice"
                        :label="t('held-accounts-page.filter-review')"
                        :items="reviewOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-review"
                        hide-details
                    />
                    <PageSizeSelect v-model="pageSize" />
                </div>
                <ListSearchActions @reset="handleReset" />
            </form>
        </v-card>

        <v-card v-if="canManage && session.can('read', 'User')" class="mb-6 p-5">
            <h2 class="mb-2 text-base font-medium">{{ t('held-accounts-page.title-place') }}</h2>
            <div class="flex items-start gap-2">
                <!--
                    Vuetify v-autocomplete: `search` is the typed text, `no-filter` leaves filtering
                    to the server's own search.
                    https://vuetifyjs.com/en/api/v-autocomplete/
                -->
                <v-autocomplete
                    :model-value="pickedAccount"
                    :search="accountQuery"
                    :items="accountOptions"
                    item-title="title"
                    item-value="value"
                    no-filter
                    :label="t('held-accounts-page.label-account')"
                    data-test="held-account-picker"
                    hide-details
                    @update:model-value="setPickedAccount"
                    @update:search="searchAccounts"
                />
                <v-btn
                    color="primary"
                    :disabled="!pickedAccount"
                    data-test="held-place"
                    @click="handlePickedHold"
                >
                    {{ t('held-accounts-page.button-place') }}
                </v-btn>
            </div>
        </v-card>

        <InlineErrorAlert
            :message="rowActionError"
            class="mb-4"
            data-test="held-accounts-row-action-error"
        />

        <DataTable
            :headers="tableHeaders"
            :items="items"
            item-value="userId"
            :caption="t('held-accounts-page.table-caption')"
            :loading="loading"
            :loading-text="t('generic.loading-state')"
            :no-data-text="loadFailed ? t('generic.load-failed') : t('held-accounts-page.empty')"
        >
            <template #[`item.hold`]="{ item }">
                <v-chip
                    v-if="item.hold"
                    size="small"
                    variant="tonal"
                    color="warning"
                    data-test="row-purchase-hold"
                >
                    {{ t('held-accounts-page.chip-held') }}
                </v-chip>
                <p v-if="item.hold" class="mt-1 text-sm">{{ holdLine(item.hold) }}</p>
                <span v-else class="opacity-muted">{{ t('held-accounts-page.hold-none') }}</span>
            </template>

            <template #[`item.flaggedAt`]="{ item }">
                <v-chip
                    v-if="item.flaggedAt"
                    size="small"
                    variant="tonal"
                    color="info"
                    data-test="row-needs-review"
                >
                    {{
                        t('held-accounts-page.chip-review', {
                            date: formatDateTime(item.flaggedAt)
                        })
                    }}
                </v-chip>
                <span v-else class="opacity-muted">—</span>
            </template>

            <template #[`item.actions`]="{ item }">
                <div class="flex flex-wrap gap-1">
                    <v-btn
                        :size="rowActionSize"
                        variant="tonal"
                        data-test="row-view"
                        :aria-label="
                            t('held-accounts-page.button-view-named', { name: item.username })
                        "
                        :to="routerLinkI18n({ name: 'UserTarget', params: { id: item.userId } })"
                    >
                        {{ t('held-accounts-page.button-view') }}
                    </v-btn>
                    <v-btn
                        v-if="canManage"
                        :size="rowActionSize"
                        variant="tonal"
                        color="secondary"
                        data-test="row-replace-hold"
                        :aria-label="
                            t('held-accounts-page.button-place-named', { name: item.username })
                        "
                        :disabled="loading"
                        @click.stop="holdTarget = { id: item.userId, name: item.username }"
                    >
                        {{
                            t(
                                item.hold
                                    ? 'held-accounts-page.button-replace'
                                    : 'held-accounts-page.button-place-row'
                            )
                        }}
                    </v-btn>
                    <v-btn
                        v-if="canManage"
                        :size="rowActionSize"
                        variant="tonal"
                        color="success"
                        data-test="row-lift-hold"
                        :aria-label="
                            t(
                                item.hold
                                    ? 'held-accounts-page.button-lift-named'
                                    : 'held-accounts-page.button-mark-reviewed-named',
                                { name: item.username }
                            )
                        "
                        :disabled="loading"
                        @click.stop="handleLift(item)"
                    >
                        {{
                            t(
                                item.hold
                                    ? 'held-accounts-page.button-lift'
                                    : 'held-accounts-page.button-mark-reviewed'
                            )
                        }}
                    </v-btn>
                </div>
            </template>
        </DataTable>

        <ListPagination v-model="pageCurrent" :length="pageTotal" @update:model-value="search" />

        <UserPurchaseHoldDialog
            v-model="holdDialogOpen"
            :target="holdTarget"
            @confirm="handleSetHold"
            @cancel="holdTarget = undefined"
        />
    </div>
</template>
