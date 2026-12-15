---
source: tests/unit/infrastructure/create-sse-client.events.spec.ts
source_sha256: ea2c724cb0197abb88acfca3ffa4db9748cc22dd020129aaaed6062e543ccf87
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T12:17:21.836122+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/create-sse-client.events.spec.ts

## Purpose
Vitest unit tests for `createSseClient` (`@/infrastructure/create-sse-client`). They cover how incoming named SSE events are routed to the `onEvent` callback, how malformed frames are handled, and how AsyncAPI contract validation behaves when `VITE_VALIDATE_RESPONSES` is enabled. The tests use a mocked `EventSource`, so no network is involved.

## Key elements
- **`EventSourceMock`**: a stand-in for the browser `EventSource`. It records listeners per event name in `listeners`, has an `emit(eventName, event)` helper that calls them, and has `readyState` and a `close` spy.
- **`source`**: a module-level variable holding the most recently constructed mock.
- **`beforeEach` setup**:
  - It stubs the global `EventSource` with a `vi.fn` that uses a `function` (not an arrow) so `new` works. Each construction creates a new mock and returns it, which also updates `source`.
  - It calls `vi.resetModules()`, and each test then imports `createSseClient` dynamically to get a fresh module evaluation.
- **Basic routing tests**:
  - A named event (`observability.metrics.snapshot`) calls `onEvent(eventName, parsedJson)`.
  - A frame with invalid JSON is silently ignored.
  - The three event types (`snapshot`, `updated`, `heartbeat`) are dispatched independently and in order.
- **`with contract validation on` suite**: it stubs `VITE_VALIDATE_RESPONSES=true` and uses a `VALID_METRICS` payload shaped as `asyncapi.yaml` declares it.
  - A frame that matches its event contract is forwarded.
  - A frame with an invalid field (`uptimeSeconds: 'soon'`) is dropped, and an error is logged with a message containing the field name.
  - With `PROD=true` and `VITE_CONTRACT_THROW=true` (the e2e build), the invalid frame is dropped and the field is logged.
  - With `PROD=true` and `VITE_CONTRACT_THROW` empty, the invalid frame is logged but still forwarded, "as REST does".

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which these tests use to build partial `MessageEvent` objects (`{ data }`) to emit through the mock.

## Notes
- Modules are re-imported inside each test after `vi.resetModules()`, so env stubs set in a test are read by a fresh module instance. Each test uses the dynamic `import(...)` rather than a top-level import.
- The file starts with a `// requires-module: none` marker.
- The validation tests mock the logger's error method with `vi.spyOn(...).mockImplementation`. Env stubs use `vi.stubEnv`.
