---
source: src/infrastructure/utils/use-stale-record.ts
source_sha256: 36abc9dafeb4aeac2b2b42191caced83ea33af7d36d637d0058aa67d0afb52b5
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:16:10.210362+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-stale-record.ts

## Purpose
A Vue composable that handles what an edit form should do when its save is rejected with HTTP 412 (Precondition Failed), meaning the record changed on the server after the form loaded it. It shows a warning (not a failure), offers "reload latest", and never resends the stale edit automatically. It pairs with `useBlockingError` (which shows the message) and the transport's `etag.ts` (which sent the `If-Match` header).

## Key elements
- **`useStaleRecord(blocking, reload)`**: Creates one form's 412 handling.
  - `blocking` is the form's own `useBlockingError()`, narrowed to `warn` and `clear`.
  - `reload` re-reads the record and resolves once the form shows the new copy.
- **`UseStaleRecordReturn`**: The return type, with these members:
  - `isStale`: a `Ref<boolean>` that is true when the last save was refused because the record moved. It drives the "reload latest" button.
  - `handle(error)`: meant to be called first in a save's `.catch`. If `isPreconditionFailed(error)` is true, it sets `isStale`, shows the `generic.error-stale-record` translation through `blocking.warn`, and returns `true` so the caller stops. Otherwise it returns `false` and the caller handles the error itself.
  - `reloadLatest()`: clears `isStale`, calls `blocking.clear()`, then returns the result of `reload()`. Re-reading also refreshes the `ETag` the next save will send.
  - `clear()`: resets `isStale` only, typically right before the next attempt.

## Relationships
- The only graph neighbor is `src/infrastructure/utils/logger.ts`, but this file does not import or call it, so there is no direct interaction.

## Notes
- `clear()` resets only `isStale`. It does not clear the blocking message, whereas `reloadLatest()` clears both.
- `handle` takes `unknown`. Per its docs it is normally the envelope from `onResponseReject`.
- Further background: `docs/understand/request-flow-strategies.md#conditional-writes`.
