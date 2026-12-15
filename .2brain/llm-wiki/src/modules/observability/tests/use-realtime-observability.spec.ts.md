---
source: src/modules/observability/tests/use-realtime-observability.spec.ts
source_sha256: de4dc1419bc0bf113a93508fbd3081f44a10b75b81fede37ccdef7c0135c3e83
context_sha256: 9c9aa4e1cee478099d6914a02dd6558d461d6677e20859ab8fdbe8dd0d5b7ccc
generated_at: 2026-12-14T11:07:36.609344+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/use-realtime-observability.spec.ts

## Purpose

Unit tests for the SSE composable `useRealtimeObservability` that feeds the observability dashboard. The transport is mocked (`createSseClient`), so the tests cover only the wiring. They check which URL is opened, which store action each event name reaches, and that the module-level singleton client is closed before a second connection replaces it. The transport itself is tested elsewhere, in `tests/unit/infrastructure/create-sse-client.*.spec.ts`.

## Key elements

- **`close` / `createSseClient`**: shared `vi.fn` mocks. `vi.mock('@/infrastructure/create-sse-client')` routes the composable to `createSseClient`, which returns `{ close }`. The mock declares unused parameters so `mock.calls` is typed and the url, event names and callbacks can be asserted.
- **`makeEvent(timestamp)`**: builds a minimal `MetricsSnapshotEvent` payload that is valid for every metrics event.
- **`loadComposable()`**: calls `vi.resetModules()`, then dynamically imports `../use-realtime-observability` and `../store`. It returns `useRealtimeObservability` and `useObservabilityRealtimeStore` from the same fresh module graph.
- **`lastCallbacks()`**: returns the `SseClientCallbacks` passed to the most recent `createSseClient` call, so tests can fire `onOpen`, `onError` and `onEvent` by hand.
- **`connect` tests**:
  - The URL comes from `VITE_API_SSE`, and the event-name set is asserted order-independently: `observability.heartbeat`, `observability.metrics.snapshot` and `observability.metrics.updated`.
  - If `VITE_API_SSE` is unset, the URL falls back to `<VITE_API_URL>/observability/events`.
  - It can also derive from a runtime `globalThis.__APP_CONFIG.API_URL`.
  - A runtime `API_URL` beats a build-time `VITE_API_SSE`.
  - A runtime `API_SSE` beats `VITE_API_SSE`.
  - The store status is `connecting` right after `connect()`.
  - A second `connect()` closes the previous client, so only one stream is open.
- **Transport callback tests**: `onOpen` sets the status to `open`. `onError` sets the status to `error` and `lastError` to `'SSE connection error'`.
- **Event routing tests**: `observability.metrics.snapshot` sets `latestSnapshot` and appends a `snapshot-<timestamp>` entry. `observability.metrics.updated` sets `latestUpdate` and appends an `update-<timestamp>` entry. `observability.heartbeat` is the fallthrough case. It sets `latestHeartbeatAt` and appends a `heartbeat-<timestamp>` entry. Each case also checks that the other two `latest*` fields stay `undefined`.

## Relationships

- **`src/modules/observability/use-realtime-observability.ts`**: the system under test. Its `useRealtimeObservability().connect()` is driven directly, and its module-level `activeClient` is the reason for the per-test module reset.
- **`src/modules/observability/store.ts`**: `useObservabilityRealtimeStore` supplies the observable state (`status`, `lastError`, `latestSnapshot`, `latestUpdate`, `latestHeartbeatAt`, `entries`) that the assertions read. A fresh Pinia is set as active in `beforeEach`.
- **`@/infrastructure/create-sse-client`**: fully mocked, with only its types imported.

## Notes

- Every test must load the composable through `loadComposable()`. Without a fresh module, `activeClient` leaks between tests and the reconnect assertions can pass for the wrong reason.
- URL resolution order, as tested: runtime `API_SSE`, then runtime `API_URL`, then `VITE_API_SSE`, then `VITE_API_URL`. The runtime `API_URL` over build-time `VITE_API_SSE` case matches a real e2e bug. All shards share one baked-in `VITE_API_SSE`, and only the runtime `API_URL` override says which backend a shard should use.
- Tests that set `__APP_CONFIG` remove it with `Reflect.deleteProperty` in `.finally`.
- Env values are set with `vi.stubEnv`. Tests are written as promise chains, because `loadComposable` is async.
- The snapshot and update cases check that no other `latest*` field was set. This guards the routing's early returns, so a snapshot never falls into the heartbeat branch.
