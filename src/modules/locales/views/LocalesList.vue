<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'LocalesListPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Route view: the languages board, a thin CRUD screen over the manifest — reads
 * `Language` rows, writes through the store's explicit language wrappers, and opens the
 * shared create/edit dialog.
 */
import ListEmptyState from '@/ui/molecules/ListEmptyState.vue';
import { computed, nextTick, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { BookOpenText, Languages, Plus, TriangleAlert } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useLocalesStore } from '../store.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useStaleRecord } from '@/infrastructure/utils/use-stale-record.ts';
import LanguageFormDialog from '../components/LanguageFormDialog.vue';
import DataTable from '@/ui/organisms/DataTable.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import type { Language } from '@types';
import { useDialogStore } from '@/ui/dialog.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { useAmbientError } from '@/infrastructure/utils/use-ambient-error.ts';
import { absentIs, isAnswered } from '@/infrastructure/utils/errors.ts';

/**
 * The languages board: every language the deployment offers, from both tiers, each stating what
 * it can actually do.
 *
 * The rows are `Language` — the merged manifest — so a row is not always editable: a
 * `static`-only language exists as deployed files alone, with no dynamic record behind it for the
 * admin routes to touch. Those rows show their facts and no buttons, which is the honest
 * rendering of "the API can answer in this, and nobody has registered it for translation".
 *
 * `active` never hides a row HERE: it only decides whether a visitor may select the language.
 * The admin's manifest includes every row, flag attached — the same enabled/disabled chip the
 * products and users lists wear — and the admin is the one who toggles it.
 */
const { t } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The locales store, held whole: its actions and its `storeToRefs` slice are both read.
 */
const localesStore = useLocalesStore();

/**
 * The locales store's reactive slice: the languages this build offers, the apps, the two
 * fallback settings, and whether a call is in flight.
 */
const { capabilities, apps, defaultLocale, fallbackLocale, loading } = storeToRefs(localesStore);

/**
 * Row-action button size: `small` on desktop, Vuetify's bigger default below `sm`, where a tap
 * replaces a click and `small` misses the WCAG touch-target recommendation.
 */
const rowActionSize = useTouchFriendlySize();

/**
 * Whether the create/edit dialog is open.
 */
const formOpen = ref(false);

/**
 * The language dialog, reached for its `applyServerErrors` when a save names a field.
 */
const languageDialog = ref<{
    applyServerErrors: (error: unknown, options: { onUnmapped: () => void }) => boolean;
}>();

/**
 * The row being edited; absent means the dialog is creating one.
 */
const editing = ref<Language | undefined>();

/**
 * The create/edit dialog's own blocked state — the form already validated clean, so anything here
 * is a save failure the dialog stays open for, rendered through its `error` slot.
 */
const {
    message: saveError,
    report: reportSaveError,
    warn: warnSaveError,
    clear: clearSaveError
} = useBlockingError();

/**
 * Columns of the languages board.
 */
const tableHeaders = computed<CoreDataTableHeader<Language>[]>(() => [
    { title: t('locales-list-page.column-tag'), key: 'tag' },
    { title: t('locales-list-page.column-name'), key: 'name' },
    { title: t('locales-list-page.column-native-name'), key: 'nativeName' },
    { title: t('locales-list-page.column-direction'), key: 'direction' },
    { title: t('locales-list-page.column-apps'), key: 'apps' },
    { title: t('locales-list-page.column-source'), key: 'source' },
    { title: t('locales-list-page.column-entries'), key: 'entryCount' },
    { title: t('locales-list-page.column-revision'), key: 'revision' },
    { title: t('locales-list-page.column-active'), key: 'active' },
    // Reads no field on the row: the cell is the `item.actions` slot below.
    { title: t('locales-list-page.column-actions'), key: 'actions', synthetic: true }
]);

/**
 * The language moved under the dialog's form: Save stays shut until "Reload latest".
 */
const conflict = ref(false);

/**
 * Opens the dialog with nothing being edited, i.e. a create.
 */
const openCreate = () => {
    editing.value = undefined;
    formOpen.value = true;
    conflict.value = false;
    clearSaveError();
};

/**
 * Opens the dialog against one row, and reads that language by its own URL: the list is not the
 * item read, and only that read hands the transport the `ETag` the save sends as `If-Match`. The
 * form is filled from the row, so a read that differs from it locks Save.
 */
