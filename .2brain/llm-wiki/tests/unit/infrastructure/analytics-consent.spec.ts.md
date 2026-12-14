---
source: tests/unit/infrastructure/analytics-consent.spec.ts
generated_at: 2026-12-14T09:01:38.975677+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/analytics-consent.spec.ts

## Purpose
Vitest unit spec for the guest analytics consent store (`src/infrastructure/analytics-consent.ts`). It covers the three consent states, the cookie round-trip, the interaction with an account-level answer, the Umami tracker and Faro switching, and the build-time flag that enables the whole feature.

## Key elements
- `cookieJar()` – helper that parses `document.cookie` into a plain object.
- `spiedObservability()` – imports the observability store and spies on `setFaroConsent`.
- `trackUmamiEvent()` – spies on the observability store's `trackUmamiEvent` (mocked to a no-op) to count what would be sent.
- Dynamic `await import(...)` of `useAnalyticsConsentStore` and `isAnalyticsConsentEnabled`, done after setup.
- Top-level `beforeEach` – deletes the `analyticsConsent` cookie via the toolkit's `deleteCookie` and installs a fresh Pinia.
- Describe blocks:
  - `useAnalyticsConsentStore` – initial `unknown` state; `grant()`/`deny()` write state and the `analyticsConsent` cookie; a fresh store restores the choice from the cookie; an unrecognised cookie value reads as `unknown`.
  - `promptOpen, reopen and the Umami tracker` – the prompt opens while unknown and after `reopen()`. `setAccountChoice` outranks the cookie (`choice` vs `effective`/`effectiveAnswer`). `syncTracker()` injects the `script[data-website-id]` only after a grant and sets `localStorage['umami.disabled']='1'` otherwise. `VITE_UMAMI_REQUIRE_CONSENT=false` lets the tracker load for a visitor never asked, but not after a denial.
  - `syncTracker while a signed-in account answer is still on its way` – when the `isAuth` hint cookie is present and no account answer has arrived, Faro gets `false`, Umami is held back (even with `REQUIRE_CONSENT=false`), and a stale guest grant is ignored. Once `setAccountChoice(true)` arrives, the store follows it. A guest (no `isAuth`) applies the cookie answer immediately.
  - `trackBrowsing` – sends nothing before an answer or after a denial or withdrawal. Events from before consent are not replayed on grant. After a grant, the event is sent with its data.
  - `isAnalyticsConsentEnabled` – false when neither `VITE_UMAMI_WEBSITE_ID` nor `VITE_FARO_URL` is set; true if either is set.

## Relationships
No dependency-graph neighbors are listed, so no interactions with other indexed files are documented. By its imports, it targets the modules `src/infrastructure/analytics-consent.ts` and `src/infrastructure/observability/store.ts`, and uses `pinia`, `vitest`, and `@guebbit/js-toolkit` (`setCookie`, `deleteCookie`).

## Notes
- jsdom keeps cookies across tests within the file, so the top-level `beforeEach` clears `analyticsConsent`. The `isAuth` cookie is cleared in an `afterEach` in the signed-in describe block.
- The tests configure behavior through `vi.stubEnv` (`VITE_UMAMI_WEBSITE_ID`, `VITE_UMAMI_SRC`, `VITE_UMAMI_REQUIRE_CONSENT`, `VITE_FARO_URL`). The Umami-related describe blocks reset `localStorage` and `document.head` in `beforeEach`.
- The store module is imported dynamically with top-level `await`, after the setup code and helpers.
- `cookieJar()` mirrors a helper in `src/modules/<name>/tests/credential.spec.ts`.
