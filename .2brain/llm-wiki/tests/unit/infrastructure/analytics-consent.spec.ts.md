---
source: tests/unit/infrastructure/analytics-consent.spec.ts
source_sha256: cc562b58944c2c0a03af8faf7b6fe861408e0c342161a70df5a125a424827d54
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:30:58.274524+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/analytics-consent.spec.ts

## Purpose
Vitest unit spec for the guest analytics consent store (`src/infrastructure/analytics-consent.ts`). It covers the three consent states, the cookie round-trip via `@guebbit/js-toolkit`, the Umami tracker loading and silencing, Faro consent forwarding, and the build-time flag that gates the feature.

## Key elements
- `cookieJar()`: parses `document.cookie` into a plain map for assertions.
- `useAnalyticsConsentStore` and `isAnalyticsConsentEnabled`: the units under test, imported dynamically (top-level `await import`) after setup.
- `beforeEach` (top level): clears the `analyticsConsent` cookie with `deleteCookie` and installs a fresh Pinia.
- `spiedObservability()`: spies on `setFaroConsent` of the observability store (`src/infrastructure/observability/store.ts`).
- `trackUmamiEvent()`: spies on `trackUmamiEvent` of the observability store with a no-op implementation.
- Test groups:
  - **`useAnalyticsConsentStore`**:
    - It starts as `'unknown'`.
    - `grant()` and `deny()` write both state and cookie.
    - A fresh store restores the choice from the cookie.
    - A garbled cookie value reads as `'unknown'`.
  - **`promptOpen, reopen and the Umami tracker`**:
    - `promptOpen` is true while the choice is unknown, and false once the visitor or the account has answered. `reopen()` opens it again.
    - `setAccountChoice` overrides the cookie answer, and `effective` and `effectiveAnswer` reflect that.
    - `syncTracker()` injects the Umami `<script data-website-id>` only after a grant, and sets `localStorage['umami.disabled']='1'` when consent is absent or denied.
    - With `VITE_UMAMI_REQUIRE_CONSENT=false`, the tracker loads for visitors never asked, but stays off after a denial.
  - **`syncTracker while a signed-in account answer is still on its way`**:
    - With the `isAuth` hint cookie set, a stale guest grant is ignored. Faro consent is `false` and no Umami script loads.
    - This holds even when `VITE_UMAMI_REQUIRE_CONSENT` is false.
    - Once `setAccountChoice(true)` arrives, the store follows the account.
    - A guest without `isAuth` gets the cookie answer applied at once.
  - **`trackBrowsing`**:
    - It sends nothing before an answer, after a denial, or after a withdrawal.
    - It never replays events made before consent.
    - After a grant it forwards the event name and data exactly once.
  - **`isAnalyticsConsentEnabled`**:
    - It is off when neither `VITE_UMAMI_WEBSITE_ID` nor `VITE_FARO_URL` is set.
    - It is on if either one is set.

## Relationships
No dependency-graph neighbors are listed. The file imports `pinia`, `vitest` and `@guebbit/js-toolkit` (`setCookie`, `deleteCookie`). The store under test and the spied observability store are loaded through the `@/` alias, as named in the Purpose and Key elements sections.

## Notes
- jsdom keeps cookies for the whole file, so the top-level `beforeEach` clears the consent cookie through the toolkit's `deleteCookie`. The `isAuth` cookie is removed in an `afterEach`.
- The Umami groups reset `localStorage` and `document.head` and stub `VITE_UMAMI_*` env vars with `vi.stubEnv`.
- The `cookieJar` helper is described as the same one used in `src/modules/<name>/tests/credential.spec.ts`.
