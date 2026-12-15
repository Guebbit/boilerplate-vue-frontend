---
source: src/modules/observability/use-realtime-observability.ts
source_sha256: 2524b1a46712edee3b5ec3c7aad18bff2025737644d91a29a01f27b718851750
context_sha256: 2202a49a3fff0045e47866ff3cf8bcb83033575fbffb3248c6471894e9fdb8a2
generated_at: 2026-12-14T11:08:05.592595+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/use-realtime-observability.ts

## Purpose
A Vue composable that manages a single module-level Server-Sent Events (SSE) connection feeding the observability dashboard. `connect` opens the stream and routes each typed event into the observability realtime store. `disconnect` tears the stream down. Because the client lives outside the composable's closure, re-mounting a consuming component never opens a second stream.

## Key elements
- `useRealtimeObservability()` — the exported composable. It returns `...storeToRefs(store)` (status, latest payloads, feed, last error) plus `connect` and `disconnect`.
- `connect()` — closes any existing client and sets status to `connecting`. It then creates a new SSE client with `createSseClient`:
  - `onOpen` sets status `open`.
  - `onError` sets status `error` and the error message `'SSE connection error'`.
  - `onEvent` routes by event name:
    - `observability.metrics.snapshot` calls `setSnapshot`.
    - `observability.metrics.updated` calls `setUpdate`.
    - Any other event calls `setHeartbeat`.
  - Each event also calls `addEntry` with an id of the form `<kind>-<timestamp>`, a `kind` of `snapshot`, `update` or `heartbeat`, plus the timestamp and payload.
- `disconnect()` — closes the active client, clears it and sets status `closed`. It is safe to call when nothing is open.
- `activeClient` — the module-level singleton holding the current SSE client.
- `OBSERVABILITY_EVENT_NAMES` — `Object.values(OBSERVABILITY_CHANNELS)`. This is the per-stream constant, used because the contract's flat event list also includes other streams' events.
- `sseEndpoint()` — resolves the stream URL (see Notes).

## Relationships
- `src/modules/observability/store.ts` — `useObservabilityRealtimeStore` supplies the state and actions (`setStatus`, `setError`, `setSnapshot`, `setUpdate`, `setHeartbeat`, `addEntry`). The composable exposes the store's refs through `storeToRefs`.
- `src/modules/observability/views/RealtimePlayground.vue` and `src/modules/observability/index.ts` — the graph lists these as neighbors of this file. The listing alone doesn't show how they interact.
- `src/modules/observability/tests/use-realtime-observability.spec.ts` — the spec for this composable.

## Notes
- Endpoint resolution priority:
  1. Runtime `API_SSE`.
  2. If a runtime `API_URL` override is set, `${baseURL}/observability/events`. This lets e2e shards and containers reach their own backend with one built bundle.
  3. Build-time `VITE_API_SSE`.
  4. `${baseURL}/observability/events`, so an empty value never opens an `EventSource` against the page itself.
- The stream is opened via `createSseClient` (`@/infrastructure/create-sse-client`). The base URL comes from `@/infrastructure/http/client`, runtime overrides are read with `runtimeValue` from `@/infrastructure/runtime-config`, and channel names come from `@types`.
- `connect` replaces any existing connection rather than reusing it.
- Any event that is neither snapshot nor updated is treated as a heartbeat by default, with no explicit check.
- Entry ids are derived from the payload timestamp, so two events of the same kind with the same timestamp produce the same id.
