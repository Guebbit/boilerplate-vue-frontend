---
source: tests/unit/infrastructure/analytics-consent.spec.ts
source_sha256: cc562b58944c2c0a03af8faf7b6fe861408e0c342161a70df5a125a424827d54
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:36:14.767561+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/analytics-consent.spec.ts

## Purpose
Vitest unit spec for the guest analytics consent store (`src/infrastructure/analytics-consent.ts`). It covers the three consent states, the cookie round-trip, how an account-level answer interacts with the guest one, Umami tracker loading, event tracking, and the build-time flag that gates the feature.

## Key elements
- **`cookieJar()`**: helper that parses `document.cookie` into a plain key/value map.
- **Dynamic import**: `useAnalyticsConsentStore` and `isAnalyticsConsentEnabled` are loaded with top-level `await import(...)`.
- **`spiedObservability()`**: imports the observability store and returns a spy on `setFaroConsent`.
- **`trackUmamiEvent()`**: spies on the observability store's `trackUmamiEvent` (stubbed to a no-op) so tests can count sends.
- **`useAnalyticsConsentStore`** (describe):
  - The initial `choice` is `'unknown'`.
  - `grant()` and `deny()` set state and the `analyticsConsent` cookie.
  - A fresh Pinia instance restores the choice from the cookie.
  - An unrecognised cookie value reads as `'unknown'`.
- **`promptOpen, reopen and the Umami tracker`** (describe):
  - `promptOpen` is true while the choice is unknown and false once answered. `reopen()` opens it again.
  - `setAccountChoice` makes `effective` and `effectiveAnswer` follow the account answer over the cookie, and keeps the prompt closed.
  - `syncTracker()` loads the Umami script (`script[data-website-id]`) only after a grant. Otherwise it sets `localStorage['umami.disabled'] = '1'`.
  - With `VITE_UMAMI_REQUIRE_CONSENT=false`, the tracker loads for visitors who were never asked. An explicit denial still keeps it off.
- **`syncTracker while a signed-in account answer is still on its way`** (describe):
  - While the `isAuth` hint cookie is present and no account answer has arrived, a stale guest grant is ignored.
  - In that state `setFaroConsent(false)` is called, and Umami stays off even with `VITE_UMAMI_REQUIRE_CONSENT=false`.
  - Once `setAccountChoice(true)` is pushed, the tracker follows the account.
  - A guest with no `isAuth` cookie applies the cookie answer at once.
- **`trackBrowsing`** (describe): `trackBrowsing(event, data)` forwards to `trackUmamiEvent` only after a grant. It sends nothing before an answer, after a denial or after a withdrawal, and it never replays events from before consent.
- **`isAnalyticsConsentEnabled`** (describe): false when neither Umami (`VITE_UMAMI_WEBSITE_ID`) nor Faro (`VITE_FARO_URL`) is configured. True when either one is.

## Relationships
- The dependency graph lists no neighbors for this file.
- By its imports, it exercises the consent store module and the observability store module (spying on `setFaroConsent` and `trackUmamiEvent`). Neither is a graph neighbor.
- Uses `setCookie`/`deleteCookie` from `@guebbit/js-toolkit`, the same toolkit the store uses for its cookie.
- Uses Pinia (`createPinia`/`setActivePinia`) for store isolation.

## Notes
- jsdom keeps cookies across the whole file, so `beforeEach` clears `analyticsConsent` through `deleteCookie`. It does not assign to `document.cookie` directly.
- The `isAuth` cookie is cleaned up in an `afterEach`.
- Env flags are set with `vi.stubEnv`. The file never calls `vi.unstubAllEnvs`, so cleanup depends on the Vitest config (for example `unstubEnvs`).
- The header comment mentions mocks being "in place", but the file contains no `vi.mock` calls. It only uses spies and env stubs.
