---
source: tests/support/unit/setup.ts
source_sha256: e2925afc22a9bfc90b7876a8e3a462d926852d0952187ed74dc996b47630cc67
context_sha256: 84a0e50967f709976dc6d80688d30081f81184d368bb2173d07a15bd2037cf3f
generated_at: 2026-12-24T23:48:54.187042+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/setup.ts

## Purpose
Vitest setup file for unit specs. It polyfills browser APIs that jsdom lacks (needed by Vuetify), resets shared state between tests, starts the MSW server, and fails any test that emits an undeclared `[Vue warn]`. It deliberately imports nothing from `@/modules` or `@/kernel`. A setup file is evaluated before the spec, so importing the app's module graph would make a spec's hoisted `vi.mock('@/infrastructure/http')` a silent no-op for the generated API client.

## Key elements
- **Polyfills (run at import time):**
  - `ResizeObserverStub`, assigned to `globalThis.ResizeObserver` if it is missing.
  - A `matchMedia` stub. It answers `(min-width: Npx)` queries from `window.innerWidth` (1024 in jsdom) and returns `false` for everything else.
  - No-op `setPointerCapture` and `releasePointerCapture` on `HTMLElement.prototype`, guarded for `@vitest-environment node` specs.
  - A `visualViewport` fallback that is an `EventTarget`.
- **`config.global.stubs.transition = false`:** transitions render for real. VTU's default bare `transition` stub would swallow the fallthrough attrs (`role`, `class`, `data-test`) meant for `v-alert`.
- **`beforeEach` → `queryClient.clear()`:** empties the shared TanStack `QueryClient` singleton (imported from `@/infrastructure/query-client.ts`) so no query cached by one test answers another.
- **`afterEach` → `restoreWiredCredential()`:** returns the session credential to the one wired for the file, not to "none".
- **`fc.configureGlobal`:** sets `numRuns` to `PROPERTY_RUNS`. It also sets `seed` from `RANDOM_DATA_SEED` when that env var is set. A spec's own `seed` still wins.
- **Warning guard:** `warnings.start()` in `beforeEach` and `warnings.finish()` in `afterEach`.
- **MSW lifecycle:**
  - `beforeAll`: `server.listen({ onUnhandledFrame: 'error' })`.
  - `afterEach`: `server.resetHandlers()`.
  - `afterAll`: `server.close()`.
- **`enableAutoUnmount(afterEach)`:** unmounts every wrapper a test mounted. It is registered last.

## Relationships
- `tests/support/unit/msw-server.ts`: provides `server`, which this file starts, resets and closes.
- `tests/support/unit/expect-warning.ts`: provides `warnings`, the tracker behind the `[Vue warn]` check. Specs declare expected warnings with `expectWarning` from that file.
- `tests/support/unit/fake-session.ts`: provides `restoreWiredCredential`, called after each test.
- `tests/support/unit/knobs.ts`: provides `PROPERTY_RUNS` for fast-check's global config.
- `tests/support/stub.ts`: provides `asStub`, used to type the `matchMedia` stub as `MediaQueryList`.

## Notes
- Hook order matters. `afterEach` hooks run last-registered-first (Vitest `stack` order). `enableAutoUnmount` is registered last, so it runs before the warning check and the MSW reset. A spec's own cleanup that warns is therefore still inside the warning window.
- `@/infrastructure/query-client.ts` is the one app import and is safe because it only pulls in `@tanstack/vue-query`, never the API client or a module.
- `onUnhandledFrame: 'error'` keeps unit specs off real sockets, so whatever is listening on localhost:3000 can't change a result.
- VTU throws if `enableAutoUnmount` is called twice, so specs must not call it.
- Do not add imports from `@/modules` or `@/kernel` here.
