---
source: tests/support/unit/setup.ts
generated_at: 2026-12-19T04:37:07.535885+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/setup.ts

## Purpose
Vitest setup file for unit specs. It polyfills browser APIs that jsdom lacks (needed by Vuetify), resets shared state between tests, starts the MSW server, and fails any test that emits an undeclared `[Vue warn]`. It has no exports. It works through side effects and global hooks.

## Key elements
- **jsdom polyfills**
  - `ResizeObserver` is a no-op stub, used only if none exists.
  - `matchMedia` is a stub that answers `(min-width: Npx)` queries from `window.innerWidth`. Every other query returns `matches: false`.
  - `HTMLElement.prototype.setPointerCapture` and `releasePointerCapture` are no-ops, guarded for `@vitest-environment node` specs.
  - `visualViewport` falls back to a new `EventTarget`.
- **VTU config**: `config.global.stubs.transition = false`, so transitions render for real. Vuetify 4.3 wraps `v-alert` in a `<transition>`, and VTU's default stub would swallow the fallthrough attrs.
- **`beforeEach`**
  - `queryClient.clear()` empties the app's single shared TanStack `QueryClient`.
  - `warnings.start()` begins watching for Vue warnings.
- **`afterEach`**
  - `restoreWiredCredential()` restores the session credential wired for the file. It does not reset to none.
  - `warnings.finish()` fails the test on a warning it did not declare.
  - `server.resetHandlers()` drops handlers added with `server.use(...)`.
  - `enableAutoUnmount(afterEach)` unmounts every wrapper after each test.
- **`beforeAll` / `afterAll`**: `server.listen({ onUnhandledFrame: 'error' })` and `server.close()`.
- **`fc.configureGlobal`**: sets fast-check `numRuns` to `PROPERTY_RUNS`. It also sets `seed` from `RANDOM_DATA_SEED` when that env var is set.

## Relationships
- `tests/support/unit/msw-server.ts`: supplies `server`, which this file starts, resets and closes. Unhandled requests are errors, so unit specs never open a real socket.
- `tests/support/unit/expect-warning.ts`: supplies `warnings`. `start()` and `finish()` bracket each test, and specs declare expected warnings through `expectWarning`.
- `tests/support/unit/fake-session.ts`: supplies `restoreWiredCredential`, called after each test so `signInForTest()` and `signOutForTest()` don't leak into the next test.
- `tests/support/unit/knobs.ts`: supplies `PROPERTY_RUNS`, the fast-check run count.
- `tests/support/stub.ts`: supplies `asStub`, used to type the `matchMedia` stub as `MediaQueryList`.

## Notes
- This file must not import anything from `@/modules` or `@/kernel`. Setup files are evaluated before the spec, so anything imported here is bound before the spec's hoisted `vi.mock(...)` can register. Importing the app's module graph would silently turn `vi.mock('@/infrastructure/http')` into a no-op for the generated API client. The shared `queryClient` from `@/infrastructure/query-client.ts` is safe to import because it only pulls in `@tanstack/vue-query`.
- Hook order matters. `afterEach` hooks run last-registered-first, so `enableAutoUnmount` (registered last) runs before the warning check and the MSW reset. A spec's own cleanup that warns on unmount is therefore still inside the warning window.
- Auto-unmount only shows its effect under `--sequence.shuffle`, because a leftover mounted component would re-call the mocks of a later test. Specs must not call `enableAutoUnmount` again, since VTU throws on a second call.
- A spec that pins its own fast-check `seed` keeps it over `RANDOM_DATA_SEED`.
