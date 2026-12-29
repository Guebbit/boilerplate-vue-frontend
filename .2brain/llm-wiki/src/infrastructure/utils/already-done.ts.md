---
source: src/infrastructure/utils/already-done.ts
source_sha256: 0a69e494d7f1a6668644edb3a778735f6e79478388569cb4bc6845b21b675fca
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:08:48.728306+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/already-done.ts

## Purpose
Handles the case where a write was sent twice, or its response was lost, so the server refuses the repeat even though the operation succeeded. Before the refusal is accepted, the helper reads the record again to check whether the operation had in fact already taken effect. The module doc links to `docs/understand/request-flow-strategies.md#forms-and-late-answers`.

## Key elements
- `orAlreadyGone(error, read)`: for a delete that was refused.
  - If `error` is not a 404, it is rethrown immediately via `rethrowUnlessAbsent(error, 404)`.
  - If it is a 404, `read()` is called to fetch the record again.
    - If the read succeeds, the record still exists, so the original `error` is thrown.
    - If the read fails with a 404, the record is confirmed gone and the promise resolves with `void`.
    - If the read fails with any other error, the original `error` is thrown.

## Relationships
- Imports `absentIs` and `rethrowUnlessAbsent` from `@/infrastructure/utils/errors.ts`. These do the 404 checks.
- No other files are linked through the dependency graph.

## Notes
- The function always rejects with the original delete `error`, never with the read's error.
- A 404 on the delete counts as "done" only when a follow-up read also fails with a 404.
- `rethrowUnlessAbsent` throws synchronously, so a non-404 `error` throws before a promise is returned instead of producing a rejected promise.
