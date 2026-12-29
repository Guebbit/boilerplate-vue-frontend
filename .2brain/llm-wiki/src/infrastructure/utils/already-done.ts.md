---
source: src/infrastructure/utils/already-done.ts
source_sha256: e9663d30acb69b49643012814153f7354c36e82c82a3f38bdb438fb455896fd8
context_sha256: 9cb42be5e0ea0b3a00fcd953dde022d5081fdb36028e83828251dd69889124ea
generated_at: 2026-12-29T05:53:20.665702+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/already-done.ts

## Purpose
Helpers for treating a refused write as successful when it was actually already applied. A write that was sent twice, or whose answer was lost, can be refused on the second attempt even though the record already reflects it. These helpers re-read the record before the refusal is believed. Background is in `docs/understand/request-flow-strategies.md#forms-and-late-answers`.

## Key elements
- `orAlreadyDone(error, read, holds)` reads the record again.
  - If `holds(record)` is true, it resolves with the record.
  - If `holds` is false, or the re-read fails, it rejects with the original `error`.
  - The comment on `read` says it stores what it finds, so the tag it takes is never newer than the record held.
- `orAlreadyGone(error, read)` is the equivalent for deletes.
  - It first calls `rethrowUnlessAbsent(error, 404)`, so any non-404 error is thrown immediately.
  - It then re-reads the record. If the read succeeds, the record still exists, so it rejects with the original `error`.
  - If the read fails with a 404 (checked with `absentIs`), it resolves with `void`. Any other read failure rejects with the original `error`.

## Relationships
- Imports `absentIs` and `rethrowUnlessAbsent` from `@/infrastructure/utils/errors.ts` to detect 404 "absent" errors.
- `scripts/mutation/ci/merge.ts` is a graph neighbor of this file. The file content shows no interaction beyond that.

## Notes
- Both functions always reject with the caller's original `error` object, never with the re-read's error.
- The functions don't perform the write or delete themselves. The caller supplies `read` and, for writes, the `holds` predicate.
