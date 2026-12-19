---
source: tests/unit/kernel/use-badge-refresh.spec.ts
generated_at: 2026-12-19T06:42:48.457443+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/use-badge-refresh.spec.ts

## Purpose
Vitest unit spec for the `useBadgeRefresh` composable (`src/kernel/use-badge-refresh.ts`, imported as `@/kernel/use-badge-refresh.ts`). It pins down when a staff badge re-reads its number: which triggers force a read, which ask a normal one, which do nothing, when state is cleared, and how read failures are surfaced.

## Key elements
- `wireModulesIntoCore()`: called once at module load to set up the module wiring the composable needs.
- `beforeEach`: installs a fresh Pinia (`setActivePinia(createPinia())`) for each test.
- `start(id = 'u1')`: helper that mounts a host via `mountBadge`, calling `useBadgeRefresh({ readerId, read, clear })` with a ref reader id, a `vi.fn` `read(forced)` that resolves, and a `vi.fn` `clear`. It flushes promises and returns the host plus `readerId`, `read` and `clear`. Passing `null` means nobody is reading.
- `ring(id, code)`: adds a persistent bell row to the toolkit `useNotificationsStore`. It has `meta.source: 'inbox'` and a `notification` carrying `id` and `code`, which mimics the inbox.
- Test group `the badge triggers` covers these behaviors:
  - **Initial read:** one forced read (`true`) for a present reader, none for nobody.
  - **Reader change:** changing `readerId` to another user forces another read.
  - **Sign-out:** setting `readerId` to `undefined` calls `clear` once and does not read.
  - **Route change:** `router.push` triggers a normal read (`false`), but only if someone is present.
  - **Tab visibility:** becoming `visible` triggers a normal read, and `hidden` triggers nothing.
  - **Notifications:** a staff notice (`shop-tasks.staff.low-stock`) forces a read. A buyer message (`shop-tasks.fulfillment-delayed`) is ignored.
  - **Teardown:** after `wrapper.unmount()`, visibility changes no longer trigger reads.
  - **Failing reads:** with a rejecting `read`, three reads happen over two route changes, and only one message ends up in `messages.history`. The `readerId` stays `'u1'`.

## Relationships
- `tests/support/unit/badge-host.ts`: supplies `mountBadge`, which mounts the composable in a host with a router, and `setVisibility`, which simulates tab visibility changes.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore`.
- `tests/cross-cutting/badge-name.spec.ts` and `tests/cross-cutting/form-idiom.spec.ts` are graph neighbors. Nothing in this file references them directly.
- Depends on `@guebbit/vue-toolkit` (`useNotificationsStore`, `EToastType`) for the notification trigger and the error message check.

## Notes
- Notification classification is by `code`. Only the staff code in these tests forces a read, and the buyer code does not trigger one.
- The failure test checks that the user is told once across repeated failures, and that the existing value is not cleared. The reader id staying set is the only assertion on that.
- `start` is called more than once in some tests, creating separate hosts in the same Pinia.