const openEdit = (language: Language) => {
    editing.value = language;
    formOpen.value = true;
    conflict.value = false;
    clearSaveError();
    localesStore
        .fetchLanguage(language.tag)
        .then((fresh) => {
            if (!fresh || !formOpen.value || editing.value?.tag !== language.tag) return;
            conflict.value = (['name', 'nativeName', 'direction'] as const).some(
                (field) => fresh[field] !== language[field]
            );
        })
        .catch(onAmbientError);
};

/**
 * The save came back 412: the language changed since it was read (switched off, or renamed by a
 * peer). "Reload latest" re-reads it and reopens the dialog on the fresh copy, which also
 * refreshes the `ETag` the next save sends.
 */
const {
    isStale,
    handle: handleStaleSave,
    reloadLatest
} = useStaleRecord(
    { warn: warnSaveError, clear: clearSaveError },
    () =>
        editing.value
            ? localesStore
                  .fetchLanguage(editing.value.tag)
                  .then((fresh) => {
                      conflict.value = false;
                      formOpen.value = false;
                      // Closed for a tick so the dialog refills its form from the fresh row on reopening.
                      return nextTick().then(() => {
                          editing.value = fresh;
                          formOpen.value = true;
                      });
                  })
                  .catch(onAmbientError)
            : Promise.resolve(),
    conflict
);

/**
 * Reads the languages again after a write nobody answered (no response, or a proxy's 502 or 504):
 * it may have been done, and these rows are a plain store list that nothing else reads again. Not
 * awaited, so no button is held longer.
 *
 * @param error - The write's rejection.
 */
const rereadIfUnanswered = (error: unknown) => {
    if (!isAnswered(error) || absentIs(error, 502, 504))
        localesStore.fetchLanguages().catch(onAmbientError);
};

/**
 * Whether the dialog's own save is in flight; reading the language to edit is not.
 */
const savingLanguage = ref(false);

/**
 * Saves the dialog: a create when nothing was being edited, an edit otherwise.
 *
 * @param fields - What the form holds; `tag` only matters on create.
 * @returns A promise resolving once the write settles; a failure blocks the dialog in place
 *  ({@link saveError}) rather than closing it.
 */
const handleSave = (fields: {
    tag: string;
    name: string;
    nativeName: string;
    direction: Language['direction'];
    active: boolean;
}) => {
    // Enter or a script can submit past the locked button.
    if (conflict.value) return Promise.resolve();
    savingLanguage.value = true;
    const request = editing.value
        ? localesStore
              .editLanguage(editing.value.tag, {
                  name: fields.name,
                  nativeName: fields.nativeName,
                  direction: fields.direction
              })
              .then(() => addMessage(t('locales-list-page.success-edit')))
        : localesStore
              .createLanguage(fields)
              .then(() => addMessage(t('locales-list-page.success-create')));
    return request
        .finally(() => {
            savingLanguage.value = false;
        })
        .then(() => {
            formOpen.value = false;
        })
        .catch((error: unknown) => {
            if (handleStaleSave(error)) {
                // The store read the language again, and it is not what was sent.
                conflict.value = true;
                return;
            }
            rereadIfUnanswered(error);
            // A duplicate tag names its field; anything else blocks the dialog.
            if (languageDialog.value)
                languageDialog.value.applyServerErrors(error, {
                    onUnmapped: () => reportSaveError(error)
                });
            else reportSaveError(error);
        });
};

/**
 * The row actions' own blocked state (switch on, switch off, delete) — single writes, some behind
 * a confirm dialog, with nowhere per-row to host an alert; the board keeps working either way, so
 * one alert above it is where a failure belongs. The dialog's own save stays a toast — see
 * docs/understand/request-flow.md.
 */
const {
    message: deleteError,
    report: reportDeleteError,
    clear: clearDeleteError
} = useBlockingError();

/**
 * Switches a language on or off, as the row's own flag allows. The two are separate buttons, each
 * shown only when the server says it would be accepted.
 *
 * @param language - The row.
 * @param active - The state to move to.
 * @returns A promise settling once the write has; a failure blocks the board in place
 *  ({@link deleteError}).
 */
const handleSwitch = singleFlight((language: Language, active: boolean) => {
    clearDeleteError();
    return (
        active
            ? localesStore.activateLanguage(language.tag)
            : localesStore.deactivateLanguage(language.tag)
    )
        .then(() =>
            addMessage(
                t(
                    active
                        ? 'locales-list-page.success-activate'
                        : 'locales-list-page.success-deactivate',
                    {
                        tag: language.tag
                    }
                )
            )
        )
        .catch((error: unknown) => {
            rereadIfUnanswered(error);
            reportDeleteError(error);
        });
});

