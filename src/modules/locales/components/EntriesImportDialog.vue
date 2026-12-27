<script setup lang="ts">
/**
 * @module
 * Dialog component: local form state plus a pure computed parse of the pasted/uploaded JSON,
 * emitting the flattened rows upward on submit rather than writing anything itself.
 *
 * Slots: `error` — the parent's own import can still fail once the JSON parsed clean (the batch
 * itself is rejected, or a transport failure); the parent renders its `InlineErrorAlert` here,
 * above the buttons, since this dialog has no opinion of its own on what a blocked import looks
 * like.
 */
import { DIALOG_MAX_WIDTH } from '@/ui/organisms/dialog-width.ts';
import { ref, watch, computed, useId } from 'vue';
import { useI18n } from 'vue-i18n';
import DialogShell from '@/ui/organisms/DialogShell.vue';
import type { LocaleAppDescriptor } from '@types';
import type { TranslationDictionaries } from '@/i18n';
import { flattenDictionary, findDuplicateKey, type DictionaryRow } from '../dictionaries';
import { parseJsonSafe } from '@/infrastructure/utils/safe-storage.ts';
import { useDialogStore } from '@/ui/dialog.ts';

/**
 * The import dialog: a nested JSON dictionary in, flat rows out.
 *
 * Accepts the shape `src/locales/*.json` are in, so a translator can round-trip a bundled file,
 * and flattens it before emitting. The merge/replace choice is worded with the contract's own
 * words — the METHOD carries the semantics server-side, and this radio is the last place a person
 * can pick the wrong one, so "what is not sent is DELETED" is written on the option itself and
 * confirmed once, with a per-mode warning, before any import fires.
 */
const props = defineProps<{
    /**
     * The apps the API serves, from its registry — what the select offers.
     */
    apps: LocaleAppDescriptor[];
    /**
     * The app preselected on open.
     */
    initialApp?: string;
    /**
     * Whether the parent's save is in flight — the submit is disabled meanwhile, so Enter or a
     * second click cannot send the write twice, and the dialog cannot be closed.
     */
    saving?: boolean;
}>();

/**
 * Emits the flattened rows upward on submit, alongside the confirmed mode and destination app.
 */
const emit = defineEmits<{
    import: [payload: { mode: 'merge' | 'replace'; app: string; entries: DictionaryRow[] }];
}>();

/**
 * Two-way `v-model`, so the dialog neither declares the prop nor re-emits the event by hand.
 */
const isOpen = defineModel<boolean>({ required: true });

/**
 * Translation function for this dialog's copy.
 */
const { t } = useI18n();

/*
 * Deliberately NOT on `useStructureFormValidation`, unlike the two form dialogs beside it. What this validates is
 * a JSON document, and the useful result is the ROWS it parsed to — data the preview below
 * renders — not a per-field error. A schema would have to carry the parse through a transform to
 * hand back the same thing `parsed` already does.
 */

/**
 * Id for the parse error both the file picker and the paste area point at.
 */
const errorId = useId();

/**
 * The selected destination app.
 */
const app = ref('');

/**
 * `merge` upserts and deletes nothing; `replace` makes the app exactly what is sent.
 */
const mode = ref<'merge' | 'replace'>('merge');

/**
 * The pasted or file-read JSON text, parsed by {@link parsed}.
 */
const rawJson = ref('');

watch(isOpen, (open) => {
    if (!open) return;
    app.value = props.initialApp ?? props.apps.at(0)?.id ?? '';
    mode.value = 'merge';
    rawJson.value = '';
});

/**
 * Reads a picked file into the paste area, so both inputs land in the same place and the preview
 * below speaks for either.
 *
 * @param file - The picked `.json` file, or null when the picker was cleared.
 */
const handleFile = (file: File | File[] | null) => {
    const single = Array.isArray(file) ? file[0] : file;
    if (!single) return;
    return single.text().then((content) => {
        rawJson.value = content;
    });
};

/**
 * How many values a parsed dictionary holds, of any type, nested ones included: the rows plus
 * whatever {@link flattenDictionary} skips.
 *
 * @param value - A parsed JSON value.
 * @returns The number of leaves under it.
 */
const countValues = (value: unknown): number =>
    typeof value === 'object' && value !== null
        ? Object.values(value).reduce<number>((sum, child) => sum + countValues(child), 0)
        : 1;

/**
 * "12 words ready, 3 left out: no text".
 *
 * @param ready - How many rows will be sent.
 * @param left - How many values were left out.
 * @returns The sentence.
 */
const leftOutSummary = (ready: number, left: number): string =>
    t('entries-import.preview-left-out', { count: ready, left }, ready);

/**
 * The parse outcome: rows when the JSON is a non-empty dictionary, the reason it is not otherwise.
 * An empty text and a value that is no text are left out of the rows, and counted.
 */
const parsed = computed<{ entries?: DictionaryRow[]; leftOut?: number; error?: string }>(() => {
    if (rawJson.value.trim() === '') return {};
    const dictionary = parseJsonSafe(rawJson.value);
    if (typeof dictionary !== 'object' || dictionary === null || Array.isArray(dictionary))
        return { error: t('entries-import.error-parse') };
    // Empty texts are dropped here and not in `flattenDictionary`: a value typed on the page may be.
    const entries = flattenDictionary(dictionary as TranslationDictionaries).filter(
        ({ value }) => value !== ''
    );
    const leftOut = countValues(dictionary) - entries.length;
    if (entries.length === 0)
        return {
            error: leftOut > 0 ? leftOutSummary(0, leftOut) : t('entries-import.error-empty')
        };
    /**
     * The API takes a key-to-text map, so a key named twice (`"a.b"` beside `{ a: { b } }`) would
     * silently keep one of the two texts.
     */
    const duplicate = findDuplicateKey(entries.map(({ key }) => key.trim()));
    if (duplicate !== undefined)
        return { error: t('entries-import.error-duplicate', { key: duplicate }) };
    return { entries, leftOut };
});

