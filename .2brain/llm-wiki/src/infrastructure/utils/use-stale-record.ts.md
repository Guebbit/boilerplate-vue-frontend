---
source: src/infrastructure/utils/use-stale-record.ts
source_sha256: 4a626606f108b1a2205f49d8fc2201569d7968aceb8ecbe2b8e26e77763137c1
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-29T05:09:55.641516+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-stale-record.ts

## Purpose
A Vue composable that handles what an edit form does when the record changed underneath it: a save rejected with HTTP 412, or a re-read that moved a field under unsaved edits (a `holdWhileSubmitting` conflict). It shows an in-place warning (not a failure), offers "reload latest", and never resends the stale edit on its own. It pairs with `useBlockingError` (which displays the message) and the transport's `etag.ts` (which sent the `If-Match` header).

## Key elements
- **`useStaleRecord(blocking, reload, conflict?)`**: the composable, with these parameters:
  - `blocking`: the form's `useBlockingError()`, narrowed to `warn` and `clear`.
  - `reload`: re-reads the record and discards the local edit.
  - `conflict`: optional read-only `Ref<boolean>` saying whether a field is in conflict.
- **`UseStaleRecordReturn`**: the return shape.
  - `isStale`: ref that drives the "reload latest" button.
  - `handle(error)`: called first in a save's `.catch`. If the error is a 412, it shows the warning and returns `true`. Otherwise it returns `false` and the caller handles the error.
  - `reloadLatest()`: clears the warning and flag, then calls `reload()`. The re-read also refreshes the `ETag` for the next save.
  - `clear()`: resets `isStale` only. It does not clear the blocking message.

## Relationships
- Imports `isPreconditionFailed` from `@/infrastructure/utils/errors.ts` to detect a 412.
- Imports `translate` from `@/i18n` for the warning text.
- Takes `warn` and `clear` from `UseBlockingErrorReturn` (`use-blocking-error.ts`).
- `logger.ts` is a graph neighbor, but this file does not use it.

## Notes
- If `conflict` is passed, a watcher raises the warning when it turns true. When it turns false, the watcher clears `isStale` and the blocking message.
- Message keys: `generic.error-stale-record` is the default. `generic.error-save-again` is used when `conflict` was supplied and is currently `false`. That case means a 412 with no field in conflict, so the form only asks the user to try again. It still sets `isStale`.
- If a `reloadLatest` re-read finishes (success or failure) while `conflict` is still true, the warning is raised again. The re-raise is deliberate, so a failed re-read leaves the user told why Save is locked.
