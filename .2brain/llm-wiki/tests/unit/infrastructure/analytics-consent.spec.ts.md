---
source: tests/unit/infrastructure/analytics-consent.spec.ts
generated_at: 2026-12-14T12:16:35.389691+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/analytics-consent.spec.ts

## Purpose
Vitest unit spec for the guest analytics-consent store (`useAnalyticsConsentStore`) and the `isAnalyticsConsentEnabled` flag, both imported from the `@/infrastructure/analytics-consent.ts` alias. It covers the three consent states, the cookie round-trip, prompt visibility, Umami tracker loading, the account-vs-cookie precedence, Faro consent propagation, consent-gated event tracking, and the build-time flag that enables the feature.

## Key elements
- **`cookieJar()`**: helper that parses `document.cookie` into a plain key/value map for assertions.
- **Dynamic import of `useAnalyticsConsentStore` and `isAnalyticsConsentEnabled`**: top-level `await import(...)` of the module under test.
- **`spiedObservability()`**: imports `useObservabilityStore` and spies on `setFaroConsent`.
- **`trackUmamiEvent()`**: spies on `useObservabilityStore().trackUmamiEvent` with a no-op implementation, to count what would reach Umami.
- **`describe('useAnalyticsConsentStore')`**:
  - The initial `choice` is `'unknown'`.
  - `grant()` and `deny()` write the choice to state and to the `analyticsConsent` cookie.
  - A fresh Pinia instance restores the choice from the cookie.
  - An unrecognised cookie value reads as `'unknown'`.
- **`describe('promptOpen, reopen and the Umami tracker')`**:
  - `promptOpen` is true while the choice is unknown and closes once answered. `reopen()` opens it again.
  - `setAccountChoice()` answers outrank the cookie: `effective` becomes `'denied'` even while `choice` is `'unknown'`.
  - No Umami `<script data-website-id>` loads before the visitor answers, and `umami.disabled` is set to `'1'` in localStorage.
  - The script loads only after `grant()`. A later `deny()` re-sets `umami.disabled`.
  - `syncTracker()` on a fresh load honours a stored grant.
  - With `VITE_UMAMI_REQUIRE_CONSENT=false`, the tracker loads for a visitor never asked (`effectiveAnswer` is `undefined`) but stays off after a denial.
- **`describe('syncTracker while a signed-in account answer is still on its way')`**: while the `isAuth` hint cookie is present and no account answer has arrived, Faro gets `false`, no tracker loads, and `umami.disabled` is `'1'`. This holds even with `VITE_UMAMI_REQUIRE_CONSENT=false`. Once `setAccountChoice(true)` is called, Faro gets `true` and the tracker loads. A guest (no `isAuth`) applies its cookie answer at once.
- **`describe('trackBrowsing')`**: events are sent only after a grant. Nothing is sent before an answer, after a denial or after a withdrawal. Events from before consent are not replayed on grant. The event name and data pass through to `trackUmamiEvent`.
- **`describe('isAnalyticsConsentEnabled')`**: the flag is off when neither `VITE_UMAMI_WEBSITE_ID` nor `VITE_FARO_URL` is set. It is on if either is configured.

## Relationships
No graph neighbors are listed. From its imports, the spec exercises:
- The analytics-consent module (via the `@/infrastructure/analytics-consent.ts` alias), which is the module under test.
- The observability store (via the `@/infrastructure/observability/store.ts` alias), whose `setFaroConsent` and `trackUmamiEvent` are spied on.
- `pinia`, for a fresh store per test.
- `@guebbit/js-toolkit`, for `setCookie` and `deleteCookie`.

## Notes
- jsdom keeps `document.cookie` for the whole file. `beforeEach` clears the `analyticsConsent` cookie with the toolkit's `deleteCookie`, matching production code, and creates a new Pinia. The `isAuth` cookie is removed in an `afterEach` in the account-answer block.
- Environment is controlled with `vi.stubEnv`. The Umami blocks also reset `localStorage` and `document.head` before each test.
- The module comment states that `@guebbit/js-toolkit` was already a dependency, so no new cookie library was added.
- The `cookieJar` helper duplicates one from `src/modules/<name>/tests/credential.spec.ts`.
