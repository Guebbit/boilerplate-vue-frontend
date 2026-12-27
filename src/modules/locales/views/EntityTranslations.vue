<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'EntityTranslationsPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The generic translation door's own screen: `GET`/`PATCH /translations/{entityType}/{id}`, one
 * tab per language but the default that the entity has a row for, each showing the entity's own
 * text (the default language) read-only beside it and flagged when it is out of date. Reachable for any `translatables`-registered entity,
 * from the page of that record (a note's page, the shop's product form). The field
 * set comes from the response's own `fields`, the registry's declared list for this entity type —
 * never guessed from whatever the fetched rows happen to carry, which would offer nothing for a
 * field no row has filled in yet.
 *
 * Gated on `translations.read` (the route's `meta.can`) for entry, and `translations.update` for
 * the save — the same two keys the API checks, asked of the rules it published.
 */
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { cloneDeep } from 'lodash-es';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { ArrowLeft } from 'lucide-vue-next';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useLocalesStore } from '../store.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useStaleRecord } from '@/infrastructure/utils/use-stale-record.ts';
import { useTranslationTabOrder } from '@/ui/composables/use-translation-tab-order.ts';
import TranslationTabs from '@/ui/organisms/TranslationTabs.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import type { Translation } from '@types';
import { keepTypedSince, toUpdateEntityTranslationsBody, type TranslationDrafts } from '../domain';

/**
 * Localized dictionary helper.
 */
const { t } = useI18n();

/**
 * Current route, read for `:entityType`/`:id`.
 */
const route = useRoute();

/**
 * Toast dispatcher.
 */
const { addMessage } = useNotificationsStore();

/**
 * The locales store: the language manifest (for the tab universe) and the two generic
 * translation actions.
 */
const localesStore = useLocalesStore();

/**
 * The manifest and its fallback locale. The manifest is every language the caller may write into:
 * a switched-off one (`active: false`) reaches only staff holding `readAll:Locale`, and the tab bar
 * offers it as a draft. `loading` is any read or write in flight; `saving` is the save alone.
 */
const {
    capabilities,
    fallbackLocale,
    loading,
    savingEntityTranslations: saving
} = storeToRefs(localesStore);

/**
 * The session, for the two rules this screen renders from: `translations.read` to enter, and
 * `translations.update` for the save. They are separate keys, so a reader sees the languages a
 * product has and no way to change them.
 */
const session = useSessionStore();

/**
 * The entity this screen edits, from the route.
 */
const entityType = computed(() => String(route.params.entityType));

/** The entity's id, from the route. */
const entityId = computed(() => String(route.params.id));

/**
 * The entity's own text, in the default language, as last fetched: what every tab is a copy of,
 * shown read-only beside each field.
 */
const source = ref<Record<string, string>>({});

/**
 * Which locales' rows were written from a text that is not the entity's current one, as last fetched.
 */
const outdatedTags = ref<string[]>([]);

/**
 * The languages a tab can be opened for: every one but the default, which is the entity's own text
 * and never a translation.
 */
const translatableLocales = computed(() =>
    capabilities.value.filter(({ tag }) => tag !== fallbackLocale.value)
);

/**
 * The rows as last fetched, kept around so `handleAddLocale` can restore a removed-then-readded
 * tab's original content instead of blanking it.
 */
const rows = ref<Translation[]>([]);

/**
 * This entity's translatable fields, as declared by the `translatables` registry — the response's
 * own `fields`, not discovered from whichever rows happen to have a value already.
 */
const fieldNames = ref<string[]>([]);

/**
 * The editable draft, one entry per open locale: an object to upsert, or `null` for a tab marked
 * for removal — the same three-way shape `UpdateEntityTranslationsRequest` uses; blank fields become `null`
 * on the way out ({@link toUpdateEntityTranslationsBody}).
 */
const drafts = ref<Record<string, Record<string, string> | null>>({});

/**
 * Which locales the LAST fetch actually had a row for — removing one of these sends `null`;
 * removing a tab opened only this session just drops it.
 */
const originalTags = ref<string[]>([]);

/**
 * Which language tabs are open, fallback locale first — derived from `drafts` itself. Shared with
 * the product create/edit forms, which read a differently-shaped record for the same ordering —
 * see `useTranslationTabOrder`.
 */
const openTags = useTranslationTabOrder(() => drafts.value, fallbackLocale);

/**
 * The tab currently shown.
 */
const activeTab = ref<string>();

/**
 * Order-independent text form of the drafts: a removed tab is `null`, a tab opened this session is
 * an extra key, and re-adding a closed tab must not read as a change just because the key order moved.
 *
 * @param value - The drafts to describe.
 * @returns A string that is equal for equal drafts.
 */
