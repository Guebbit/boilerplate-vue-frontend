---
source: tests/unit/kernel/use-badge-refresh.spec.ts
generated_at: 2026-12-14T12:28:45.286426+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/use-badge-refresh.spec.ts

## Purpose
Unit tests for the `useBadgeRefresh` composable in `src/kernel/use-badge-refresh.ts` (imported as `@/kernel/use-badge-refresh.ts`). They pin down when a staff badge re-reads its number: which triggers force a read, which ask a normal read, which ask nothing, when it clears, and how read failures are handled.

## Key elements
- `wireModulesIntoCore()`: called at module load, before any test runs.
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())`.
- `start(id = 'u1')`: test helper. It builds a `readerId` ref (`undefined` when `id` is `null`), a `read` mock that resolves, and a `clear` mock. It mounts `useBadgeRefresh({ readerId, read, clear })` through `mountBadge`, flushes promises, and returns the host plus `readerId`, `read` and `clear`.
- `ring(id, code)`: test helper. It adds a persistent bell row to the toolkit `useNotificationsStore`, with `meta.source = 'inbox'` and `meta.notification = { id, code }`, as the inbox does.
- `describe('the badge triggers')` covers these cases:
  - **Initial read:** one forced read (`read(true)`) when a reader is present, and none when there is no reader.
  - **Reader change:** switching `readerId` to another user forces another read.
  - **Sign-out:** setting `readerId` to `undefined` calls `clear` once and does not read.
  - **Route change:** a route push asks a normal read (`read(false)`), but only when someone is reading.
  - **Visibility:** a tab becoming visible asks a normal read, and hiding it asks nothing.
  - **Notices:** the code `shop-tasks.staff.low-stock` forces a read. The code `shop-tasks.fulfillment-delayed` (a buyer message) is ignored.
  - **Unmount:** after `wrapper.unmount()`, a visibility change no longer triggers a read.
  - **Failing reads:** with `read` rejecting, the test expects 3 calls in total, exactly one entry in the notifications `history`, and `readerId` unchanged.

## Relationships
- `tests/support/unit/badge-host.ts` provides `mountBadge`, which mounts the composable in a host with a router and returns `wrapper` and `router`. It also provides `setVisibility`, which changes tab visibility.
- `tests/support/unit/wire-modules.ts` provides `wireModulesIntoCore`, which sets up module wiring before the composable is exercised.
- `tests/cross-cutting/badge-name.spec.ts` and `tests/cross-cutting/form-idiom.spec.ts` are graph neighbors. This file does not import them or call into them directly.
- It uses `useNotificationsStore` and `EToastType` from `@guebbit/vue-toolkit` to simulate inbox notices and to check the failure toast.

## Notes
- The first read is forced (`true`). Route and visibility reads are normal (`false`). Staff notices and reader changes force again.
- Reads that fail must not clear or change the reader. The user is told only once, however many reads fail.
- After `ring(...)`, the tests call `nextTick()` and then `flushPromises()`, so the store-driven trigger has time to fire before the assertions.
