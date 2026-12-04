<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'NoteTargetPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * In any module: a detail screen reads one record from the cache by route id and lays it out with the
 * shared detail skeleton; every control follows the record's own `actions`.
 * Here: provides the note and a status mutation to `NoteStatusActions`, and owns the delete.
 * @see docs/understand/request-flow.md
 */
import { computed } from 'vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { Calendar, Clock, FileText, Hash, NotebookPen, User } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { linkIfRouted } from '@/kernel/route-link.ts';
import { useNoteStore } from '../store';
import { provideNote } from '../provided.ts';
import NoteStatusActions from '../components/NoteStatusActions.vue';
import { useDialogStore } from '@/ui/dialog.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useMissingRecord } from '@/infrastructure/utils/use-missing-record.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import LazyImage from '@/ui/molecules/LazyImage.vue';
import ItemDetailField from '@/ui/molecules/ItemDetailField.vue';
import ItemDetailLayout from '@/ui/organisms/ItemDetailLayout.vue';
import CardDetail from '@/ui/organisms/CardDetail.vue';
import RecordAsideCard from '@/ui/organisms/RecordAsideCard.vue';
import type { DetailFieldRow } from '@/ui/types.ts';
import ItemDetailHero from '@/ui/organisms/ItemDetailHero.vue';
import CardMaterialStat from '@/ui/organisms/CardMaterialStat.vue';
import { formatDateTime, formatText } from '@/infrastructure/utils/formatters.ts';
import { publicationOf } from '../domain';
import { useNoteTransition } from '../composables/use-note-transition.ts';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Router instance, for the navigation after a delete.
 */
const router = useRouter();

/**
 * The session, for the abilities that gate the translations and history buttons.
 */
const session = useSessionStore();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Route note id.
 */
const { id } = defineProps<{
    id?: string;
}>();

/**
 * Store actions.
 */
const { watchNote, deleteNote } = useNoteStore();

/**
 * The note being displayed.
 */
const { currentNote } = storeToRefs(useNoteStore());

/**
 * The note's translations screen; absent when the build has no such screen.
 */
const translationsTo = computed(() =>
    id ? linkIfRouted(router, 'EntityTranslations', { entityType: 'note', id }) : undefined
);

/**
 * The audit log filtered on this note; absent when the build has no such screen.
 */
const historyTo = computed(() =>
    id ? linkIfRouted(router, 'AuditLog', undefined, { target: id }) : undefined
);

/**
 * What a 404 or 403 on the routed record does: the Error page, not a page left on placeholders.
 */
const onMissingRecord = useMissingRecord();

/**
 * Selects and hydrates the note whenever the route id changes.
 */
watchNote(() => id, { onError: onMissingRecord });

/**
 * The status buttons' own blocked state and the move itself: they are dedicated controls, so a
 * failure blocks them in place rather than joining a toast queue, and a 409 re-reads the record.
 * `changeStatus` is handed down through provide/inject, so the descendant that renders the buttons
 * never touches the store.
 */
const { changeStatus, busy, error: statusError } = useNoteTransition(() => id);

/**
 * The providing half of the provide/inject pair; `NoteStatusActions` is the injecting half.
 * Reachable by every descendant of this page and by nothing above it, which is the scope the
 * mechanism actually has.
 */
provideNote({ note: currentNote, changeStatus, busy });

/**
 * Hero heading.
 *
 * @returns The note's title, the route id while loading, or the page title as a last resort.
 */
const heroTitle = computed(
    () => currentNote.value?.title ?? id ?? t('note-target-page.page-title')
);

/**
 * The delete button's own blocked state.
 */
const {
    message: deleteError,
    report: reportDeleteError,
    clear: clearDeleteError
} = useBlockingError();

/**
 * Deletes this note after an explicit confirmation, then returns to the list: there is nothing
 * left on this page to show.
 */
const handleDelete = singleFlight(() => {
    if (!id) return;
    return useDialogStore()
        .confirm({
            message: t('note-target-page.confirm-delete', { title: heroTitle.value }),
            color: 'error'
        })
        .then((accepted) => {
            if (!accepted) return;
            clearDeleteError();
            return deleteNote(id)
                .then(() => {
                    addMessage(t('note-target-page.success-delete'));
                    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
                    void router.push(routerLinkI18n({ name: 'NotesList' }));
                })
                .catch((error: unknown) => reportDeleteError(error));
        });
});

/**
 * What the note's publication reads as: live, withdrawn (with the first publish) or never.
 *
 * @returns The localized sentence, empty while the note loads.
 */
const publicationText = computed(() => {
    if (!currentNote.value) return '';
    const { state, firstPublishedAt } = publicationOf(currentNote.value);
    return t(`note-publication.${state}`, { date: formatDateTime(firstPublishedAt) });
});

/**
 * The rows of the aside summary card: identity and timestamps, formatted for display.
 */