const snapshotOf = (value: Record<string, Record<string, string> | null>) =>
    JSON.stringify(
        Object.entries(value)
            .toSorted(([a], [b]) => a.localeCompare(b))
            .map(([tag, fields]) => [
                tag,
                fields && Object.entries(fields).toSorted(([a], [b]) => a.localeCompare(b))
            ])
    );

/**
 * What the server holds, as `load()` last read it. The drafts may differ from it straight away:
 * words typed while a save travelled are kept.
 */
const baseline = ref(snapshotOf({}));

/**
 * Whether the drafts differ from the last load: edited text, a tab opened or a tab marked for removal.
 */
const isDirty = computed(() => snapshotOf(drafts.value) !== baseline.value);

/**
 * Warns before unsaved translations are lost to a navigation. No `markSaved`: a save reloads in
 * place, which re-baselines the drafts.
 */
useLeaveGuard(isDirty, () => session.isAuth);

/**
 * (Re)loads the manifest and this entity's translation rows, then rebuilds the drafts.
 *
 * @param sent - The drafts a save just sent: words typed since stay, unsaved, and so does the open
 *  tab. Absent, the drafts are the server's.
 * @returns A promise resolving once the screen's state reflects the server's.
 */
const load = (sent?: TranslationDrafts) => {
    return Promise.all([
        /**
         * Refetched on every load, not cached for the session: who is signed in decides whether the
         * manifest carries the draft languages, and a session can change under an open store.
         */
        localesStore.fetchLanguages(),
        localesStore.fetchEntityTranslations(entityType.value, entityId.value)
    ])
        .then(([, result]) => {
            rows.value = result?.translations ?? [];
            source.value = { ...result?.source.fields };
            outdatedTags.value = rows.value.filter((row) => row.outdated).map((row) => row.locale);
            fieldNames.value = result?.fields ?? [];
            const byLocale: Record<string, Record<string, string> | null> = {};
            for (const row of rows.value) byLocale[row.locale] = { ...row.fields };
            baseline.value = snapshotOf(byLocale);
            originalTags.value = Object.keys(byLocale);
            drafts.value = sent ? keepTypedSince(byLocale, sent, drafts.value) : byLocale;
            if (!activeTab.value || !openTags.value.includes(activeTab.value))
                activeTab.value = openTags.value[0];
        })
        .catch((error: unknown) => notifyErrorMessages(addMessage, error));
};

/**
 * Vue `watch` over two sources: re-load when either the entity type or id changes.
 * `immediate: true` also loads on mount. https://vuejs.org/api/reactivity-core.html#watch
 */
// eslint-disable-next-line @typescript-eslint/no-floating-promises -- load records or toasts its own failure
watch([entityType, entityId], () => void load(), { immediate: true });

/**
 * Opens a language tab — one this entity already had a row for comes back with that row's
 * content; a genuinely new one starts with every known field blank.
 *
 * @param tag - The locale to open.
 */
const handleAddLocale = (tag: string) => {
    const restored = rows.value.find((row) => row.locale === tag)?.fields;
    drafts.value = {
        ...drafts.value,
        [tag]: restored
            ? { ...restored }
            : Object.fromEntries(fieldNames.value.map((name) => [name, '']))
    };
    activeTab.value = tag;
};

/**
 * Closes a language tab. One the last fetch already had a row for is marked `null` — the merge's
 * delete signal; one opened only this session, never saved, is dropped outright.
 *
 * @param tag - The locale to close.
 */
const handleRemoveLocale = (tag: string) => {
    if (originalTags.value.includes(tag)) {
        drafts.value = { ...drafts.value, [tag]: null };
    } else {
        const { [tag]: _removed, ...rest } = drafts.value;
        drafts.value = rest;
    }
    if (activeTab.value === tag) activeTab.value = openTags.value[0];
};

/**
 * The save button's own blocked state — one dedicated control the visitor cannot proceed past
 * until it succeeds, so a failure blocks it in place rather than joining the toast queue. The
 * page's own load stays a toast (ambient) — see docs/understand/request-flow.md.
 */
const {
    message: saveError,
    report: reportSaveError,
    warn: warnSaveError,
    clear: clearSaveError
} = useBlockingError();

/**
 * The save came back 412: the entity (a product, say) was edited since this screen loaded. "Reload
 * latest" discards the drafts for the server's rows, which also refreshes the `ETag` the next save
 * sends.
 */
