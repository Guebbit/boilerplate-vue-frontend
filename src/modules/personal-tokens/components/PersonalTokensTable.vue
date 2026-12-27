<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PersonalTokensTable'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The table both token lists show. The server decides every row's `status` and `actions`; this only
 * draws them. The staff list also names the owner, and spells each permission as its raw rule id:
 * a word such as "Your account" would be false there.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useDisplay } from 'vuetify';
import type { PersonalToken } from '@types';
import { formatDate, formatDateTime, EMPTY_VALUE } from '@/infrastructure/utils/formatters.ts';
import { sortFieldsOf } from '@/infrastructure/utils/sort.ts';
import DataTable from '@/ui/organisms/DataTable.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import type { ThemeColor } from '@/ui/types.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { PersonalTokenSortItem } from '../enums.ts';
import { usePermissionWords } from '../composables/use-permission-words.ts';

/**
 * Component props.
 */
const { items, total, loading, failed, emptyText, showOwner } = defineProps<{
    /** The rows of the current page. */
    items: PersonalToken[];
    /** How many results there are, said to a screen reader; absent after a failed read. */
    total?: number;
    /** A read is in flight: rows cannot be revoked meanwhile. */
    loading: boolean;
    /** The last read failed: the empty table says so instead of claiming there is nothing. */
    failed: boolean;
    /** What the empty table says. */
    emptyText: string;
    /** The staff list: an owner column, and raw rule ids. */
    showOwner?: boolean;
}>();

/** A row button was pressed, or an owner's name. */
const emit = defineEmits<{
    revoke: [token: PersonalToken];
    owner: [id: string];
}>();

/** The table's sort, bound by the page. */
const sortBy = defineModel<{ key: string; order?: boolean | 'asc' | 'desc' }[]>('sortBy');

/** Translation function. */
const { t } = useI18n();

/** The words a permission chip uses on the person's own list. */
const { ruleWords } = usePermissionWords();

/** Below `sm` the table stacks its rows and sets each value to the right: the chips follow. */
const { xs } = useDisplay();

/** Row-action button size: bigger below `sm`, where a tap replaces a click. */
const rowActionSize = useTouchFriendlySize();

/** The columns the API can order by (the contract's `PersonalTokenSort` enum). */
const sortableKeys = sortFieldsOf(PersonalTokenSortItem);

/** The status chip's colour, one per `PersonalToken.status` the server can answer. */
const statusColor = {
    active: 'success',
    expired: 'warning',
    revoked: 'error',
    suspended: 'warning'
} as const satisfies Record<PersonalToken['status'], ThemeColor>;

/**
 * The columns. `owner`, `status` and `actions` read no field as-is: their cells are slots below.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const headers = computed<CoreDataTableHeader<PersonalToken>[]>(() => [
    { title: t('personal-tokens-list-page.column-name'), key: 'name' },
    ...(showOwner
        ? [
              {
                  title: t('personal-tokens-list-page.column-owner'),
                  key: 'owner',
                  synthetic: true as const
              }
          ]
        : []),
    { title: t('personal-tokens-list-page.column-public-prefix'), key: 'publicPrefix' },
    { title: t('personal-tokens-list-page.column-permissions'), key: 'permissions' },
    { title: t('personal-tokens-list-page.column-status'), key: 'status', synthetic: true },
    { title: t('personal-tokens-list-page.column-last-used-at'), key: 'lastUsedAt' },
    { title: t('personal-tokens-list-page.column-created-at'), key: 'createdAt' },
    { title: t('personal-tokens-list-page.column-expires-at'), key: 'expiresAt' },
    { title: t('personal-tokens-list-page.column-revoked-at'), key: 'revokedAt' },
    { title: t('personal-tokens-list-page.column-actions'), key: 'actions', synthetic: true }
]);
</script>

<template>
    <DataTable
        v-model:sort-by="sortBy"
        :server-sort-keys="sortableKeys"
        :headers="headers"
        :items="items"
        :total="total"
        :caption="
            t(
                showOwner
                    ? 'personal-tokens-all-page.table-caption'
                    : 'personal-tokens-list-page.table-caption'
            )
        "
        :loading="loading"
        :loading-text="t('generic.loading-state')"
        :no-data-text="failed ? t('generic.load-failed') : emptyText"
    >
        <template #[`item.name`]="{ item }">
            <span :class="{ 'opacity-muted': item.status === 'revoked' }">{{ item.name }}</span>
        </template>

        <template #[`item.owner`]="{ item }">
            <v-btn
                v-if="item.owner"
                variant="text"
                :size="rowActionSize"
                class="max-w-none min-w-0 px-0"
                data-test="personal-token-owner"
                :aria-label="
                    t('personal-tokens-list-page.button-owner-named', {
                        owner: item.owner.username
                    })
                "
                @click.stop="emit('owner', item.owner.id)"
            >
                {{ item.owner.username }}
            </v-btn>
            <span v-else data-test="personal-token-owner">
                {{ t('personal-tokens-list-page.owner-erased') }}
            </span>
        </template>

        <template #[`item.publicPrefix`]="{ item }">
            <span
                class="font-mono"
                :class="{ 'opacity-muted': item.status === 'revoked' }"
                data-test="personal-token-prefix"
            >
                {{ `pat_${item.publicPrefix}` }}
            </span>
        </template>

        <template #[`item.permissions`]="{ item }">
            <div class="flex flex-wrap gap-1 py-2" :class="{ 'justify-end': xs }">
                <v-chip
                    v-for="permission in item.permissions"
                    :key="permission"
                    size="small"
                    variant="tonal"
                    :color="item.status === 'revoked' ? undefined : 'tertiary'"
                >
                    {{ showOwner ? permission : ruleWords(permission) }}
                </v-chip>
            </div>
        </template>

        <template #[`item.status`]="{ item }">
            <v-chip
                size="small"
                variant="tonal"
                :color="statusColor[item.status]"
                data-test="personal-token-status"
                :data-status="item.status"
            >
                {{ t(`personal-tokens-list-page.status-${item.status}`) }}
            </v-chip>
        </template>

        <template #[`item.lastUsedAt`]="{ item }">
            <span data-test="personal-token-last-used" :data-used="item.lastUsedAt ? 'yes' : 'no'">
                {{
                    item.lastUsedAt
                        ? formatDate(item.lastUsedAt)
                        : t('personal-tokens-list-page.last-used-never')
                }}
            </span>
        </template>

        <template #[`item.createdAt`]="{ item }">
            <span data-test="personal-token-created">{{ formatDate(item.createdAt) }}</span>
        </template>

        <template #[`item.expiresAt`]="{ item }">
            <span data-test="personal-token-expires">{{ formatDateTime(item.expiresAt) }}</span>
        </template>

        <template #[`item.revokedAt`]="{ item }">
            {{ item.revokedAt ? formatDateTime(item.revokedAt) : EMPTY_VALUE }}
        </template>

        <template #[`item.actions`]="{ item }">
            <v-btn
                v-if="item.actions.revoke"
                :size="rowActionSize"
                variant="tonal"
                color="error"
                data-test="row-revoke"
                :aria-label="
                    t('personal-tokens-list-page.button-revoke-named', { name: item.name })
                "
                :disabled="loading"
                @click.stop="emit('revoke', item)"
            >
                {{ t('personal-tokens-list-page.button-revoke') }}
            </v-btn>
        </template>
    </DataTable>
</template>
