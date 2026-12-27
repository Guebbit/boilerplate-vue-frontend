<script setup lang="ts">
/**
 * @module
 * Wraps Vuetify's `v-pagination`: hides itself entirely for a one-page list, names itself for
 * assistive tech via `ariaLabel`, and moves focus to a fallback landmark when it unmounts out
 * from under it. When pages vanish under the current one, it goes to the last.
 */
import { ref, watch, nextTick } from 'vue';
import { useDisplay } from 'vuetify';

/**
 * Component props — see each field's own doc comment below.
 */
const {
    length = 0,
    ariaLabel,
    focusFallback = 'main',
    testId = 'pagination'
} = defineProps<{
    /**
     * Total number of pages
     */
    length?: number;
    /**
     * What this pager pages, for a page that has more than one of them: "Stock board pages",
     * "Ledger pages". Vuetify names every pager "Pagination Navigation" otherwise, and two
     * landmarks with one name are one landmark to a screen reader.
     */
    ariaLabel?: string;
    /**
     * Selector for where focus goes when the pager unmounts out from under it. Defaults to the
     * plain `<main>` landmark every layout has — a ui-kit molecule has no business knowing an
     * app's own layout markup, so a caller with a more specific target overrides this instead.
     */
    focusFallback?: string;
    /**
     * The pager's test hook. A page with two pagers names each, as `DataTable.rowTest` does.
     */
    testId?: string;
}>();

/**
 * Below `sm` the pager shows fewer pages: seven plus the arrows are 447 px wide, and a phone
 * screen is 320-390. From `sm` up it keeps seven.
 */
const { mobile } = useDisplay();

/**
 * Pages shown at once on a phone: with the two arrows and an ellipsis each side, five buttons.
 */
const MOBILE_PAGES = 3;

/**
 * The current page, one-based.
 */
const modelValue = defineModel<number>({ default: 1 });

/**
 * The last row of the last page deleted: that page is gone, and a one-page list has no pager to
 * leave it by. Only a list that SHRANK: one still loading has no pages yet, and keeps its deep link.
 */
watch(
    () => length,
    (next, previous) => {
        const last = Math.max(1, next);
        if (next < previous && modelValue.value > last) modelValue.value = last;
    }
);

/**
 * The pager's root, to know whether focus is inside it when it is about to go.
 */
const root = ref<HTMLElement | undefined>();

/**
 * The pager unmounts the moment a filter narrows the list to one page — which can be the very
 * page the user is on, with focus inside it. Focus lost to `<body>` is a screen reader that goes
 * silent; handed to the main landmark it at least says where it landed.
 */
watch(
    () => length > 1,
    (rendered, wasRendered) => {
        if (rendered || !wasRendered) return;
        if (!root.value?.contains(document.activeElement)) return;
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nextTick only rejects if its callback throws, and this one cannot
        void nextTick(() => document.querySelector<HTMLElement>(focusFallback)?.focus());
    }
);
</script>

<template>
    <div v-if="length > 1" ref="root" class="contents">
        <v-pagination
            v-model="modelValue"
            :length="length"
            :total-visible="mobile ? MOBILE_PAGES : 7"
            :aria-label="ariaLabel"
            :data-test="testId"
            density="comfortable"
            class="mt-4"
        />
    </div>
</template>
