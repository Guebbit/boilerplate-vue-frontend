<script setup lang="ts">
/**
 * @module
 * In any module: the injecting half of a provide/inject pair reads what its screen provides, so the
 * value crosses a boundary and the mechanism is visible.
 * Here: renders one button per lifecycle event the server flagged open in `note.actions`; it decides nothing.
 * Delete it if: no control hangs off a server-listed set.
 * @see docs/understand/strategic-ddd.md#_4-subdomain-distillation-—-where-to-spend-effort
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useProvidedNote } from '../provided.ts';
import type { NoteEvent } from '../store.ts';

/**
 * A separate component rather than a block of the detail screen, because a component that provides
 * to itself demonstrates nothing: the value has to cross a boundary for the mechanism to be
 * visible. This is that boundary.
 */

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * The provided note, the mutation to ask for, and the event it is applying right now.
 */
const { note, changeStatus, busy } = useProvidedNote();

/**
 * Every event a note has, in button order. Which are open is the server's answer, never this
 * list's.
 */
const EVENTS: readonly NoteEvent[] = ['publish', 'archive', 'unarchive'];

/**
 * The events the server says this caller may apply to the shown note; none while it loads.
 */
const openEvents = computed(() => EVENTS.filter((event) => note.value?.actions[event]));
</script>

<template>
    <div class="flex flex-wrap gap-2" data-test="note-status-actions">
        <v-btn
            v-for="event in openEvents"
            :key="event"
            variant="tonal"
            color="primary"
            :loading="busy === event"
            :disabled="busy !== undefined && busy !== event"
            :data-test="`note-move-${event}`"
            @click="changeStatus(event)"
        >
            {{ t(`note-status-actions.event-${event}`) }}
        </v-btn>
    </div>
</template>
