---
source: src/infrastructure/utils/list-row.ts
source_sha256: 7bf537ecdfe266821e3346a294f8f1e1cf31896b5d2f71711b1049243abedfbc
context_sha256: 2a4b8df7f33caa848982824cc63f6076fdb403471cffdb2c992a71798564b627
generated_at: 2026-12-14T10:02:19.643170+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/list-row.ts

## Purpose
Helpers for staff list rows stored with the toolkit's `partial` merge. That merge overlays a row on the full cached record, so a key the row omits (the API never sends `null`, so absent means unset) would keep its stale cached value. This file makes omissions explicit and tracks cached records that a list row has contradicted.

## Key elements
- **`unsetOmitted(listKeys, row)`**: returns the row with an explicit `undefined` for every key in `listKeys` that the row omits. The merge then overwrites the stale cached values. Keys outside the list schema (detail-only fields) are never named, so the merge leaves them alone.
- **`createListStaleTracker(listKeys)`**: factory that keeps an internal `Set` of stale ids and returns two functions:
  - `note(rows, cachedOf)`: for each row that has a cached record, compares every list key with lodash `isEqual`. If any key differs, the id is marked stale. Rows with nothing cached are skipped.
  - `take(id)`: returns whether the id was marked stale, and removes the mark (`Set.delete`).
- `listKeys` is typed `Record<keyof TRow, true>`, so the compiler rejects a key list that misses a key the contract gained.

## Relationships
- `tests/cross-cutting/module-map.spec.ts` is the only listed graph neighbor. The file content shows no direct interaction with it, so the link is probably a module-map or structure check.

## Notes
- `unsetOmitted` uses a cast (`as Partial<TRow>`) because `Object.fromEntries` can't type its keys. The keys are exactly `keyof TRow` by construction.
- The stale check treats an omitted key as `undefined`, so a field someone else cleared counts as a change.
- The tracker exists because a `partial` merge keeps a record's freshness. Without it, a fresh full record whose list fields changed would be served unchanged on the next detail read.
- `take` consumes the mark, so each disagreement triggers at most one refetch.
