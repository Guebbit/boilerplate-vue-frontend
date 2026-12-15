---
source: src/infrastructure/utils/single-flight.ts
source_sha256: 65d4a367f6fd272ea351f384e2ddb7eeec4ef95aa6686490367f26d9f906c6a0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:03:04.053545+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/single-flight.ts

## Purpose
Provides a small guard that drops repeat calls to an async handler while the first call is still unsettled. It exists for confirm-then-write handlers: the dialog store queues questions, so two quick presses on a trigger would ask twice and write twice. `:disabled="loading"` can't prevent this alone, because the attribute only updates on the next render.

## Key elements
- `singleFlight(action)`: the only export. It wraps an async function and returns a guarded version with the same arguments.
  - While a prior call is running, new calls return `undefined` and `action` is not invoked.
  - Otherwise it sets an internal `running` flag and calls `action` with the arguments passed through.
  - If `action` returns a falsy value (it may return `undefined`), the flag is released immediately and `undefined` is returned.
  - Otherwise it returns `started.finally(release)`, so the guard is freed on both success and failure.
  - Return type: `Promise<TResult | undefined> | undefined`.

## Relationships
None. The file has no imports and no graph neighbors.

## Notes
- The guard state is per wrapped function, held in a closure. Each call to `singleFlight` gets its own independent `running` flag.
- Apply it to the whole handler (confirmation plus write), not only the write step. Otherwise the confirmation dialog can still be queued twice.
- Dropped calls resolve to `undefined`, not a rejected promise, so callers can't distinguish "dropped" from an action that legitimately returned `undefined`.
- Rejections from `action` still propagate to the caller after the guard is released.
- A synchronous throw from `action` is not caught, so `release` never runs and the guard stays locked permanently.
