---
source: src/infrastructure/utils/use-stale-record.ts
source_sha256: 4a626606f108b1a2205f49d8fc2201569d7968aceb8ecbe2b8e26e77763137c1
context_sha256: 926aeebf48396d6b9165daeeb757f23f2aa18b1a824ff1b44538e28cf5206188
generated_at: 2026-12-29T05:54:46.047410+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-stale-record.ts

## Purpose
A Vue composable that handles what an edit form should do when the record changed underneath it. This happens when a save is answered with HTTP 412 (precondition failed), or when a re-read moves a field under unsaved edits (`holdWhileSubmitting`'s conflict). It shows an in-place warning (not an error), offers "reload latest", and never resends the stale edit on its own. A 412 with no field in conflict only asks the user to try again. It pairs with `useBlockingError` (which displays the message) and the transport's `etag.ts` (which sends the `If-Match` header).

## Key elements
- `useStaleRecord(blocking, reload, conflict?)` is the composable.
  - `blocking` is the form's own `useBlockingError()`, narrowed to `warn` and `clear`.
  - `reload` re-reads the record.
  - `conflict` is an optional readonly ref saying whether a field is in conflict.
- `UseStaleRecordReturn` is the return shape:
  - `isStale` is a ref that is true when the record is known to have moved. It drives the "reload latest" button.
  - `handle(error)` is meant to be called first in a save's `.catch`. If `isPreconditionFailed(error)`, it raises the warning and returns `true`. Otherwise it returns `false` and the caller handles the error.
  - `reloadLatest()` clears the warning and stale flag, then calls `reload()`.
  - `clear()` resets only `isStale`, typically before the next attempt.
- An internal `raise(key)` sets `isStale` and calls `blocking.warn(translate(key))`. The default key is `generic.error-stale-record`.

## Relationships
- `src/infrastructure/utils/errors.ts` provides `isPreconditionFailed`, which `handle` uses to detect a 412.
- `src/infrastructure/utils/use-blocking-error.ts` provides the `UseBlockingErrorReturn` type, from which `warn` and `clear` are picked.
- `@/i18n` provides `translate`, which resolves the warning text.
- `logger.ts` is a graph neighbor, but this file doesn't import or call it.
- `tests/cross-cutting/module-map.spec.ts` is a graph neighbor, but this file has no visible interaction with it.

## Notes
- If `conflict` is given, a watcher raises the warning when it becomes true. When it becomes false, the watcher clears `isStale` and calls `blocking.clear()`.
- In `handle`, `conflict` being explicitly `false` selects the `generic.error-save-again` message ("try again") instead of the stale-record message. If `conflict` is `undefined`, the stale-record message is used.
- `reloadLatest` re-raises the warning after `reload()` settles if `conflict` is still true. This covers a failed re-read that leaves the conflict in place and Save locked.
- `reloadLatest` returns the `reload()` promise chained with `.finally`, so a rejection still propagates to the caller.
- `clear()` resets `isStale` but does not call `blocking.clear()`, unlike `reloadLatest`.
