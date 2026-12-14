---
source: src/kernel/use-badge-refresh.ts
source_sha256: ea1612af7357a8a250d75c4ede6960d01a5f26ef4efbde224ff91fddf4a76203
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:17:43.580334+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/use-badge-refresh.ts

## Purpose
A Vue composable that decides when a staff nav badge should re-read its count. It is written once and shared by every badge that has its own read. It re-reads on person-driven triggers only (route change, tab visibility, viewer change, staff notices). There is no timer.

## Key elements
- **`BADGE_FRESH_MS`** (`60_000`): how long one answer serves every normal read. Badges pass it as the read's `staleTime`.
- **`BadgeRefreshOptions`**: what a badge supplies:
  - `readerId: Ref<string | undefined>`: the signed-in person's id while they may see the badge, otherwise `undefined`.
  - `read(forced)`: performs one read. `forced` skips the read's freshness window.
  - `clear()`: forgets the count.
- **`useBadgeRefresh(options)`**: wires the triggers to the badge's read. Call it in `setup`. It returns `void`.
  - `readerId` changes: `undefined` calls `clear()`. Any other id triggers a forced read. The watcher runs immediately with `flush: 'post'`, so the read happens after the session's own per-person reset.
  - `route.path` changes: normal read.
  - Staff notice count increases: forced read. A notice counts as staff if its `code` includes `.staff.` (`STAFF_NOTICE_MARKER`).
  - `visibilitychange` to `visible`: normal read.
- **`refresh`** (internal): does nothing when `readerId` is `undefined`. On failure it keeps the last number and calls the ambient error handler once per outage. The `warned` flag resets on the next success.

## Relationships
- Depends on the inbox notices composable (`useInboxNotices`) to watch the bell's notices, and on the ambient error composable (`useAmbientError`) to report read failures.
- Uses `useRoute` from `vue-router` to watch the current path.
- The graph neighbor `src/infrastructure/utils/logger.ts` is not imported in this file, so there is no direct interaction with it.

## Notes
- Watching `readerId` rather than a boolean flag means a different account taking over the tab re-reads even with no sign-out between.
- The `visibilitychange` listener is removed through `onScopeDispose`.
- `refresh` does not return its promise, so rejections are handled inside it and never propagate to callers.