/**
 * Deletes a language and everything translated into it, after a confirmation that names the cost.
 *
 * Only offered once the server says the delete would be accepted (`actions.delete`). The API
 * deletes an active language directly; the friction is this confirm, which says so when the
 * language is live.
 *
 * @param language - The row being destroyed.
 * @returns A promise settling once the viewer has answered and, if they accepted, the deletion
 *  has finished; a failure blocks the board in place ({@link deleteError}).
 */
const handleDelete = singleFlight((language: Language) => {
    return useDialogStore()
        .confirm({
            message: t(
                language.active
                    ? 'locales-list-page.confirm-delete-active'
                    : 'locales-list-page.confirm-delete',
                { tag: language.tag, count: language.entryCount },
                language.entryCount
            ),
            confirmLabel: t('locales-list-page.button-delete-language'),
            color: 'error'
        })
        .then((accepted) => {
            if (!accepted) return;
            clearDeleteError();
            return localesStore
                .removeLanguage(language.tag)
                .then(() => addMessage(t('locales-list-page.success-delete')))
                .catch((error: unknown) => {
                    rereadIfUnanswered(error);
                    reportDeleteError(error);
                });
        });
});

/**
 * What kind of app an id is, for the chip's colour and hint; `frontend` until the registry answers.
 */
const appKind = (id: string) => apps.value.find((app) => app.id === id)?.kind ?? 'frontend';

/**
 * Toasts a background read's failure; these reads have no form to host an inline error.
 */
const onAmbientError = useAmbientError();

/**
 * Whether the languages read failed: the rows are the languages, so with none to show "no
 * languages" would be a lie. A failed apps read alone is only toasted.
 */
const loadFailed = ref(false);

/**
 * Reads the languages and the apps; both failures toast, and the languages' also sets
 * {@link loadFailed}.
 */
const load = () => {
    loadFailed.value = false;
    localesStore.fetchLanguages().catch((error: unknown) => {
        loadFailed.value = true;
        onAmbientError(error);
    });
    localesStore.fetchApps().catch(onAmbientError);
};

onMounted(load);
</script>

