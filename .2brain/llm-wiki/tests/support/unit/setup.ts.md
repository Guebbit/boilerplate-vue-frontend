---
source: tests/support/unit/setup.ts
generated_at: 2026-12-14T12:06:26.859887+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/setup.ts

## Purpose
Vitest setup file for unit specs. It polyfills browser APIs that jsdom lacks (needed by Vuetify), resets shared state between tests, starts the MSW server, and fails any test that emits an undeclared `[Vue warn]`. It deliberately imports nothing from `@/modules` or `@/kernel`, so a spec's hoisted `vi.mock(...)` (e.g. of `@/infrastructure/http`) isn't bypassed by modules already bound at setup time.

## Key elements
- **`ResizeObserverStub`**: no-op class assigned to `globalThis.ResizeObserver` if it is missing (`??=`).
- **`config.global.stubs.transition = false`**: VTU renders transitions for real, so `v-alert` attrs (`role`, `class`, `data-test`) reach the alert instead of a bare stub element.
- **`matchMedia` polyfill**: answers `(min-width: Npx)` queries by comparing N to `window.innerWidth` (1024 in jsdom). Every other query returns `matches: false`. Built with `asStub<MediaQueryList>`.
- **Pointer capture stubs**: `setPointerCapture` and `releasePointerCapture` on `HTMLElement.prototype`, guarded for `@vitest-environment node` specs.
- **`visualViewport`**: defined on `globalThis` as an `EventTarget` if absent.
- **`beforeEach` → `queryClient.clear()`**: empties the app's shared TanStack query/mutation cache.
- **`afterEach` → `restoreWiredCredential()`**: restores the session credential wired for the file, not "none".
- **`fc.configureGlobal`**: sets `numRuns: PROPERTY_RUNS`, plus `seed` from `RANDOM_DATA_SEED` when set. A spec's own `seed` still wins.
- **`warnings.start()` / `warnings.finish()`**: a `beforeEach`/`afterEach` pair that fails tests with undeclared Vue warnings.
- **MSW lifecycle**: `server.listen({ onUnhandledFrame: 'error' })` in `beforeAll`, `server.resetHandlers()` in `afterEach`, `server.close()` in `afterAll`.
- **`enableAutoUnmount(afterEach)`**: unmounts every mounted wrapper after each test.

## Relationships
- `tests/support/unit/msw-server.ts`: supplies `server`, which this file starts, resets and closes.
- `tests/support/unit/expect-warning.ts`: supplies `warnings`, which watches for Vue warnings. Specs declare expected ones with `expectWarning`.
- `tests/support/unit/fake-session.ts`: supplies `restoreWiredCredential`, called after each test.
- `tests/support/unit/knobs.ts`: supplies `PROPERTY_RUNS` for fast-check's global run count.
- `tests/support/stub.ts`: supplies `asStub`, used for the `matchMedia` return value.

## Notes
- Hook order matters. `afterEach` hooks run last-registered-first, so a spec's own cleanup, such as an unmount that warns, still falls inside the warning window. `enableAutoUnmount` is registered last so it runs before the warning check and the MSW reset (with Vitest's `stack` hook order).
- Auto-unmount is registered once here, because VTU throws if it is called a second time. Unmounting a wrapper a test already unmounted is harmless.
- Unmatched network requests fail loudly (`onUnhandledFrame: 'error'`), so a unit spec can never reach a real localhost:3000 backend.
- Without the auto-unmount, leftover mounted components would re-call later tests' mocks, which only shows under `--sequence.shuffle`.
- The only app import is `@/infrastructure/query-client.ts` (the shared `queryClient`). It is safe here because it pulls in just `@tanstack/vue-query`.
