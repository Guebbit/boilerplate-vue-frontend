<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'RealtimePlaygroundPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Route view: renders the live SSE state from `useRealtimeObservability` — connection status,
 * a KPI summary of the latest event, and a scrollable feed toggling between a metric grid and raw
 * JSON per entry.
 */
import { computed, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Camera, RefreshCw, HeartPulse } from 'lucide-vue-next';
import type { ThemeColor } from '@/ui/types.ts';
import CardMaterialStat from '@/ui/organisms/CardMaterialStat.vue';
import { useRealtimeObservability } from '../use-realtime-observability';
import { formatMegabytes, formatTime, formatUptime } from '@/infrastructure/utils/formatters.ts';
import type { RealtimeMetricsEntry } from '../types.ts';

/**
 * Localized dictionary helper.
 */
const { t } = useI18n();

/**
 * Live SSE state and connection controls for the observability stream.
 */
const {
    status: observabilityStatus,
    entries: observabilityEntries,
    connect: connectObservability,
    disconnect: disconnectObservability
} = useRealtimeObservability();

// Leaving the playground must not leave the SSE connection open for the rest of the session.
onUnmounted(disconnectObservability);

/**
 * When on, each feed entry shows its full raw JSON payload instead of the metric grid.
 */
const showRawEvents = ref(false);

/**
 * Icon, chip color and the start-edge stripe colour for each SSE event kind. The stripe is its own
 * element: Vuetify's border colour is one value for every side, so the card cannot colour one edge.
 */
const KIND_META: Record<
    RealtimeMetricsEntry['kind'],
    { icon: typeof Camera; color: ThemeColor; stripe: string }
> = {
    snapshot: { icon: Camera, color: 'info', stripe: 'bg-info' },
    update: { icon: RefreshCw, color: 'primary', stripe: 'bg-primary' },
    heartbeat: { icon: HeartPulse, color: 'secondary', stripe: 'bg-secondary' }
};

/**
 * The most recently received event, driving the KPI tiles above the feed.
 */
const latestEntry = computed(() => observabilityEntries.value.at(-1));

/**
 * The feed, newest event first — a live stream reads better without manual scrolling.
 */
const feedEntries = computed(() => observabilityEntries.value.toReversed());
</script>

