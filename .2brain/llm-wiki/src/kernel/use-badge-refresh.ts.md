---
source: src/kernel/use-badge-refresh.ts
source_sha256: ea1612af7357a8a250d75c4ede6960d01a5f26ef4efbde224ff91fddf4a76203
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T10:05:45.669484+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/use-badge-refresh.ts

## Purpose
A Vue composable that decides when a staff navigation badge should re-read its count. It is written once and shared by every badge that has its own read. Triggers are user movement (route change, tab visibility, viewer change, staff notices), never a timer. A failed read keeps the last count and notifies the person once per outage.

## Key elements
- **`BADGE_FRESH_MS`** (`60_000`): the freshness window in ms. Badges pass it as the read's `staleTime`, so a route change or tab return within a minute reuses the last answer.
- **`BadgeRefreshOptions`**: what a badge supplies.
  - `readerId`: a `Ref<string | undefined>` holding the signed-in person's id while they may see the badge, otherwise `undefined`.
  - `read(forced)`: performs one read. `forced` skips the freshness window.
  - `clear()`: forgets the count.
- **`useBadgeRefresh({ readerId, read, clear })`**: call it in `setup`. It registers these triggers:
  - `readerId` changes (also run immediately): `undefined` calls `clear()`, otherwise a forced read. The watcher uses `flush: 'post'`.
  - `route.path` changes: a normal read.
  - Staff notice count increases: a forced read.
  - Document `visibilitychange` to `visible`: a normal read.
- The visibility listener is removed with `onScopeDispose`.
- **`STAFF_NOTICE_MARKER`** (`'.staff.'`): a notice counts as a staff notice if its `code` contains this marker, e.g. `notifications.staff.task-opened`. A person's own messages do not.

## Relationships
- Imports `useInboxNotices`, `useAmbientError` and `useRoute` (from `vue-router`), but none of these are among the listed graph neighbors.
- The only listed graph neighbor, `src/infrastructure/utils/logger.ts`, is not imported or used directly by this file.

## Notes
- `refresh` does nothing while `readerId` is `undefined`.
- The `warned` flag is set on the first failure and reset by the next successful read, so repeated failures do not re-notify. Errors are passed to `onAmbientError`, and the last count is kept.
- Watching the id, not a boolean, means a different account taking over the tab triggers a forced read even with no sign-out in between.
- Only an increase in the staff notice count triggers a forced read. A decrease does not.
- `flush: 'post'` on the `readerId` watcher makes the read run after the session's own per-person reset, so it lands on a clean store.
- Reads are fire-and-forget (promise `then`/`catch` handlers), and `useBadgeRefresh` returns nothing.
