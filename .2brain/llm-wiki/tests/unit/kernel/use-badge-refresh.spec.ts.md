---
source: tests/unit/kernel/use-badge-refresh.spec.ts
source_sha256: a881e28c04c603f8999aeceb0a839a0a2ea047f414c25367fbeacf90ff5d76b2
context_sha256: af3ff07f125859afe0072879b9a2353d7d613c3309518e0de17285f9f4122cdc
generated_at: 2026-12-24T23:58:33.773421+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/use-badge-refresh.spec.ts

## Purpose
Unit tests for the `useBadgeRefresh` composable (`src/kernel/use-badge-refresh.ts`), which decides when a staff badge re-reads its number. The suite pins down which events force a read, which request a normal read, which do nothing, and how sign-out and read failures are handled.

## Key elements
- `start(id)`: test helper. It builds a `readerId` ref, a mocked `read(forced)` and a mocked `clear`. It mounts a host that calls `useBadgeRefresh({ readerId, read, clear })`, flushes promises, and returns the mount result plus those three. Passing `null` means nobody is reading.
- `ring(id, code)`: test helper. It adds a persistent bell row to the toolkit `useNotificationsStore`, shaped like an inbox row (`meta.source: 'inbox'`, `meta.notification.code`).
- The `the badge triggers` suite covers these cases:
  - **Initial read:** one forced read for a present reader, none for nobody.
  - **Reader change:** a forced read when `readerId` changes to another person.
  - **Sign-out:** `clear` is called and no read happens.
  - **Route change:** a normal (non-forced) read, and none when nobody is reading.
  - **Tab visibility:** becoming visible gives a normal read, and hiding gives none.
  - **Notifications:** a staff notice (`shop-tasks.staff.low-stock`) forces a read. A buyer message (`shop-tasks.fulfillment-delayed`) is ignored.
  - **Unmount:** listeners stop after the host wrapper unmounts.
  - **Failing reads:** the reader stays set and the user is told only once, so `history` has length 1 after repeated failures.

## Relationships
- `tests/support/unit/badge-host.ts` supplies `mountBadge` (mounts a host component with a router) and `setVisibility` (simulates tab visibility changes).
- `tests/support/unit/wire-modules.ts` supplies `wireModulesIntoCore`, which is called once at module load.
- `tests/cross-cutting/badge-name.spec.ts` and `tests/cross-cutting/form-idiom.spec.ts` are graph neighbors. Nothing in this file's content references them directly.

## Notes
- A fresh Pinia is set in `beforeEach`, so notification history doesn't carry over between tests.
- Forced reads are asserted as `[true]` and normal reads as `[false]` in `read.mock.calls`.
- The notification test awaits `nextTick()` and then `flushPromises()` after `ring`. This suggests the composable reacts to the store asynchronously.