<template>
    <div id="realtime-playground-page">
        <section class="grid gap-6">
            <v-card class="flex flex-col gap-4 p-6">
                <div>
                    <h2 class="text-lg font-semibold">
                        {{ t('realtime-playground-page.sse-observability') }}
                    </h2>
                    <!-- A status, named as one: the bare word "open" means nothing out of context. -->
                    <v-chip
                        size="small"
                        variant="tonal"
                        color="secondary"
                        class="mt-1"
                        role="status"
                        data-test="realtime-status"
                        :aria-label="
                            t('realtime-playground-page.connection-status', {
                                status: observabilityStatus
                            })
                        "
                    >
                        {{ observabilityStatus }}
                    </v-chip>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <v-btn
                        color="primary"
                        variant="tonal"
                        data-test="realtime-connect"
                        @click="connectObservability"
                    >
                        {{ t('realtime-playground-page.button-connect') }}
                    </v-btn>
                    <v-btn
                        variant="tonal"
                        data-test="realtime-disconnect"
                        @click="disconnectObservability"
                    >
                        {{ t('realtime-playground-page.button-disconnect') }}
                    </v-btn>
                    <v-switch
                        v-model="showRawEvents"
                        density="compact"
                        hide-details
                        class="flex-none"
                        data-test="realtime-raw-events"
                        :label="t('realtime-playground-page.label-raw-events')"
                    />
                </div>

                <div v-if="latestEntry" class="grid gap-3">
                    <h3 class="text-sm font-semibold">
                        {{ t('realtime-playground-page.section-current') }}
                    </h3>
                    <div class="grid grid-cols-tiles gap-4">
                        <CardMaterialStat
                            :title="t('realtime-playground-page.stat-uptime')"
                            :value="formatUptime(latestEntry.payload.uptimeSeconds)"
                            accent="primary"
                        />
                        <CardMaterialStat
                            :title="t('realtime-playground-page.stat-heap')"
                            :value="`${formatMegabytes(latestEntry.payload.memory.heapUsed)} / ${formatMegabytes(latestEntry.payload.memory.heapTotal)}`"
                            accent="secondary"
                        />
                        <CardMaterialStat
                            data-test="realtime-requests"
                            :title="t('realtime-playground-page.stat-requests')"
                            :value="latestEntry.payload.http.totalRequests"
                            :subtitle="
                                t(
                                    'realtime-playground-page.stat-errors',
                                    { count: latestEntry.payload.http.totalErrors },
                                    latestEntry.payload.http.totalErrors
                                )
                            "
                            accent="tertiary"
                        />
                        <CardMaterialStat
                            :title="t('realtime-playground-page.stat-sse-clients')"
                            :value="latestEntry.payload.realtime.sseClients"
                            accent="primary"
                        />
                    </div>
                </div>

                <div class="grid gap-3">
                    <h3 class="text-sm font-semibold">
                        {{ t('realtime-playground-page.section-feed') }}
                    </h3>
                    <!--
                        One line is live, not the feed: a live region over a list of cards reads
                        every card again on every event. The feed itself is a log a reader can
                        scroll into — focusable, since a scroll box without focus is keyboard-dead.
                    -->
                    <p
                        class="m-0 text-xs opacity-muted"
                        role="status"
                        aria-live="polite"
                        data-test="realtime-feed-summary"
                    >
                        {{
                            latestEntry
                                ? t(
                                      'realtime-playground-page.feed-summary',
                                      {
                                          count: feedEntries.length,
                                          kind: latestEntry.kind,
                                          time: formatTime(latestEntry.timestamp)
                                      },
                                      feedEntries.length
                                  )
                                : t('realtime-playground-page.empty-metrics')
                        }}
                    </p>
                    <div
                        class="max-h-80 overflow-y-auto"
                        tabindex="0"
                        role="log"
                        :aria-label="t('realtime-playground-page.section-feed')"
                    >
                        <template v-if="feedEntries.length > 0">
                            <v-card
                                v-for="entry in feedEntries"
                                :key="entry.id"
                                variant="flat"
                                border
                                class="mb-2 py-3 ps-5 pe-4 last:mb-0"
                            >
                                <span
                                    class="absolute inset-y-0 inset-s-0 w-1"
                                    :class="KIND_META[entry.kind].stripe"
                                    aria-hidden="true"
                                />
                                <div class="flex flex-wrap items-center gap-2">
                                    <v-chip
                                        size="small"
                                        variant="tonal"
                                        :color="KIND_META[entry.kind].color"
                                    >
                                        <component
                                            :is="KIND_META[entry.kind].icon"
                                            :size="14"
                                            class="mr-1"
                                            aria-hidden="true"
                                        />
                                        {{ entry.kind }}
                                    </v-chip>
                                    <span class="text-xs opacity-muted">
                                        {{ formatTime(entry.timestamp) }}
                                    </span>
                                </div>

                                <pre
                                    v-if="showRawEvents"
                                    class="mt-2 overflow-x-auto font-mono text-xs"
                                    >{{ JSON.stringify(entry.payload, null, 2) }}</pre>
                                <dl
                                    v-else
                                    class="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs sm:grid-cols-4"
                                >
                                    <div class="flex justify-between gap-2">
                                        <dt class="opacity-muted">
                                            {{ t('realtime-playground-page.stat-uptime') }}
                                        </dt>
                                        <dd>{{ formatUptime(entry.payload.uptimeSeconds) }}</dd>
                                    </div>
                                    <div class="flex justify-between gap-2">
                                        <dt class="opacity-muted">
                                            {{ t('realtime-playground-page.stat-heap') }}
                                        </dt>
                                        <dd>
                                            {{ formatMegabytes(entry.payload.memory.heapUsed) }} /
                                            {{ formatMegabytes(entry.payload.memory.heapTotal) }}
                                        </dd>
                                    </div>
                                    <div class="flex justify-between gap-2">
                                        <dt class="opacity-muted">
                                            {{ t('realtime-playground-page.stat-requests') }}
                                        </dt>
                                        <dd>
                                            {{ entry.payload.http.totalRequests }} ({{
                                                t(
                                                    'realtime-playground-page.stat-errors',
                                                    { count: entry.payload.http.totalErrors },
                                                    entry.payload.http.totalErrors
                                                )
                                            }})
                                        </dd>
                                    </div>
                                    <div class="flex justify-between gap-2">
                                        <dt class="opacity-muted">
                                            {{ t('realtime-playground-page.stat-sse-clients') }}
                                        </dt>
                                        <dd>{{ entry.payload.realtime.sseClients }}</dd>
                                    </div>
                                </dl>
                            </v-card>
                        </template>
                        <p v-else class="m-0 p-4 text-center opacity-75">
                            {{ t('realtime-playground-page.empty-metrics') }}
                        </p>
                    </div>
                </div>
            </v-card>
        </section>
    </div>
</template>
