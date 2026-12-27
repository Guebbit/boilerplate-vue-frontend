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
import { Calendar, Clock, FileText, ImageIcon, NotebookPen, User } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useHistoryLink } from '@/kernel/history-link.ts';
import { linkIfRouted } from '@/kernel/route-link.ts';
import { useNoteStore } from '../store';
import { provideNote } from '../provided.ts';
import NoteStatusActions from '../components/NoteStatusActions.vue';
import { useDialogStore } from '@/ui/dialog.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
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
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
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
 * The session, for the ability that gates the translations button.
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
const { watchNote, deleteNote, fetchNote } = useNoteStore();

/**
 * The note's translations screen; absent when the build has no such screen.
 */
const translationsTo = computed(() =>
    id ? linkIfRouted(router, 'EntityTranslations', { entityType: 'note', id }) : undefined
);

/**
 * The audit log filtered on this note; absent when the build has no such screen or the viewer may
 * not enter it.
 */
const historyTo = useHistoryLink(() => id);

/**
 * What a 404 or 403 on the routed record does: the Error page, not a page left on placeholders.
 */
const onMissingRecord = useMissingRecord();

/**
 * The note being displayed, read again whenever the route id changes. Taken by its id, not as the
 * store's selection, which a read that fails drops.
 */
const { data: currentNote, error: loadError } = watchNote(() => id, { onError: onMissingRecord });

/**
 * Whether the note never loaded: a later read that fails leaves the one on screen.
 */
const loadFailed = computed(() => !currentNote.value && Boolean(loadError.value));

/**
 * Reads the note again, past the cache. Its failure is not reported here: the watcher of the same
 * read already does (`onError`).
 */
const retryLoad = () => (id ? fetchNote(id, { forced: true }).catch(() => undefined) : undefined);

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
} = useBlockingError(() => t('note-target-page.error-delete'));

/**
 * Whether the page was left while the delete was still travelling.
 */
const pageGone = usePageGone();

/**
 * Deletes this note after an explicit confirmation, then returns to the list: there is nothing
 * left on this page to show. A person who has moved on stays where they are.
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
                    if (pageGone()) return;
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
        <ItemDetailLayout accent="secondary" :failed="loadFailed" @retry="retryLoad">
            <template #hero>
                <ItemDetailHero :title="heroTitle" description="" :eyebrow="id">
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
                        v-if="currentNote.imageUrl"
                        :label="t('note-target-page.label-cover')"
                        :icon="ImageIcon"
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
                    description=""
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
                <v-btn v-if="historyTo" variant="tonal" data-test="note-history" :to="historyTo">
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