<template>
    <div id="locales-list-page">
        <div class="mb-4 flex flex-wrap items-center gap-3">
            <p class="max-w-2xl text-sm opacity-muted">{{ t('locales-list-page.intro') }}</p>
            <v-spacer />
            <v-btn
                variant="tonal"
                data-test="dictionary-link"
                :to="routerLinkI18n({ name: 'LocalesDictionary' })"
            >
                <BookOpenText :size="16" class="mr-1" aria-hidden="true" />
                {{ t('locales-list-page.button-dictionary') }}
            </v-btn>
            <v-btn color="secondary" data-test="language-create" @click="openCreate">
                <Plus :size="16" class="mr-1" aria-hidden="true" />
                {{ t('locales-list-page.button-create') }}
            </v-btn>
        </div>

        <InlineErrorAlert
            :message="deleteError"
            class="mb-4"
            data-test="locales-list-delete-error"
        />

        <ListEmptyState
            v-if="loadFailed && !loading && capabilities.length === 0"
            :title="t('locales-list-page.load-failed')"
            :icon="TriangleAlert"
            data-test="locales-load-failed"
        >
            <template #actions>
                <v-btn variant="tonal" data-test="locales-load-retry" @click="load">
                    {{ t('generic.retry') }}
                </v-btn>
            </template>
        </ListEmptyState>
        <ListEmptyState
            v-else-if="!loading && capabilities.length === 0"
            :title="t('locales-list-page.empty')"
            :icon="Languages"
        >
        </ListEmptyState>

        <DataTable
            v-else
            :headers="tableHeaders"
            :items="capabilities"
            :caption="t('locales-list-page.table-caption')"
            :loading="loading"
            :loading-text="t('generic.loading-state')"
            :no-data-text="t('generic.no-data')"
            item-value="tag"
        >
            <template #[`item.tag`]="{ item }">
                <span class="font-mono">{{ item.tag }}</span>
                <v-chip
                    v-if="item.tag === defaultLocale"
                    size="small"
                    variant="tonal"
                    color="primary"
                    class="ml-1"
                >
                    {{ t('locales-list-page.chip-default') }}
                </v-chip>
                <v-chip
                    v-else-if="item.tag === fallbackLocale"
                    size="small"
                    variant="tonal"
                    class="ml-1"
                >
                    {{ t('locales-list-page.chip-fallback') }}
                </v-chip>
            </template>

            <template #[`item.nativeName`]="{ item }">
                <span :lang="item.tag" :dir="item.direction">{{ item.nativeName }}</span>
            </template>

            <template #[`item.direction`]="{ item }">
                {{ t(`locales-list-page.direction-${item.direction}`) }}
            </template>

            <template #[`item.apps`]="{ item }">
                <div class="flex gap-1">
                    <v-chip
                        v-for="app in item.apps"
                        :key="app"
                        size="small"
                        variant="tonal"
                        :color="appKind(app) === 'backend' ? 'tertiary' : 'secondary'"
                    >
                        {{ localesStore.appLabel(app) }}
                    </v-chip>
                </div>
            </template>

            <template #[`item.source`]="{ item }">
                {{ t(`locales-list-page.source-${item.source}`) }}
            </template>

            <template #[`item.active`]="{ item }">
                <v-chip
                    size="small"
                    variant="tonal"
                    :color="item.active ? 'success' : 'error'"
                    data-test="language-active-chip"
                >
                    {{ item.active ? t('generic.enabled') : t('generic.disabled') }}
                </v-chip>
            </template>

            <template #[`item.actions`]="{ item }">
                <!--
                    A static-only language has no dynamic record behind it: nothing to list, edit
                    or delete until someone registers it with "Add language".
                -->
                <div
                    v-if="item.source !== 'static'"
                    class="flex flex-wrap gap-1 py-2"
                    :data-language="item.tag"
                >
                    <v-btn
                        :size="rowActionSize"
                        variant="tonal"
                        data-test="row-entries"
                        :aria-label="t('locales-list-page.button-entries-named', { tag: item.tag })"
                        :to="
                            routerLinkI18n({
                                name: 'LocaleEntries',
                                params: { tag: item.tag }
                            })
                        "
                    >
                        {{ t('locales-list-page.button-entries') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.update"
                        :size="rowActionSize"
                        variant="tonal"
                        color="secondary"
                        data-test="row-edit"
                        :aria-label="t('locales-list-page.button-edit-named', { tag: item.tag })"
                        @click="openEdit(item)"
                    >
                        {{ t('locales-list-page.button-edit') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.deactivate"
                        :size="rowActionSize"
                        variant="tonal"
                        data-test="row-deactivate"
                        :aria-label="
                            t('locales-list-page.button-deactivate-named', { tag: item.tag })
                        "
                        :disabled="loading"
                        @click="handleSwitch(item, false)"
                    >
                        {{ t('locales-list-page.button-deactivate') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.activate"
                        :size="rowActionSize"
                        variant="tonal"
                        color="success"
                        data-test="row-activate"
                        :aria-label="
                            t('locales-list-page.button-activate-named', { tag: item.tag })
                        "
                        :disabled="loading"
                        @click="handleSwitch(item, true)"
                    >
                        {{ t('locales-list-page.button-activate') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.delete"
                        :size="rowActionSize"
                        variant="tonal"
                        color="error"
                        data-test="row-delete"
                        :aria-label="t('locales-list-page.button-delete-named', { tag: item.tag })"
                        :disabled="loading"
                        @click="handleDelete(item)"
                    >
                        {{ t('locales-list-page.button-delete') }}
                    </v-btn>
                </div>
            </template>
        </DataTable>

        <!-- What the two chip colours in the Apps column mean, visible rather than a tooltip. -->
        <ul
            v-if="capabilities.length > 0"
            class="mt-3 flex list-none flex-col gap-1 p-0 text-sm"
            data-test="locales-app-legend"
        >
            <li
                v-for="kind in ['backend', 'frontend'] as const"
                :key="kind"
                class="flex items-center gap-2"
            >
                <v-chip
                    class="shrink-0"
                    size="small"
                    variant="tonal"
                    :color="kind === 'backend' ? 'tertiary' : 'secondary'"
                >
                    {{ t(`locales-list-page.app-kind-${kind}`) }}
                </v-chip>
                {{ t(`locales-list-page.app-${kind}-hint`) }}
            </li>
        </ul>

        <LanguageFormDialog
            ref="languageDialog"
            v-model="formOpen"
            :language="editing"
            :saving="savingLanguage"
            :reading="loading || conflict"
            @save="handleSave"
        >
            <template #error>
                <InlineErrorAlert
                    :message="saveError"
                    :type="isStale ? 'warning' : 'error'"
                    data-test="language-form-error"
                />
                <v-btn
                    v-if="isStale"
                    variant="tonal"
                    color="warning"
                    data-test="language-reload-latest"
                    @click="reloadLatest"
                >
                    {{ t('generic.action-reload-latest') }}
                </v-btn>
            </template>
        </LanguageFormDialog>
    </div>
</template>
