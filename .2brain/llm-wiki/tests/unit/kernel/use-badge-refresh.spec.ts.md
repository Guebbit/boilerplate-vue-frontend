---
source: tests/unit/kernel/use-badge-refresh.spec.ts
generated_at: 2026-12-14T09:13:15.096601+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/use-badge-refresh.spec.ts

## Purpose
Vitest unit spec for the `useBadgeRefresh` composable (`src/kernel/use-badge-refresh.ts`, imported as `@/kernel/use-badge-refresh.ts`). It pins down when a staff badge re-reads its number: which triggers force a read, which ask a normal read, which do nothing, when sign-out clears, and how a failing read is handled.

## Key elements
- `wireModulesIntoCore()`: called at module top level to set up module wiring for the tests.
- `beforeEach`: installs a fresh Pinia (`setActivePinia(createPinia())`).
- `start(id = 'u1')`: helper that builds a `readerId` ref (`undefined` when `id` is `null`), a `vi.fn` `read(forced)` resolving to `undefined`, and a `clear` mock. It mounts `useBadgeRefresh({ readerId, read, clear })` through `mountBadge`, flushes promises, and returns the mount host plus `readerId`, `read` and `clear`.
- `ring(id, code)`: helper that adds a persistent bell row to the toolkit `useNotificationsStore` with `meta.source: 'inbox'` and `meta.notification: { id, code }`, as the inbox does.
- Test suite `the badge triggers`, covering:
  - Initial read is forced for a present reader, and none occurs for nobody.
  - A change of reader (`u1` to `u2`) triggers another forced read.
  - Sign-out (`readerId` set to `undefined`) calls `clear` once and does not read.
  - A route change triggers a non-forced read (`false`), and none when there is no reader.
  - Tab visibility: `hidden` does nothing, and `visible` triggers a non-forced read.
  - A staff notice (`shop-tasks.staff.low-stock`) forces a read, while `shop-tasks.fulfillment-delayed` is ignored.
  - After `wrapper.unmount()`, visibility changes no longer trigger reads.
  - With a rejecting `read`, three reads occur across two route changes. Only one message lands in `messages.history`, and `readerId` stays `'u1'`.

## Relationships
- `tests/support/unit/badge-host.ts`: provides `mountBadge` (mounts the composable in a host exposing `router` and `wrapper`) and `setVisibility` (changes tab visibility).
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`.
- `@guebbit/vue-toolkit`: supplies `useNotificationsStore` and `EToastType`.
- `tests/cross-cutting/badge-name.spec.ts` and `tests/cross-cutting/form-idiom.spec.ts` are graph neighbors, but this file shows no direct interaction with them.

## Notes
- Staff notices are recognised by code. In the test, `shop-tasks.fulfillment-delayed` is treated as a buyer message and does not force a read, while `shop-tasks.staff.low-stock` does.
- `ring` is followed by `nextTick()` and `flushPromises()`, so the store watcher can fire before assertions.
- The initial mount counts as the first (forced) read, so expected call lists start with `[true]`.
- Failure handling is asserted only via the number of reads, a single history entry (the person is told once), and an unchanged `readerId`. The spec does not check any displayed number.