const asideFields = computed<DetailFieldRow[]>(() => [
    {
        label: t('note-target-page.label-publication'),
        value: publicationText.value,
        icon: Calendar,
        test: 'note-publication'
    },
    {
        label: t('note-target-page.label-created-at'),
        value: formatDateTime(currentNote.value?.createdAt),
        icon: Calendar
    },
    {
        label: t('note-target-page.label-updated-at'),
        value: formatDateTime(currentNote.value?.updatedAt),
        icon: Clock
    }
]);
</script>

<template>
    <div id="note-target">
        <ItemDetailLayout accent="secondary">
            <template #hero>
                <ItemDetailHero
                    :title="heroTitle"
                    :description="formatText(currentNote?.userId)"
                    :eyebrow="id"
                >
                    <template #icon><NotebookPen :size="32" /></template>
                </ItemDetailHero>
            </template>

            <template #stats>
                <CardMaterialStat
                    :title="t('note-target-page.label-status')"
                    :value="currentNote ? t(`note-status.${currentNote.status}`) : '—'"
                    data-test="note-target-status"
                />
            </template>

            <CardDetail :title="t('generic.details')">
                <div v-if="currentNote" class="grid gap-4 sm:grid-cols-2">
                    <ItemDetailField
                        :label="t('note-target-page.label-body')"
                        :value="currentNote.body"
                        :icon="FileText"
                        full-width
                    />
                    <ItemDetailField
                        :label="t('note-target-page.label-owner')"
                        :value="currentNote.userId"
                        :icon="User"
                    />
                    <ItemDetailField
                        :label="t('note-target-page.label-id')"
                        :value="currentNote.id"
                        :icon="Hash"
                    />
                    <ItemDetailField
                        v-if="currentNote.imageUrl"
                        :label="t('note-target-page.label-cover')"
                        :icon="FileText"
                        full-width
                    >
                        <LazyImage
                            :src="currentNote.imageUrl"
                            :thumbnail-src="currentNote.thumbnailUrl"
                            :alt="t('note-target-page.cover-alt', { title: currentNote.title })"
                            :width="240"
                            :height="160"
                        />
                    </ItemDetailField>
                </div>
                <p v-else class="m-0 opacity-75">{{ t('generic.loading-state') }}</p>

                <div
                    v-if="
                        currentNote?.actions.publish ||
                        currentNote?.actions.archive ||
                        currentNote?.actions.unarchive
                    "
                    class="mt-8"
                >
                    <h3 class="mb-3 text-lg font-semibold">
                        {{ t('note-target-page.section-status') }}
                    </h3>
                    <NoteStatusActions />
                    <InlineErrorAlert
                        :message="statusError"
                        class="mt-3"
                        data-test="note-target-status-error"
                    />
                </div>
            </CardDetail>

            <template #aside>
                <RecordAsideCard
                    :title="heroTitle"
                    :description="formatText(currentNote?.userId)"
                    accent="secondary"
                    :fields="asideFields"
                >
                    <template #icon><NotebookPen :size="28" /></template>
                </RecordAsideCard>
            </template>

            <template #actions>
                <v-btn
                    v-if="currentNote?.actions.update"
                    color="secondary"
                    data-test="note-go-to-edit"
                    :to="routerLinkI18n({ name: 'NoteEdit', params: { id } })"
                >
                    {{ t('note-target-page.button-go-to-edit') }}
                </v-btn>
                <v-btn
                    v-if="translationsTo && session.can('read', 'Translation')"
                    variant="tonal"
                    data-test="note-translations"
                    :to="routerLinkI18n(translationsTo)"
                >
                    {{ t('note-target-page.button-translations') }}
                </v-btn>
                <v-btn
                    v-if="currentNote?.status === 'published'"
                    variant="tonal"
                    data-test="note-open-public"
                    :to="routerLinkI18n({ name: 'NotePublished', params: { id: currentNote.id } })"
                >
                    {{ t('note-target-page.button-open-public') }}
                </v-btn>
                <v-btn
                    v-if="historyTo && session.can('read', 'AuditLog')"
                    variant="tonal"
                    data-test="note-history"
                    :to="routerLinkI18n(historyTo)"
                >
                    {{ t('generic.button-history') }}
                </v-btn>
                <v-btn
                    v-if="currentNote?.actions.delete"
                    color="error"
                    variant="tonal"
                    data-test="note-delete"
                    @click="handleDelete"
                >
                    {{ t('note-target-page.button-delete') }}
                </v-btn>
                <v-btn variant="tonal" :to="routerLinkI18n({ name: 'NotesList' })">
                    {{ t('note-target-page.button-go-to-list') }}
                </v-btn>
                <InlineErrorAlert :message="deleteError" data-test="note-target-delete-error" />
            </template>
        </ItemDetailLayout>
    </div>
</template>
