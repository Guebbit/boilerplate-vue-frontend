---
source: tests/unit/infrastructure/create-sse-client.connection.spec.ts
source_sha256: 211efe7ff42b358833fa5d8068e4f08a02a250258a36a1b0ff54bf3131795c88
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:02:09.800930+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/create-sse-client.connection.spec.ts

## Purpose
Vitest unit tests for the connection behavior of `createSseClient` (imported from `@/infrastructure/create-sse-client`). They cover the `onOpen`/`onError` callbacks, closing the client, and the client's reconnect logic when the browser permanently closes an `EventSource`. The file is tagged `// requires-module: none`.

## Key elements
- **`EventSourceMock`**: a fake `EventSource`. It records listeners by event name, has `emit(eventName, event)` to fire them, a `readyState` that starts at `0`, and a `close` that is a `vi.fn()`.
- **`source`**: a module-level variable holding the most recently constructed mock. The stubbed `EventSource` constructor assigns a new mock each time it is called, so each reconnect gets a fresh source.
- **`beforeEach`**: replaces the global `EventSource` with a `vi.fn` stub. The stub is a regular `function`, so it works with `new`, and it returns the new mock. It then calls `vi.resetModules()`, so each test re-imports the client module through a dynamic `import()`.
- **`closeForGood()`**: sets `source.readyState = 2` (closed) and emits an `error` event. This simulates the browser giving up on the connection.
- **Basic tests**:
  - `onOpen` is called once when `open` is emitted.
  - `onError` is called with the error event.
  - `client.close()` calls the underlying source's `close` once.
- **Reconnect suite** ("when the browser gives up on the connection"): uses fake timers and checks that:
  - a new source opens after 1 s, then 2 s, then 4 s, with exact boundary checks at 999 ms and 1999 ms;
  - the wait resets to 1 s once a connection emits `open`;
  - the wait stays at a maximum (nine constructions after eight failures, each followed by a 30 s advance);
  - an `error` while `readyState` is `0` (the browser is still retrying) triggers no new source;
  - after the caller calls `client.close()`, no new source opens and `source.close` has been called.

## Relationships
It has no graph neighbors. It tests `@/infrastructure/create-sse-client` directly, through dynamic imports. It uses only the stubbed global `EventSource` and Vitest utilities.

## Notes
- `vi.resetModules()` and the dynamic `import()` give each test a fresh module evaluation, so any module-level state in the client does not carry over between tests.
- The second argument to `createSseClient` is passed as `[]` in every test, and the third is an options object (`onOpen`/`onError`) or omitted. The file does not show what the array is for.
- The exact backoff cap is not asserted. The test only shows that after repeated failures with 30 s advances, each failure produces exactly one new source.
