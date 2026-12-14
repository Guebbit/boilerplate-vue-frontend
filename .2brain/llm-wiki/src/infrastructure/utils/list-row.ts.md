---
source: src/infrastructure/utils/list-row.ts
source_sha256: 7bf537ecdfe266821e3346a294f8f1e1cf31896b5d2f71711b1049243abedfbc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:14:12.283518+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/list-row.ts

## Purpose
Helpers for staff list rows that are stored with the toolkit's `partial` merge, which overlays a row on the full cached record. Because the API omits cleared fields instead of sending `null`, a plain merge would keep stale cached values. This file makes omitted keys explicit and detects when a list row disagrees with a cached record.

## Key elements
- **`unsetOmitted(listKeys, row)`**: Returns `row` with an explicit `undefined` for every key in `listKeys` that the row omits. The merge then overwrites the stale cached value. Keys outside `listKeys` (detail-only fields) are never named, so the merge leaves them alone. `listKeys` is typed `Record<keyof TRow, true>`, so the compiler flags a list that misses a key the contract gained.
- **`createListStaleTracker(listKeys)`**: Factory for a tracker over rows with a string `id`. It keeps an internal `Set` of stale ids and returns:
  - `note(rows, cachedOf)`: For each row, looks up the cached record by id. If one exists and any list key differs under lodash `isEqual`, the id is noted. Rows with nothing cached are skipped.
  - `take(id)`: Returns whether the id was noted and removes it from the set.

## Relationships
No graph neighbors. The only external dependency is `isEqual` from `lodash-es`.

## Notes
- Only the list keys are compared, because a row never carries detail-only fields.
- A key the row omits reads as `undefined` during comparison, so a cleared field counts as a change.
- The stale tracker exists because a `partial` merge keeps a record's freshness. Without it, a fresh full record whose list fields changed would be served unchanged on the next detail read.
- `take` is consume-once: after it returns `true`, the id is forgotten until `note` flags it again.
- `unsetOmitted` uses a type cast, since `Object.fromEntries` cannot name the keys. They are exactly `keyof TRow` by construction.
