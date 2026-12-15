---
source: src/infrastructure/utils/use-stale-record.ts
source_sha256: 36abc9dafeb4aeac2b2b42191caced83ea33af7d36d637d0058aa67d0afb52b5
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T10:04:19.280828+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-stale-record.ts

## Purpose
A Vue composable that handles what an edit form should do when its save is rejected with HTTP 412 (the record changed on the server since it was loaded). It shows a warning rather than a failure, offers "reload latest", and never resends the stale edit automatically. It pairs with `useBlockingError` (which displays the message) and the transport's `etag.ts` (which sends the `If-Match` header).

## Key elements
- **`useStaleRecord(blocking, reload)`**: Factory for one form's 412 handling.
  - `blocking`: the form's own `useBlockingError()`, narrowed to `warn` and `clear`.
  - `reload`: a function that re-reads the record and resolves once the form shows the new copy.
- **`UseStaleRecordReturn`**: The returned shape:
  - `isStale`: a `Ref<boolean>`, true when the last save was refused because the record moved. It drives the "reload latest" button.
  - `handle(error)`: meant to be called first in a save's `.catch`. If `isPreconditionFailed(error)` is true, it sets `isStale`, shows the `generic.error-stale-record` translation via `blocking.warn`, and returns `true`. Otherwise it returns `false` so the caller handles the error itself.
  - `reloadLatest()`: clears `isStale` and the blocking message, then returns the result of `reload()`. Re-reading also refreshes the `ETag` used by the next save.
  - `clear()`: resets `isStale` only. It is meant for just before the next attempt.

## Relationships
- `src/infrastructure/utils/logger.ts` is listed as a graph neighbor, but this file does not import or use it.
- Other dependencies, such as `isPreconditionFailed`, `translate`, and the `UseBlockingErrorReturn` type, are imported from modules outside the graph neighbors listed here.

## Notes
- `clear()` resets only `isStale`. It does not clear the blocking warning; `reloadLatest()` clears both.
- `handle` only recognizes 412 responses, as detected by `isPreconditionFailed`. The expected input is the envelope from `onResponseReject`.
