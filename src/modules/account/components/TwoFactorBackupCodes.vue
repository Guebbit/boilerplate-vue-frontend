<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'TwoFactorBackupCodes'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The one-time backup-codes screen: shown exactly once, after a method is armed on an account that
 * held no backup codes — `useAccountTwoFactorStore().confirmed.backupCodes` is only ever populated on that call. Blocking: the
 * checkbox is the only way out, since these codes are never retrievable again. They can be copied or
 * saved as a text file here, and leaving the page before ticking the box asks first.
 */
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { saveDownload } from '@/infrastructure/http/download.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useCopyToClipboard } from '@/ui/composables/use-copy-to-clipboard.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';

/**
 * The one-time backup codes to display. Shown once, at enrolment, and never again.
 */
const { codes } = defineProps<{
    /**
     * The codes to show, in the clear, once.
     */
    codes: string[];
}>();

/**
 * Fires once the visitor confirms they saved the codes.
 */
const emit = defineEmits<{ done: [] }>();

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Whether the visitor has ticked "I have saved these codes" — required before `Done` is
 * reachable. Reset whenever a fresh set of codes is shown, so a leftover tick from a previous
 * enrollment can never wave this one through unread.
 */
const confirmedSaved = ref(false);

watch(
    () => codes,
    () => {
        confirmedSaved.value = false;
    }
);

/**
 * Asks before the page is left while the codes are shown and not yet confirmed as kept: they are
 * never shown again, so leaving would lose them for good.
 */
useLeaveGuard(
    computed(() => !confirmedSaved.value),
    () => useSessionStore().isAuth,
    undefined,
    {
        title: t('two-factor.backup-codes-leave-title'),
        message: t('two-factor.backup-codes-leave-message'),
        confirmLabel: t('two-factor.backup-codes-leave-confirm'),
        cancelLabel: t('two-factor.backup-codes-leave-cancel')
    }
);

/**
 * The codes as one text, one per line — what Copy and Download both carry.
 */
const codesText = computed(() => codes.join('\n'));

/**
 * Copies the codes and toasts the outcome.
 */
const copyCodes = useCopyToClipboard('two-factor.backup-codes-copy-failed');

/**
 * Saves the codes as a plain text file named after this site and today's date, made here rather
 * than by the server: `saveDownload` takes any `File`.
 */
const downloadCodes = () => {
    const day = new Date().toISOString().slice(0, 10);
    saveDownload(
        new File([`${codesText.value}\n`], `backup-codes-${location.hostname}-${day}.txt`, {
            type: 'text/plain'
        })
    );
};
</script>

<template>
    <v-card data-test="two-factor-backup-codes">
        <v-card-title id="two-factor-backup-codes-title">{{
            t('two-factor.backup-codes-title')
        }}</v-card-title>
        <v-card-text>
            <p class="mb-4">{{ t('two-factor.backup-codes-intro') }}</p>
            <ul class="mb-4 grid grid-cols-2 gap-2 font-mono text-sm" data-test="backup-codes-list">
                <li v-for="backupCode in codes" :key="backupCode">{{ backupCode }}</li>
            </ul>
            <div class="mb-4 flex flex-wrap gap-2">
                <v-btn variant="tonal" data-test="backup-codes-copy" @click="copyCodes(codesText)">
                    {{ t('two-factor.backup-codes-copy') }}
                </v-btn>
                <v-btn variant="tonal" data-test="backup-codes-download" @click="downloadCodes">
                    {{ t('two-factor.backup-codes-download') }}
                </v-btn>
            </div>
            <v-checkbox
                v-model="confirmedSaved"
                :label="t('two-factor.backup-codes-confirm-saved')"
                data-test="backup-codes-confirm-saved"
            />
        </v-card-text>
        <v-card-actions>
            <v-spacer />
            <v-btn
                color="primary"
                variant="flat"
                :disabled="!confirmedSaved"
                data-test="backup-codes-continue"
                @click="emit('done')"
            >
                {{ t('two-factor.backup-codes-continue') }}
            </v-btn>
        </v-card-actions>
    </v-card>
</template>
