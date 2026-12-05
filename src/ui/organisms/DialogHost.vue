<script setup lang="ts">
/**
 * @module
 * Confirmation dialog host mounted once by the layout. Reads the dialog store's queue and
 * renders the front entry as a Vuetify alertdialog; answering (confirm, cancel, dismiss) always
 * resolves the store's pending promise.
 */
import { DIALOG_MAX_WIDTH } from '@/ui/organisms/dialog-width.ts';
import { computed, useId } from 'vue';
import { RouterLink } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import { useFullscreenDialog } from '@/ui/composables/use-fullscreen-dialog.ts';
import { useReturnFocus } from '@/ui/composables/use-return-focus.ts';
import { useDialogStore } from '@/ui/dialog.ts';

/**
 * Renders the confirmation at the front of the dialog store's queue, one at a time.
 *
 * Mounted once by the layout, like the toast stack: a component that needs a confirmation calls
 * `useDialogStore().confirm(...)` and never renders a dialog of its own. The host is the only
 * place that knows confirmations are Vuetify dialogs, so restyling every "Are you sure?" in the
 * app is an edit to this file.
 *
 * Closing by any route other than the confirming button — the cancel button, Escape, a click on
 * the scrim — answers `false`. There is no third state: a dismissed question is a declined one.
 */
const { t } = useI18n();

/**
 * The dialog queue this host renders and answers.
 */
const dialogStore = useDialogStore();

/**
 * The pending questions, oldest first; the host renders the head of the queue.
 */
const { queue } = storeToRefs(dialogStore);

/**
 * Whether the dialog fills the screen — it does on a phone, see `useFullscreenDialog`.
 */
const fullscreen = useFullscreenDialog();

/**
 * Ids the dialog is named and described by — the title when one is given, the question always.
 */
const titleId = useId();

/**
 * Id of the body copy, referenced by the dialog's `aria-describedby`.
 */
const messageId = useId();

/**
 * The question being shown; the rest wait their turn.
 */
const current = computed(() => queue.value.at(0));

/**
 * Whether the host is showing a dialog. Setting it to `false` — the cancel button, Escape, a
 * scrim click — always answers `false`; there is no other way to close it.
 */
const isOpen = computed({
    get: () => queue.value.length > 0,
    set: (open) => {
        if (!open) dialogStore.answer(false);
    }
});

/**
 * Hands focus back to the control that opened the confirmation once it closes.
 */
useReturnFocus(() => isOpen.value);
</script>

<template>
    <!--
        Named by its title when the caller gave one, by the question itself otherwise — a
        confirmation with no accessible name is announced as "dialog" and nothing else. The role
        sits on the overlay Vuetify marks as the dialog, not on the card inside it.
    -->
    <v-dialog
        v-model="isOpen"
        :max-width="DIALOG_MAX_WIDTH.form"
        :fullscreen="fullscreen"
        role="alertdialog"
        :aria-labelledby="current?.title ? titleId : messageId"
        :aria-describedby="messageId"
        data-test="app-dialog"
    >
        <v-card v-if="current">
            <v-card-title v-if="current.title" :id="titleId">{{ current.title }}</v-card-title>
            <v-card-text :id="messageId" data-test="app-dialog-message">
                {{ current.message }}
            </v-card-text>
            <!-- Outside `messageId`, so the dialog's name and description stay the question. -->
            <v-card-text v-if="current.link" class="pt-0">
                <RouterLink
                    :to="current.link.to"
                    target="_blank"
                    rel="noopener"
                    class="inline-flex min-h-11 items-center text-link underline sm:min-h-0"
                    data-test="app-dialog-link"
                >
                    {{ current.link.label }}
                </RouterLink>
                <p class="m-0 mt-2 text-sm opacity-muted" data-test="app-dialog-link-note">
                    {{ current.link.note }}
                </p>
            </v-card-text>
            <v-card-actions>
                <v-spacer />
                <v-btn
                    variant="text"
                    data-test="app-dialog-cancel"
                    @click="dialogStore.answer(false)"
                >
                    {{ current.cancelLabel ?? t('generic.cancel') }}
                </v-btn>
                <v-btn
                    :color="current.color ?? 'primary'"
                    variant="flat"
                    data-test="app-dialog-confirm"
                    @click="dialogStore.answer(true)"
                >
                    {{ current.confirmLabel ?? t('generic.confirm') }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>
