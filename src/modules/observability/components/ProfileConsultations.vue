<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProfileConsultations'
};
</script>

<script setup lang="ts">
/**
 * @module
 * "Who opened my data": each time staff opened a record about the signed-in person, when, which
 * kind of record and why. Never the staff member (the server does not send it). It fills the
 * profile page's `profile-sections` slot and reads no store.
 *
 * The purpose is worded here by kind of record (`consultation.<targetType>`, one line from each
 * module that declares a staff read); a kind this build has no words for shows the server's own
 * sentence, so a later module or the PHP twin never shows a blank.
 */
import { onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useConsultations } from '../composables/use-consultations.ts';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import type { AuditConsultation } from '@types';

/**
 * Translation function, and `te` (on the instance) to tell a kind this build words from one it does not.
 */
const i18n = useI18n();

const { t } = i18n;

/**
 * The rows, the window and the read.
 */
const { items, windowDays, pages, loading, error, fetchPage } = useConsultations();

/**
 * The page on screen.
 */
const page = ref(1);

onMounted(() => fetchPage(page.value));

watch(page, (next) => fetchPage(next));

/**
 * Why staff opened a record, for the person: this build's words for the kind, else the server's.
 *
 * @param entry - one consultation
 */
const purposeOf = (entry: AuditConsultation): string =>
    i18n.te(`consultation.${entry.targetType}`)
        ? t(`consultation.${entry.targetType}`)
        : entry.purpose;
</script>

<template>
    <v-card class="p-8" data-test="profile-consultations">
        <h2 class="mb-1 text-lg font-semibold">{{ t('profile-consultations.title') }}</h2>
        <p v-if="windowDays" class="mb-4 opacity-80">
            {{ t('profile-consultations.window', { days: windowDays }) }}
        </p>

        <InlineErrorAlert :message="error" class="mb-4" data-test="consultations-error" />

        <p
            v-if="!error && !loading && items.length === 0"
            class="opacity-80"
            data-test="consultations-empty"
        >
            {{ t('profile-consultations.empty') }}
        </p>

        <ul v-else-if="items.length > 0" class="grid gap-2">
            <li
                v-for="entry in items"
                :key="`${entry.timestamp}-${entry.targetId}`"
                class="flex flex-col border-b border-on-surface/10 py-1 sm:flex-row sm:justify-between sm:gap-4"
                data-test="consultation-row"
            >
                <span class="opacity-muted">{{ formatDateTime(entry.timestamp) }}</span>
                <span class="font-medium">{{ purposeOf(entry) }}</span>
            </li>
        </ul>

        <ListPagination
            v-model="page"
            :length="pages"
            :aria-label="t('profile-consultations.pagination-label')"
        />
    </v-card>
</template>
