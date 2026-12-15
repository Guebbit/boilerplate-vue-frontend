---
source: src/modules/observability/tests/store.spec.ts
source_sha256: 303d4ef9361504b99b86841212a957cd5febd03fc81248ead268fe5621d74b34
context_sha256: 2c8e9b06750cbe71799c8ffbd8b51661b8d5e91688abc92aa2991f7bc9939929
generated_at: 2026-12-14T11:06:54.396266+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/store.spec.ts

## Purpose
Vitest unit tests for the realtime observability Pinia store (`useObservabilityRealtimeStore`). They check each store action's effect on state, using a fresh Pinia instance for every test.

## Key elements
- `makeSnapshot(timestamp)`: helper that builds a minimal valid `MetricsSnapshotEvent` (uptime, memory, http and realtime fields filled with small constants) for the given timestamp.
- `beforeEach`: calls `setActivePinia(createPinia())` so no state carries over between tests.
- Test cases:
  - Initial state: `status` is `'idle'`, and `latestSnapshot`, `latestUpdate`, `latestHeartbeatAt` and `lastError` are all unset (asserted with `toBeUndefined`).
  - `setStatus`: changes `status` (`'connecting'`, then `'open'`).
  - `setSnapshot`: stores the payload in `latestSnapshot`.
  - `setUpdate`: stores the payload in `latestUpdate`.
  - `setHeartbeat`: stores only the payload's `timestamp` in `latestHeartbeatAt`, and leaves `latestSnapshot` and `latestUpdate` unset.
  - `setError`: stores the message in `lastError`.
  - Overwrite: calling `setSnapshot` twice leaves the later snapshot in `latestSnapshot`.

## Relationships
- Imports `useObservabilityRealtimeStore` from `../store` (`src/modules/observability/store.ts`) and tests its state fields and actions directly.
- Imports the `MetricsSnapshotEvent` type from `@types` to type the test payloads.

## Notes
- The heartbeat test passes a full snapshot-shaped payload to `setHeartbeat` and asserts that only its timestamp is kept.
- The tests cover only the store's actions and state. They do not cover any SSE connection logic.
