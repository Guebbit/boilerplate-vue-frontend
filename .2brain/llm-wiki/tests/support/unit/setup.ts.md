---
source: tests/support/unit/setup.ts
generated_at: 2026-12-19T06:32:22.625570+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/setup.ts

## Purpose
Vitest setup file for unit specs. It polyfills browser APIs that jsdom lacks (needed by Vuetify), resets shared state between tests, wires up the MSW server, configures fast-check, and fails any test that emits an undeclared `[Vue warn]`. It has no exports. It runs purely through its side effects and the hooks it registers.

## Key elements
- **jsdom polyfills** (each applied only if missing):
  - `ResizeObserver` is replaced by a no-op `ResizeObserverStub`.
  - `matchMedia` answers `(min-width: Npx)` queries by comparing N to `window.innerWidth`, and returns `false` for every other query.
  - `HTMLElement.prototype.setPointerCapture` and `releasePointerCapture` become no-ops. They are guarded for specs running under the `node` environment.
  - `visualViewport` is defined as an `EventTarget`.
- **VTU config**: `config.global.stubs.transition = false`, so transitions render for real. This keeps `v-alert` attrs (`role`, `class`, `data-test`) on the alert itself.
- **`beforeEach`**: calls `queryClient.clear()` on the shared TanStack query client, and calls `warnings.start()`.
- **`afterEach`**: calls `restoreWiredCredential()`, `warnings.finish()` and `server.resetHandlers()`. It also registers `enableAutoUnmount(afterEach)`.
- **`beforeAll` / `afterAll`**: `server.listen({ onUnhandledFrame: 'error' })` and `server.close()`.
- **`fc.configureGlobal`**: sets `numRuns` to `PROPERTY_RUNS`. It also sets `seed` from the `RANDOM_DATA_SEED` env var when that is set.

## Relationships
- `tests/support/unit/msw-server.ts`: provides `server`, which this file starts, resets and closes.
- `tests/support/unit/expect-warning.ts`: provides `warnings`, whose `start()` and `finish()` bracket each test to detect undeclared Vue warnings.
- `tests/support/unit/fake-session.ts`: provides `restoreWiredCredential`, which returns the session credential to the one wired for the file after each test.
- `tests/support/unit/knobs.ts`: provides `PROPERTY_RUNS`, the fast-check run count.
- `tests/support/stub.ts`: provides `asStub`, used to type the `matchMedia` stub as `MediaQueryList`.

## Notes
- **No `@/modules` or `@/kernel` imports.** Setup files are evaluated before the spec, so anything imported here is bound before a spec's hoisted `vi.mock(...)` registers. Importing the app's module graph would silently turn `vi.mock('@/infrastructure/http')` into a no-op for the generated API client. `@/infrastructure/query-client.ts` (the source of the shared `queryClient`) is the exception because it only pulls in `@tanstack/vue-query`.
- **Hook order matters.** `afterEach` hooks run last-registered-first (Vitest's `stack` order). `enableAutoUnmount` is registered last so it runs first, ahead of `warnings.finish()` and the MSW reset. A spec's own cleanup, such as an unmount that warns, therefore still falls inside the warning window.
- `restoreWiredCredential` resets to the credential wired for the file, not to "none". A reset to none would leave later tests in the same file without `account`'s credential.
- Unhandled network requests fail loudly through `onUnhandledFrame: 'error'`, so no unit spec opens a real socket. A server listening on localhost:3000 cannot affect a result.
- Specs must not call `enableAutoUnmount` again, because VTU throws on a second call.
- A spec that pins its own fast-check `seed` keeps it.
