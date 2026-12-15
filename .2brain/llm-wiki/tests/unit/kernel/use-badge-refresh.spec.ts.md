---
source: tests/unit/kernel/use-badge-refresh.spec.ts
source_sha256: a881e28c04c603f8999aeceb0a839a0a2ea047f414c25367fbeacf90ff5d76b2
context_sha256: af3ff07f125859afe0072879b9a2353d7d613c3309518e0de17285f9f4122cdc
generated_at: 2026-12-15T05:37:55.116286+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/use-badge-refresh.spec.ts

## Purpose
Unit tests for the `useBadgeRefresh` composable (`src/kernel/use-badge-refresh.ts`). They pin down when a staff badge re-reads its number. A viewer change and a staff notice force a read. A route change and a tab becoming visible ask for a normal read. A hidden tab and a buyer message trigger nothing. Sign-out clears the badge. A failing read keeps the number and notifies the user once.

## Key elements
- `start(id)`: test helper. It builds a `readerId` ref, a mocked `read(forced)` and a mocked `clear`. It mounts `useBadgeRefresh({ readerId, read, clear })` through `mountBadge`, flushes promises, and returns the host plus those three handles. Passing `null` starts with no reader.
- `ring(id, code)`: test helper. It adds a persistent bell row to the toolkit `useNotificationsStore` with `meta.source: 'inbox'` and `meta.notification: { id, code }`, the same shape the inbox produces.
- Test cases in `describe('the badge triggers')`:
  - Initial read is forced for a present reader. Nothing is read for no reader.
  - A new `readerId` forces another read.
  - Setting `readerId` to `undefined` calls `clear` once and does not read.
  - A route change reads with `forced=false`, and only when someone is present.
  - Visibility changes: `hidden` does nothing, `visible` reads with `forced=false`.
  - A notice with code `shop-tasks.staff.low-stock` forces a read. A notice with code `shop-tasks.fulfillment-delayed` is ignored.
  - After `wrapper.unmount()`, visibility changes no longer trigger reads.
  - With `read` rejecting, three reads happen in total, `messages.history` has exactly one entry, and `readerId` is unchanged.

## Relationships
- `tests/support/unit/badge-host.ts` supplies `mountBadge`, which mounts the composable in a host with a router, and `setVisibility`, which simulates tab visibility.
- `tests/support/unit/wire-modules.ts` supplies `wireModulesIntoCore()`, called once at module load before the tests run.
- The graph lists `tests/cross-cutting/badge-name.spec.ts` and `tests/cross-cutting/form-idiom.spec.ts` as neighbors, but this file shows no direct interaction with them.

## Notes
- A fresh Pinia is set up in `beforeEach`, so notification history does not leak between tests.
- The staff-notice test awaits both `nextTick()` and `flushPromises()` after `ring`, because the trigger reacts to the store change.
- The tests treat `read`'s argument as the "forced" flag. The initial read, a reader change and a staff notice pass `true`. A route change and a visibility return pass `false`.
- Calling `start` twice in one test (for example `present` and `absent`) mounts two independent hosts.