const {
    isStale,
    handle: handleStaleSave,
    reloadLatest
} = useStaleRecord({ warn: warnSaveError, clear: clearSaveError }, () => load());

/**
 * Saves every open and removed locale in one merging write. A blank field goes out as `null`
 * (clear it) rather than blocking the save or being dropped — an empty string is a 422 on the
 * API's own door, and a dropped key would keep the stored value.
 *
 * @returns A promise resolving once the write lands and the screen has reloaded from it; a
 *  failure blocks the button in place ({@link saveError}).
 */
const handleSave = () => {
    const body = toUpdateEntityTranslationsBody(drafts.value, originalTags.value);
    // What the screen showed at the press: anything else by the answer was typed since.
    const sent = cloneDeep(drafts.value);

    clearSaveError();
    // Only blank new tabs: nothing to send, so nothing was saved either.
    if (Object.keys(body).length === 0) return Promise.resolve();
    return localesStore
        .saveEntityTranslations(entityType.value, entityId.value, body)
        .then(() => {
            addMessage(t('entity-translations-page.success-save'));
            return load(sent);
        })
        .catch((error: unknown) => {
            if (handleStaleSave(error)) return;
            reportSaveError(error);
        });
};
</script>

<template>
    <div id="entity-translations-page">
        <div class="mb-4 flex flex-wrap items-center gap-3">
            <v-btn
                variant="text"
                data-test="back-link"
                :to="routerLinkI18n({ name: 'LocalesList' })"
            >
                <ArrowLeft :size="16" class="mr-1" aria-hidden="true" />
                {{ t('entity-translations-page.back') }}
            </v-btn>
            <span class="font-mono text-sm opacity-muted" data-test="entity-subject">
                {{ entityType }} / {{ entityId }}
            </span>
        </div>

        <v-card class="p-5">
            <TranslationTabs
                v-model="activeTab"
                :locales="translatableLocales"
                :open-tags="openTags"
                @add="handleAddLocale"
                @remove="handleRemoveLocale"
            />

            <p v-if="!loading && openTags.length === 0" class="opacity-75">
                {{ t('entity-translations-page.empty') }}
            </p>

            <!--
                `drafts[tag]!` — every open tab's slot is an object: `null` only ever lands on a
                tab CLOSED by `handleRemoveLocale`, which also removes it from `openTags`.
            -->
            <v-tabs-window v-model="activeTab">
                <v-tabs-window-item
                    v-for="tag in openTags"
                    :id="`translation-panel-${tag}`"
                    :key="tag"
                    :value="tag"
                    role="tabpanel"
                    :aria-labelledby="`translation-tab-${tag}`"
                >
                    <v-alert
                        v-if="outdatedTags.includes(tag)"
                        type="warning"
                        variant="tonal"
                        density="compact"
                        class="mb-3"
                        data-test="entity-translation-outdated"
                    >
                        {{ t('entity-translations-page.outdated') }}
                    </v-alert>
                    <template v-for="field in fieldNames" :key="field">
                        <p
                            v-if="source[field]"
                            class="mb-1 whitespace-pre-line text-sm opacity-muted"
                            data-test="entity-translation-source"
                            :data-field="field"
                        >
                            <span class="font-semibold">
                                {{ t('entity-translations-page.source-label', { field }) }}
                            </span>
                            {{ source[field] }}
                        </p>
                        <v-textarea
                            v-model="drafts[tag]![field]"
                            :label="field"
                            :rows="field === 'description' ? 5 : 1"
                            :hint="
                                drafts[tag]?.[field]
                                    ? undefined
                                    : t('entity-translations-page.hint-field-blank-skipped')
                            "
                            persistent-hint
                            class="mb-2"
                            data-test="entity-translation-field"
                            :data-field="field"
                        />
                    </template>
                </v-tabs-window-item>
            </v-tabs-window>

            <v-btn
                v-if="session.can('update', 'Translation')"
                color="primary"
                :loading="saving"
                :disabled="loading || openTags.length === 0"
                data-test="entity-translations-save"
                @click="handleSave"
            >
                {{ t('entity-translations-page.button-save') }}
            </v-btn>

            <InlineErrorAlert
                :message="saveError"
                :type="isStale ? 'warning' : 'error'"
                class="mt-3"
                data-test="entity-translations-save-error"
            />
            <v-btn
                v-if="isStale"
                variant="tonal"
                color="warning"
                class="mt-3"
                data-test="entity-translations-reload-latest"
                :loading="loading"
                @click="reloadLatest"
            >
                {{ t('generic.action-reload-latest') }}
            </v-btn>
        </v-card>
    </div>
</template>
