---
source: tests/unit/infrastructure/create-sse-client.events.spec.ts
source_sha256: ff8a432da719ba7cd10d766c1373388369bfe096fc00a5d35c3d6de3b3125345
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T09:02:24.906967+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/create-sse-client.events.spec.ts

## Purpose

Vitest unit tests for `createSseClient` (`@/infrastructure/create-sse-client`), covering how it routes named SSE events to an `onEvent` callback, how it handles malformed frames, and how it enforces AsyncAPI payload contracts when validation is switched on. The tier's real contract declares no stream, so the tests use fixture events (`fixture.snapshot`, `fixture.updated`, `fixture.heartbeat`) and a mocked schema set.

## Key elements

- **`vi.mock('@types', ...)`**: keeps the real module's exports but overrides `SSE_EVENT_PAYLOAD_SCHEMAS` with one JSON Schema, for `fixture.heartbeat`. It requires `timestamp` (string) and `uptimeSeconds` (number).
- **`events(...names)`**: wraps fixture event names with `asStub<never[]>` so they satisfy the client's event-name type. That generated union is `never` in this tier.
- **`EventSourceMock`**: a fake `EventSource` that records listeners per event name. Its `emit(eventName, event)` fires them, `close` is a `vi.fn()`, and `readyState` starts at 0.
- **`source` and `beforeEach`**: `beforeEach` stubs the global `EventSource` with a `function` constructor that creates a fresh `EventSourceMock` on every `new EventSource()`, stored in `source`. It then calls `vi.resetModules()`.
- **Event routing tests**:
  - A named event is forwarded to `onEvent(name, parsedPayload)`.
  - Frames with invalid JSON are silently ignored.
  - The three event types are dispatched independently, in the order emitted.
- **`with contract validation on`**: sets `VITE_VALIDATE_RESPONSES=true` and uses `VALID_METRICS` as a payload that matches the heartbeat schema.
  - A valid frame is forwarded.
  - An invalid frame (`uptimeSeconds: 'soon'`) is dropped, and the logger's `error` is called with a message containing `uptimeSeconds`.
  - With `PROD=true` and `VITE_CONTRACT_THROW=true` (the e2e build), the invalid frame is still dropped and logged.
  - With `PROD=true` and `VITE_CONTRACT_THROW=''`, the invalid frame is logged but still forwarded, which the test says mirrors REST behaviour.

## Relationships

- Imports `asStub` from `tests/support/stub.ts` to cast partial objects into `MessageEvent` (frames carrying only `data`) and the `never[]` event-name list.

## Notes

- Each test imports the client with `import(...)` after `vi.resetModules()`, so every test gets a fresh module evaluation. Env stubs such as `VITE_VALIDATE_RESPONSES` therefore take effect at import time.
- The `EventSource` stub is a `function`, not an arrow, so it works with `new`. Returning an object from it makes that object the constructed result.
- The `// requires-module: none` header marks the file as not needing any optional module.
- Contract validation is gated by `VITE_VALIDATE_RESPONSES`. In production builds, `VITE_CONTRACT_THROW` decides whether an invalid frame is dropped or forwarded.
