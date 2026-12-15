---
source: tests/support/unit/setup.ts
generated_at: 2026-12-15T05:27:33.733658+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/setup.ts

## Purpose
Vitest setup file for unit specs. It polyfills browser APIs that jsdom lacks (needed by Vuetify), resets shared state between tests, starts the MSW server, configures fast-check, and fails any test that emits an undeclared `[Vue warn]`.

## Key elements
- **`ResizeObserverStub`**: no-op class assigned to `globalThis.ResizeObserver` only if it is missing. Used by `v-app-bar`, `v-number-input` and similar components.
- **`config.global.stubs`**: sets VTU's `transition` stub to `false`, so transitions render for real. Vuetify 4.3 wraps `v-alert` in a `<transition>`, and the default bare stub would catch the alert's fallthrough attrs.
- **`matchMedia` polyfill** (added only if missing): a `min-width: Npx` query matches when N is at most `window.innerWidth` (1024 in jsdom). Every other query returns `false`.
- **Pointer capture stubs**: `setPointerCapture` and `releasePointerCapture` on `HTMLElement.prototype`. They are guarded for specs running under the `node` environment.
- **`visualViewport`**: defined as an `EventTarget` if absent, for `v-overlay` positioning.
- **`beforeEach` → `queryClient.clear()`**: empties the single shared TanStack query client, so each test starts with no cached queries or mutations.
- **`afterEach` → `restoreWiredCredential()`**: restores the session credential the file wired, not "none".
- **`fc.configureGlobal`**: sets `numRuns` to `PROPERTY_RUNS`. It also sets `seed` from `RANDOM_DATA_SEED` when that variable is set.
- **Warning guard**: `warnings.start()` runs in `beforeEach` and `warnings.finish()` in `afterEach`.
- **MSW lifecycle**: `server.listen({ onUnhandledFrame: 'error' })` in `beforeAll`, `server.resetHandlers()` in `afterEach`, and `server.close()` in `afterAll`.
- **`enableAutoUnmount(afterEach)`**: unmounts every mounted wrapper after each test.

## Relationships
- `tests/support/unit/msw-server.ts`: provides the `server` whose lifecycle this file manages.
- `tests/support/unit/expect-warning.ts`: provides `warnings`. Its `start` and `finish` bracket each test, and specs declare expected warnings through `expectWarning`.
- `tests/support/unit/fake-session.ts`: provides `restoreWiredCredential`, called after each test.
- `tests/support/unit/knobs.ts`: provides `PROPERTY_RUNS` for the fast-check default.
- `tests/support/stub.ts`: provides `asStub`, used to type the `matchMedia` stub.

## Notes
- This file must not import anything from `@/modules` or `@/kernel`. Setup files run before the spec module, so anything they import is bound before a spec's hoisted `vi.mock(...)` registers. Importing the app's module graph would make `vi.mock('@/infrastructure/http')` silently do nothing for the generated API client. The shared `queryClient` import from `@/infrastructure/query-client.ts` is safe because that file only pulls in `@tanstack/vue-query`.
- Hook order matters. `afterEach` hooks run last-registered-first (Vitest's `stack` order), so `enableAutoUnmount` is registered last and runs first. Unmounts that warn are therefore still inside the warning window, and they run before the MSW reset.
- The credential reset goes back to the wired credential rather than none, because `wireModulesIntoCore` registers it once per file.
- A spec that pins its own fast-check `seed` keeps it over `RANDOM_DATA_SEED`.
- Because of `onUnhandledFrame: 'error'`, any request without an MSW handler is refused. Unit specs never open a real socket, and a service on `localhost:3000` cannot change a result.
- VTU throws if `enableAutoUnmount` is called twice, so specs must not call it again.
