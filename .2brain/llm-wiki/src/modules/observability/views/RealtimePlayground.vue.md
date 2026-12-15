---
source: src/modules/observability/views/RealtimePlayground.vue
source_sha256: 8ddbc2cae1a74f944a4a8b662afe1446e76c931fe00e4295ba694830b89b1dde
context_sha256: c9f979ce349cd02562f73a4c596d6a546036cdaa4d33bf3adab5f1591650406b
generated_at: 2026-12-14T11:08:39.880487+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/views/RealtimePlayground.vue

## Purpose
Route view (the "SSE observability" playground page) that displays live state from the realtime observability stream. It shows the connection status, connect/disconnect controls, KPI tiles for the latest event, and a scrollable feed of received events. The feed can toggle between a metric grid and raw JSON for each entry.

## Key elements
- **Named component block** (`<script>`): exports `name: 'RealtimePlaygroundPage'`. This gives the SFC a stable name for devtools and `<KeepAlive>`, since `<script setup>` cannot declare one.
- **`useRealtimeObservability()`**: supplies `status`, `entries`, `connect` and `disconnect`. They are aliased locally as `observabilityStatus`, `observabilityEntries`, `connectObservability` and `disconnectObservability`.
- **`onUnmounted(disconnectObservability)`**: closes the SSE connection when the user leaves the page.
- **`showRawEvents`**: a `ref(false)` bound to a `v-switch`. When on, each feed entry renders `JSON.stringify(entry.payload, null, 2)` in a `<pre>` instead of the metric `<dl>` grid.
- **`KIND_META`**: maps each `RealtimeMetricsEntry['kind']` (`snapshot`, `update`, `heartbeat`) to a lucide icon (`Camera`, `RefreshCw`, `HeartPulse`), a `ThemeColor` chip color and a stripe class (`bg-info`, `bg-primary`, `bg-secondary`).
- **`latestEntry`**: a computed over `entries.at(-1)`. It drives the KPI tiles and the live summary line.
- **`feedEntries`**: a computed over `entries.toReversed()`, so the newest event appears first.
- **Template**:
  - A status chip (`role="status"`, with an aria-label built from the i18n key `connection-status`).
  - Connect and disconnect buttons.
  - A raw-events switch.
  - A "current" section of four `CardMaterialStat` tiles (uptime, heap used/total, requests with an error-count subtitle, SSE clients), shown only when `latestEntry` exists.
  - A feed summary line (`role="status"`, `aria-live="polite"`).
  - A focusable `role="log"` scroll box (`max-h-80`) of `v-card` entries. Each entry has a kind stripe, a kind chip with icon, a timestamp, and either the metric grid or the raw JSON.
- **`data-test` hooks**: `realtime-status`, `realtime-connect`, `realtime-disconnect`, `realtime-raw-events`, `realtime-requests`, `realtime-feed-summary`.

## Relationships
- **`use-realtime-observability.ts`**: the source of all live state and the connect/disconnect actions. This view only renders that state and calls those actions.
- **`types.ts`**: provides `RealtimeMetricsEntry`, which types the `KIND_META` keys. Entries expose `id`, `kind`, `timestamp` and `payload`.

## Notes
- **Accessibility**:
  - Only the one-line summary is a live region. The feed itself is a non-live `role="log"` with `tabindex="0"`, so it is keyboard-scrollable without re-announcing every card on each event.
  - The status chip's aria-label spells out "connection status" so the bare status word has context.
- **Stripe element**: the colored start-edge stripe is a separate absolutely positioned `<span>` because Vuetify's card border color is a single value for all sides.
- **Pluralization**: the error count and feed summary pass a third argument (a count) to `t(...)` for plural selection.
- **Unmount behavior**: the connection is closed on unmount, so it does not stay open for the rest of the session.
