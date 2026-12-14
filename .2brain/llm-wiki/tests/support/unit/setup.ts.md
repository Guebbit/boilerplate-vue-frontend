---
source: tests/support/unit/setup.ts
generated_at: 2026-12-14T08:53:51.399686+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/setup.ts

## Purpose
Vitest setup file for unit specs. It polyfills browser APIs that jsdom lacks (needed by Vuetify), resets shared state between tests (TanStack query cache, session credential, MSW handlers), configures fast-check globals, fails tests on undeclared `[Vue warn]` messages, and auto-unmounts mounted wrappers.

## Key elements
- **jsdom polyfills** (only installed if missing):
  - `ResizeObserver` is a no-op `ResizeObserverStub` class.
  - `matchMedia` answers `(min-width: Npx)` queries from `window.innerWidth` and returns `false` for everything else. It is built with `asStub<MediaQueryList>`.
  - `HTMLElement.prototype.setPointerCapture` and `releasePointerCapture` are no-ops, guarded for `@vitest-environment node`.
  - `visualViewport` is defined as an `EventTarget`.
- **`config.global.stubs.transition = false`**: transitions render for real, because VTU's default stub swallows the fallthrough attrs of `v-alert` (Vuetify 4.3).
- **`beforeEach` → `queryClient.clear()`**: empties the shared singleton query cache.
- **`afterEach` → `restoreWiredCredential()`**: restores the session credential that the file wired, not "none".
- **`fc.configureGlobal`**: sets `numRuns: PROPERTY_RUNS` and `seed` from `RANDOM_DATA_SEED` when that is set. A spec's own `seed` still wins.
- **`warnings.start()` / `warnings.finish()`** in `beforeEach` / `afterEach`: fails tests that cause a `[Vue warn]` not declared with `expectWarning`.
- **MSW lifecycle**: `server.listen({ onUnhandledFrame: 'error' })` in `beforeAll`, `server.resetHandlers()` in `afterEach`, `server.close()` in `afterAll`.
- **`enableAutoUnmount(afterEach)`**: unmounts every wrapper after each test.

## Relationships
- `tests/support/unit/msw-server.ts`: provides `server`, the shared MSW server this file starts, resets and closes.
- `tests/support/unit/expect-warning.ts`: provides `warnings`, the Vue-warning tracker driven by the hooks here.
- `tests/support/unit/knobs.ts`: provides `PROPERTY_RUNS`, the fast-check run count.
- `tests/support/unit/fake-session.ts`: provides `restoreWiredCredential`, called after each test.
- `tests/support/stub.ts`: provides `asStub`, used for the `matchMedia` stub.

## Notes
- **Do not import from `@/modules` or `@/kernel`.** Setup runs before the spec module, so anything it imports is bound before a spec's hoisted `vi.mock(...)` registers. Pulling the app graph in here would make `vi.mock('@/infrastructure/http')` a silent no-op for the generated API client. The shared `queryClient` from `@/infrastructure/query-client.ts` is the one allowed app import, because it only pulls in `@tanstack/vue-query`.
- **Hook order matters.** `afterEach` hooks run last-registered-first (Vitest `stack` order). `enableAutoUnmount` is registered last so it runs first, before the warning check and the MSW reset. A spec's own cleanup that warns on unmount is therefore still inside the warning window.
- **Credential reset.** The reset restores the wired credential rather than "none". `wireModulesIntoCore` registers the credential once per file, so resetting to none would break later tests in the file.
- **Unmounting.** Specs must not call `enableAutoUnmount` again, because VTU throws on a second call. Manually unmounting a wrapper is harmless.
- **No real sockets.** Any request without an MSW handler is refused and its method and URL are printed, so unit specs never reach a real server such as localhost:3000.