/**
 * The rows to submit, when the pasted text parsed cleanly.
 */
const parsedEntries = computed(() => parsed.value.entries);

/**
 * The reason the pasted text did not parse, when it did not.
 */
const parseError = computed(() => parsed.value.error);

/**
 * The line above the buttons: what will be sent, and what was left out.
 */
const previewText = computed(() => {
    const ready = parsedEntries.value?.length ?? 0;
    const left = parsed.value.leftOut ?? 0;
    return left > 0
        ? leftOutSummary(ready, left)
        : t('entries-import.preview-count', { count: ready }, ready);
});

/**
 * A replace deletes what it is not sent, the left-out keys included: said before and in the
 * question. `undefined` when nothing is left out or the mode deletes nothing.
 */
const leftOutDeletion = computed(() => {
    const left = parsed.value.leftOut ?? 0;
    return mode.value === 'replace' && left > 0
        ? t('entries-import.left-out-deleted', { count: left }, left)
        : undefined;
});

/**
 * The radio's two options, worded with the contract's own words.
 */
const modeOptions = computed(() => [
    { value: 'merge', label: t('entries-import.mode-merge') },
    { value: 'replace', label: t('entries-import.mode-replace') }
]);

/**
 * Confirms a replace before emitting, then hands the parsed rows up.
 */
const handleImport = () => {
    const entries = parsedEntries.value;
    if (!entries) return;
    /**
     * The one confirmation, worded per mode: no `If-Match` guards the import, so this warning is
     * what tells the person a colleague's recent edits are overwritten.
     */
    const question = t(
        `entries-import.confirm-${mode.value}`,
        {
            app: app.value,
            count: entries.length
        },
        entries.length
    );
    const secondLook = useDialogStore().confirm({
        message: leftOutDeletion.value ? `${question} ${leftOutDeletion.value}` : question,
        color: 'error'
    });
    return secondLook.then((accepted) => {
        if (!accepted) return;
        emit('import', { mode: mode.value, app: app.value, entries });
    });
};
</script>

<template>
    <DialogShell
        v-slot="{ titleId }"
        v-model="isOpen"
        :max-width="DIALOG_MAX_WIDTH.wide"
        :persistent="saving"
    >
        <v-card class="p-5" data-test="entries-import">
            <h2 :id="titleId" class="mb-1 text-lg font-semibold">
                {{ t('entries-import.title') }}
            </h2>
            <p class="mb-4 text-sm opacity-muted">{{ t('entries-import.intro') }}</p>

            <form novalidate class="flex flex-col gap-3" @submit.prevent="handleImport">
                <!--
                    One fieldset for the two ways in: a file lands in the paste area, and the
                    parse error below speaks for either — so BOTH inputs point at it, and a reader
                    on the file picker hears why its file was refused.
                -->
                <fieldset class="flex flex-col gap-3 border-0 p-0">
                    <legend class="mb-2 text-sm font-medium">
                        {{ t('entries-import.legend-source') }}
                    </legend>
                    <v-file-input
                        :label="t('entries-import.label-file')"
                        accept=".json,application/json"
                        density="compact"
                        :aria-describedby="parseError ? errorId : undefined"
                        :aria-invalid="parseError ? 'true' : undefined"
                        data-test="import-file"
                        @update:model-value="handleFile"
                    />
                    <v-textarea
                        v-model="rawJson"
                        :label="t('entries-import.label-json')"
                        :aria-describedby="parseError ? errorId : undefined"
                        :aria-invalid="parseError ? 'true' : undefined"
                        rows="6"
                        class="font-mono"
                        data-test="import-json"
                    />
                    <p
                        v-if="parseError"
                        :id="errorId"
                        class="m-0 text-sm text-error"
                        role="alert"
                        data-test="import-error"
                    >
                        {{ parseError }}
                    </p>
                </fieldset>
                <div class="flex flex-wrap items-start gap-4">
                    <v-select
                        v-model="app"
                        :items="
                            apps.map(({ id, label }) => ({
                                value: id,
                                title: `${label} (${id})`
                            }))
                        "
                        :label="t('entries-import.label-app')"
                        hide-details
                        class="max-w-72"
                        data-test="import-app"
                    />
                    <v-radio-group
                        v-model="mode"
                        :label="t('entries-import.label-mode')"
                        hide-details
                        data-test="import-mode"
                    >
                        <v-radio
                            v-for="option in modeOptions"
                            :key="option.value"
                            :value="option.value"
                            :label="option.label"
                        />
                    </v-radio-group>
                </div>

                <p v-if="parsedEntries" class="text-sm text-success" data-test="import-preview">
                    {{ previewText }}
                    <span v-if="leftOutDeletion" class="block text-error">{{
                        leftOutDeletion
                    }}</span>
                </p>

                <slot name="error" />

                <div class="mt-2 flex justify-end gap-2">
                    <v-btn
                        variant="tonal"
                        :disabled="saving"
                        data-test="import-cancel"
                        @click="isOpen = false"
                    >
                        {{ t('entries-import.button-cancel') }}
                    </v-btn>
                    <v-btn
                        type="submit"
                        color="primary"
                        :loading="saving"
                        :disabled="!parsedEntries || saving"
                        data-test="import-submit"
                    >
                        {{ t('entries-import.button-import') }}
                    </v-btn>
                </div>
            </form>
        </v-card>
    </DialogShell>
</template>
