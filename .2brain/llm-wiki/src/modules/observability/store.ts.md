---
source: src/modules/observability/store.ts
source_sha256: 6246f64eda730a920977f7e134f85c234d504aa90fa660e806731fed68ab3ca7
context_sha256: 4a35caf420d889bcc2ed362ed66b80e08c2f7d43c696344ab18a5123473013b1
generated_at: 2026-12-14T11:04:40.902986+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/store.ts

## Purpose
Pinia store holding the live state of the observability dashboard's SSE metrics stream: connection status, the latest payloads, and a capped event feed. It is pure state plus setters; the connection itself lives in `use-realtime-observability.ts`, which calls these actions.

## Key elements
- `useObservabilityRealtimeStore` — the only export; a setup-style Pinia store with id `'observability-realtime'`.
- State refs:
  - `status` — `RealtimeConnectionStatus`, starts as `'idle'`.
  - `latestSnapshot` — full `MetricsSnapshotEvent` sent when the stream opens; `undefined` until then.
  - `latestUpdate` — most recent incremental `MetricsSnapshotEvent`; `undefined` until one arrives.
  - `latestHeartbeatAt` — timestamp string of the last heartbeat, used to tell a quiet-but-open stream from a stalled one.
  - `entries` — `RealtimeMetricsEntry[]` event feed.
  - `lastError` — last error message for UI display; `undefined` if nothing has failed.
- Actions: `setStatus`, `setSnapshot`, `setUpdate`, `setHeartbeat`, `addEntry`, `setError`. Each one assigns or appends to the matching ref.

## Relationships
- `src/modules/observability/use-realtime-observability.ts` — the composable that owns the SSE connection and drives these actions.
- `src/modules/observability/types.ts` — supplies `RealtimeConnectionStatus` and `RealtimeMetricsEntry`.
- `@types` — supplies `MetricsSnapshotEvent`.
- `src/modules/observability/index.ts` — a neighbor in the module graph.
- `src/modules/observability/tests/store.spec.ts` and `src/modules/observability/tests/use-realtime-observability.spec.ts` — the tests that exercise the store directly and through the composable.

## Notes
- `addEntry` replaces the array with `[...entries, entry].slice(-100)`, so the feed keeps only the newest 100 entries. The cap is hard-coded.
- `setHeartbeat` takes a `MetricsSnapshotEvent` and keeps only its `timestamp`.
- There is no action to clear or reset state. `setError` takes a string only, so clearing `lastError` would need a new action.
