---
source: tests/unit/infrastructure/create-sse-client.connection.spec.ts
source_sha256: 211efe7ff42b358833fa5d8068e4f08a02a250258a36a1b0ff54bf3131795c88
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:17:08.676674+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/create-sse-client.connection.spec.ts

## Purpose
Vitest unit tests for the connection behavior of `createSseClient` (imported from `@/infrastructure/create-sse-client`). They cover the open, error and close callbacks. They also cover automatic reconnection with exponential backoff when the browser permanently closes an `EventSource`. The file is tagged `// requires-module: none`.

## Key elements
- **`EventSourceMock`**: a stand-in for `EventSource`.
  - It records listeners per event name.
  - `emit(name, event)` calls them.
  - It has a `readyState` field, which starts at `0`.
  - Its `close` is a `vi.fn()`.
- **`source`**: a module-level variable holding the most recently constructed mock. Each `new EventSource()` creates a fresh one.
- **`beforeEach` setup**:
  - Stubs the global `EventSource` with a `vi.fn` that wraps a regular `function`, so it works with `new` and returns a new mock each time.
  - Calls `vi.resetModules()`, so each test dynamically imports a freshly evaluated module.
- **`closeForGood()`**: sets `source.readyState = 2` (CLOSED) and emits an `error` event. This simulates the browser giving up on the connection.
- **Basic tests**:
  - `onOpen` fires on the `open` event.
  - `onError` receives the error event.
  - `client.close()` closes the underlying source once.
- **Reconnection tests** (fake timers, in a nested `describe`):
  - A new source opens after 1 s, then 2 s, then 4 s.
  - The backoff resets once a connection opens.
  - The wait is capped. After 8 failures, each with 30 s advanced, `EventSource` has been constructed 9 times.
  - An error while `readyState` is `0` (the browser is still retrying) schedules nothing.
  - After the caller calls `client.close()`, no new source opens, even after 60 s.

## Relationships
It has no graph neighbors. It tests `createSseClient` through dynamic imports, using the signature `createSseClient(url, listeners[], { onOpen?, onError? })`. It relies on a stubbed global `EventSource` and Vitest fake timers.

## Notes
- Each test imports the module dynamically after `vi.resetModules()`, so module state is not shared between tests.
- Reconnection depends on `readyState === 2`. An error on a source with `readyState` `0` is ignored, because the browser retries those itself.
- The tests assert call counts on the stubbed `EventSource` constructor to detect reconnection attempts.
