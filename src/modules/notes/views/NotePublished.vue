<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'NotePublishedPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * In any module: a public screen reads through a call that needs no session and holds the answer
 * locally, apart from the signed-in cache.
 * Here: one published note; a draft, an archived one and a missing id all show Page not found, even
 * to the author and staff the server shows a draft or an archived note.
 * Delete it if: the module has nothing public.
 * @see docs/understand/request-flow.md
 */
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { NotebookPen } from 'lucide-vue-next';
import { useNoteStore } from '../store';
import { useMissingRecord } from '@/infrastructure/utils/use-missing-record.ts';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import LazyImage from '@/ui/molecules/LazyImage.vue';
import ItemDetailLayout from '@/ui/organisms/ItemDetailLayout.vue';
import ItemDetailHero from '@/ui/organisms/ItemDetailHero.vue';
import CardDetail from '@/ui/organisms/CardDetail.vue';
import type { Note } from '@types';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Route note id.
 */
const { id } = defineProps<{
    id?: string;
}>();

/**
 * Store action.
 */
const { fetchPublished } = useNoteStore();

/**
 * The note being displayed, `undefined` while it loads.
 */
const note = ref<Note>();

/**
 * What a 404 does: the Error page, not a page left on its placeholders.
 */
const onMissingRecord = useMissingRecord();

/**
 * Whether the last read failed.
 */
const loadFailed = ref(false);

/**
 * Bumped by "Try again": the same id, read once more.
 */
const attempt = ref(0);

/**
 * Reads the note whenever the route id changes, or a retry is asked. An answer that lands after the id changed, or the
 * page went, is for nobody here: it neither fills the page nor opens the Error page.
 *
 * Vue `watch` callback's third argument registers a cleanup that runs before the next run and on unmount.
 * https://vuejs.org/api/reactivity-core.html#watch
 */
watch(
    [() => id, attempt],
    ([current], _previous, onCleanup) => {
        note.value = undefined;
        loadFailed.value = false;
        if (!current) return;
        let left = false;
        onCleanup(() => {
            left = true;
        });
        return fetchPublished(current)
            .then((found) => {
                if (left) return;
                // A cancelled read answers nothing: that is no verdict on the note.
                if (!found) loadFailed.value = true;
                else if (found.status === 'published') note.value = found;
                // The server shows a draft or an archived note to whoever may read it signed in;
                // the public address shows only what readers see.
                else onMissingRecord({ status: 404 });
            })
            .catch((error: unknown) => {
                if (left) return;
                loadFailed.value = true;
                onMissingRecord(error);
            });
    },
    { immediate: true }
);
</script>

<template>
    <div id="note-published-page">
        <ItemDetailLayout accent="secondary" :failed="loadFailed" @retry="attempt++">
            <template #hero>
                <ItemDetailHero
                    :title="note?.title ?? t('note-published-page.page-title')"
                    description=""
                >
                    <template #icon><NotebookPen :size="32" /></template>
                </ItemDetailHero>
            </template>

            <CardDetail>
                <template v-if="note">
                    <LazyImage
                        v-if="note.imageUrl"
                        :src="note.imageUrl"
                        :thumbnail-src="note.thumbnailUrl"
                        :alt="t('note-target-page.cover-alt', { title: note.title })"
                        :width="320"
                        :height="200"
                        class="mb-4"
                    />
                    <p class="whitespace-pre-line" data-test="note-published-body">
                        {{ note.body }}
                    </p>
                    <p class="mt-6 text-sm opacity-75">
                        {{
                            t('note-published-page.published-on', {
                                date: formatDateTime(note.publishedAt)
                            })
                        }}
                    </p>
                </template>
                <p v-else class="m-0 opacity-75">{{ t('generic.loading-state') }}</p>
            </CardDetail>
        </ItemDetailLayout>
    </div>
</template>
