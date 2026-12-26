---
source: tests/support/unit/setup.ts
source_sha256: e2925afc22a9bfc90b7876a8e3a462d926852d0952187ed74dc996b47630cc67
context_sha256: 84a0e50967f709976dc6d80688d30081f81184d368bb2173d07a15bd2037cf3f
generated_at: 2026-12-24T23:25:42.601411+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/setup.ts

## Purpose
Vitest setup file for unit specs. It polyfills browser APIs that jsdom lacks (needed by Vuetify), resets shared state between tests, and wires in the MSW server, fast-check defaults, and Vue-warning enforcement. It has no exports. It works through side effects and global hooks.

## Key elements
- **`ResizeObserverStub`**: no-op class assigned to `globalThis.ResizeObserver` if missing (used by `v-app-bar`, `v-number-input`).
- **`config.global.stubs`**: sets VTU's `transition` stub to `false`, so transitions render for real. Without this, VTU's bare stub catches `v-alert`'s fallthrough attrs.
- **`matchMedia` polyfill**: answers `(min-width: Npx)` queries by comparing N to `window.innerWidth` (1024 in jsdom). Every other query returns `matches: false`. Built with `asStub<MediaQueryList>`.
- **Pointer capture stubs**: no-op `setPointerCapture` and `releasePointerCapture` on `HTMLElement.prototype`. Guarded for `@vitest-environment node` specs, which have no `HTMLElement`.
- **`visualViewport`**: defined as an `EventTarget` if absent (used by `v-overlay`).
- **Global hooks**, in registration order:
  - `beforeEach`: `queryClient.clear()` empties the app's shared TanStack query cache.
  - `afterEach`: `restoreWiredCredential()` restores the session credential this file wired.
  - `fc.configureGlobal`: sets `numRuns` to `PROPERTY_RUNS`, plus `seed` from `RANDOM_DATA_SEED` when that env var is set.
  - `beforeEach` / `afterEach`: `warnings.start()` / `warnings.finish()` fail a test on an undeclared `[Vue warn]`.
  - `beforeAll`: `server.listen({ onUnhandledFrame: 'error' })`.
  - `afterEach`: `server.resetHandlers()`.
  - `afterAll`: `server.close()`.
  - `enableAutoUnmount(afterEach)`: unmounts every mounted wrapper after each test.

## Relationships
- `tests/support/unit/msw-server.ts`: supplies the `server` that this file starts, resets, and closes.
- `tests/support/unit/expect-warning.ts`: supplies `warnings`, which tracks `[Vue warn]` output. Specs declare expected warnings with `expectWarning`.
- `tests/support/unit/knobs.ts`: supplies `PROPERTY_RUNS` for fast-check's global `numRuns`.
- `tests/support/unit/fake-session.ts`: supplies `restoreWiredCredential`, called after each test.
- `tests/support/stub.ts`: supplies `asStub`, used to type the `matchMedia` stub.

## Notes
- **Do not import `@/modules` or `@/kernel` here.** A setup file is evaluated before the spec, so anything it imports is bound before a spec's hoisted `vi.mock(...)` registers. Importing the app's module graph would make `vi.mock('@/infrastructure/http')` a silent no-op for the generated API client. The shared `queryClient` is imported from `@/infrastructure/query-client.ts`, which is safe because it only pulls in `@tanstack/vue-query`.
- Credential reset restores the credential wired for the file, not "none". `wireModulesIntoCore` registers it once per file, so resetting to none would break later tests in that file.
- Hook ordering: `afterEach` hooks run last-registered-first, so a spec's own cleanup is still inside the warning window. `enableAutoUnmount` is registered last, so it runs before the warning check and the MSW reset.
- `onUnhandledFrame: 'error'` makes any request without a handler fail. Unit specs never open a real socket, so a service on localhost:3000 cannot affect results.
- Call `enableAutoUnmount` only here, because VTU throws on a second call.
- A spec that pins its own fast-check `seed` keeps it over `RANDOM_DATA_SEED`.
