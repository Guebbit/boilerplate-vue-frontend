<script setup lang="ts">
/**
 * @module
 * Dialog component: a schema-validated form (via `useStructureFormValidation`) that swaps between a create and an
 * edit schema depending on whether a `language` prop was passed, resets on every open, and emits
 * the saved fields upward — no error handling of its own.
 *
 * Slots: `error` — the parent's own save can fail after this form already validated clean (a
 * duplicate tag, a transport failure); the parent renders its `InlineErrorAlert` here, above the
 * buttons, since this dialog has no opinion of its own on what a blocked save looks like. Shared
 * by two different parents (`LocalesList.vue`'s own row edit, `LocalesDictionary.vue`'s add), each
 * filling it with its own state.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { DIALOG_MAX_WIDTH } from '@/ui/organisms/dialog-width.ts';
import { watch, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import DialogShell from '@/ui/organisms/DialogShell.vue';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { localesLanguageEditSchema, localesLanguageSchema } from '../schemas.ts';
import type { Language, LocaleDirection } from '@types';

/**
 * Create-or-edit dialog for one language.
 *
 * One component for both because the two forms differ in exactly one field: the tag, writable on
 * create and shown disabled on edit — it is what every entry references, so the API keeps it
 * immutable and this dialog says so rather than hiding it.
 */
const props = defineProps<{
    /**
     * The language being edited; absent means the dialog creates one.
     */
    language?: Language;
    /**
     * Whether the parent's save is in flight — the submit is disabled meanwhile, so Enter or a
     * second click cannot send the write twice, and the dialog cannot be closed.
     */
    saving?: boolean;
    /**
     * Whether the submit has to wait: the language being edited is still being read (only that
     * read gives the save its `If-Match`), or it changed meanwhile and waits for "Reload latest".
     * It locks nothing else.
     */
    reading?: boolean;
}>();

/**
 * Emitted on save and on cancel; the parent owns the dialog's open state.
 */
const emit = defineEmits<{
    /**
     * The saved fields; `tag` is only meaningful on create.
     */
    save: [
        fields: {
            tag: string;
            name: string;
            nativeName: string;
            direction: LocaleDirection;
            active: boolean;
        }
    ];
}>();

/**
 * Two-way `v-model`, so the dialog neither declares the prop nor re-emits the event by hand.
 */
const isOpen = defineModel<boolean>({ required: true });

/**
 * Translation function, and the currently active locale code.
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Whether the dialog is editing an existing language rather than creating one.
 */
const isEdit = computed(() => props.language !== undefined);

/*
 * Two schemas rather than one with a conditional tag rule: editing shows the tag disabled — it is
 * what every entry references, so the API keeps it immutable — and a field that is sometimes
 * required is a field nobody can read the rule of.
 */
const { form, formErrors, showFormErrors, handleSubmit, setForm, applyServerErrors } =
    useStructureFormValidation<{
        tag: string;
        name: string;
        nativeName: string;
        direction: LocaleDirection;
        active: boolean;
    }>(
        { tag: '', name: '', nativeName: '', direction: 'ltr', active: true },
        computed(() => (isEdit.value ? localesLanguageEditSchema : localesLanguageSchema)),
        {
            revalidateOn: locale,
            onInvalid: () => addMessage(t('generic.fix-errors'))
        }
    );

/*
 * Refill on every open rather than on mount: the dialog is a single instance the page reuses, so
 * yesterday's values must not leak into today's create.
 */
watch(isOpen, (open) => {
    if (!open) return;
    setForm({
        tag: props.language?.tag ?? '',
        name: props.language?.name ?? '',
        nativeName: props.language?.nativeName ?? '',
        direction: props.language?.direction ?? 'ltr',
        active: props.language?.active ?? true
    });
});

/**
 * The direction select's two options.
 */
const directionOptions = computed(() => [
    { value: 'ltr', title: t('locales-list-page.direction-ltr') },
    { value: 'rtl', title: t('locales-list-page.direction-rtl') }
]);

/**
 * Validates and emits, or shows the form's errors — `handleSubmit`'s job either way.
 */
const handleSave = () => handleSubmit((fields) => emit('save', fields));

/**
 * The parent's save fails after this form validated clean; a refusal that names one of its fields
 * is put on that field through this, and the parent blocks the dialog only when it returns false.
 */
defineExpose({ applyServerErrors });
</script>

<template>
    <DialogShell
        v-slot="{ titleId }"
        v-model="isOpen"
        :max-width="DIALOG_MAX_WIDTH.form"
        :persistent="saving"
    >
        <v-card class="p-5" data-test="language-form">
            <h2 :id="titleId" class="mb-1 text-lg font-semibold">
                {{ isEdit ? t('locale-form.title-edit') : t('locale-form.title-create') }}
            </h2>
            <p v-if="!isEdit" class="mb-4 text-sm opacity-muted">
                {{ t('locale-form.hint-create') }}
            </p>

            <form novalidate class="flex flex-col gap-3" @submit.prevent="handleSave">
                <v-text-field
                    v-model="form.tag"
                    :label="t('locale-form.label-tag')"
                    :hint="t('locale-form.hint-tag')"
                    :disabled="isEdit"
                    v-bind="fieldErrorProps(showFormErrors ? (formErrors.tag ?? []) : [])"
                    persistent-hint
                    data-test="language-tag"
                />
                <v-text-field
                    v-model="form.name"
                    :label="t('locale-form.label-name')"
                    v-bind="fieldErrorProps(showFormErrors ? (formErrors.name ?? []) : [])"
                    data-test="language-name"
                />
                <v-text-field
                    v-model="form.nativeName"
                    :label="t('locale-form.label-native-name')"
                    v-bind="fieldErrorProps(showFormErrors ? (formErrors.nativeName ?? []) : [])"
                    data-test="language-native-name"
                />
                <v-select
                    v-model="form.direction"
                    :items="directionOptions"
                    :label="t('locale-form.label-direction')"
                    hide-details
                />
                <!--
                    Only the initial state, on create. An existing language is switched on and off
                    by its own buttons on the board (`POST …/activate`, `…/deactivate`).
                -->
                <v-switch
                    v-if="!isEdit"
                    v-model="form.active"
                    :label="t('locale-form.label-active')"
                    :hint="t('locale-form.hint-active')"
                    persistent-hint
                    color="primary"
                    data-test="language-active"
                />

                <slot name="error" />

                <div class="mt-2 flex justify-end gap-2">
                    <v-btn
                        variant="tonal"
                        :disabled="saving"
                        data-test="language-cancel"
                        @click="isOpen = false"
                    >
                        {{ t('locale-form.button-cancel') }}
                    </v-btn>
                    <!--
                        Never disabled on validity: a submit that cannot be pressed explains
                        nothing, while `handleSubmit` shows the messages and says so.
                    -->
                    <v-btn
                        type="submit"
                        color="primary"
                        data-test="language-save"
                        :loading="saving"
                        :disabled="saving || reading"
                    >
                        {{ t('locale-form.button-save') }}
                    </v-btn>
                </div>
            </form>
        </v-card>
    </DialogShell>
</template>
