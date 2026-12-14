---
source: src/infrastructure/utils/single-flight.ts
source_sha256: 65d4a367f6fd272ea351f384e2ddb7eeec4ef95aa6686490367f26d9f906c6a0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:14:55.233576+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/single-flight.ts

## Purpose
Provides a small guard that drops a repeat call to an async handler while the first call is still unsettled. It exists for confirm-then-write handlers: the dialog store queues questions, so two quick presses on a trigger would ask twice and write twice. `:disabled="loading"` alone can't prevent this because the attribute only updates on the next render.

## Key elements
- `singleFlight(action)` is the only export. It wraps an async handler and returns a guarded handler with the same arguments.
  - While a call is running, further calls return `undefined` and do not invoke `action`.
  - Otherwise it calls `action` and returns its promise, resolving to the action's result.
  - The guard is released via `.finally()`, so it frees on both success and failure.
  - If `action` returns a falsy value (the type allows `undefined`) instead of a promise, the guard is released immediately and `undefined` is returned.

## Relationships
No graph neighbors. It is a standalone utility with no imports.

## Notes
- Apply it to the whole handler, including the confirmation step, not just the write.
- State is a single closure-level `running` flag per wrapped handler. Each `singleFlight(...)` call gets its own flag, and the flag ignores arguments, so calls with different arguments are still dropped while one is in flight.
- Dropped calls are silent: callers get `undefined` rather than an error or the in-flight promise.
- A rejection from `action` still propagates to the caller of the first call. The guard only resets its flag.
- If `action` throws synchronously, the code has no `try`/`catch`, so `release` is never called and the guard stays locked.
