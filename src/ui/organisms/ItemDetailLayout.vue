<script setup lang="ts">
/**
 * @module
 * Shared skeleton for entity detail/edit pages (product, order, user…).
 * Sets --detail-accent so ItemDetailField / ItemDetailHero / chips inside
 * pick up the per-entity accent color automatically.
 *
 * A record that could not be loaded (`failed`) says so, with a retry, in place of the cards: a
 * page left on "Loading..." tells nobody anything, and an empty form can be filled and saved.
 *
 * Slots: hero, stats, default (main card), aside, actions.
 */
import type { ThemeAccent } from '@/ui/types.ts';
import { useSlots } from 'vue';
import { useI18n } from 'vue-i18n';

defineProps<{
    /**
     * Theme accent applied as `--detail-accent`. Defaults to `primary`.
     */
    accent?: ThemeAccent;
    /**
     * Whether the record could not be loaded and none is held.
     */
    failed?: boolean;
}>();

/**
 * Emitted by the "Try again" button of the failed state.
 */
defineEmits<{ retry: [] }>();

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Which optional slots the caller actually provided, so the layout can skip
 * rendering the grid/flex regions for stats/aside/actions when they're unused.
 */
const slots = useSlots();
</script>

<template>
    <section
        class="flex w-full flex-col gap-6"
        :style="{ '--detail-accent': `var(--v-theme-${accent ?? 'primary'})` }"
    >
        <!-- hero, then the stat tiles in one row under it: beside it they stretched the hero -->
        <slot name="hero" />
        <div v-if="slots.stats" class="grid grid-cols-tiles gap-4">
            <slot name="stats" />
        </div>

        <v-alert v-if="failed" type="error" variant="tonal" data-test="item-load-failed">
            <div class="flex flex-wrap items-center gap-3">
                <span>{{ t('generic.record-load-failed') }}</span>
                <v-btn variant="tonal" data-test="item-retry" @click="$emit('retry')">
                    {{ t('generic.retry') }}
                </v-btn>
            </div>
        </v-alert>

        <!-- main card + optional aside -->
        <div v-else class="grid gap-6" :class="slots.aside && 'lg:grid-cols-detail'">
            <div class="min-w-0">
                <slot />
            </div>
            <div v-if="slots.aside" class="flex min-w-0 flex-col gap-4">
                <slot name="aside" />
            </div>
        </div>

        <!-- page-level actions -->
        <div v-if="slots.actions" class="flex flex-wrap items-center gap-3">
            <slot name="actions" />
        </div>
    </section>
</template>
