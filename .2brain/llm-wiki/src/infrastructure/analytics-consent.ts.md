---
source: src/infrastructure/analytics-consent.ts
source_sha256: f520aa22b325f7d65995c9ab21091f780bb379b570c7835b799c8d58def37e17
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:50:57.331618+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/analytics-consent.ts

## Purpose
Holds the visitor's analytics consent (`unknown` / `granted` / `denied`) and turns it into tracker behavior. Guest answers persist in a first-party cookie via `@guebbit/js-toolkit`'s `getCookie`/`setCookie`, the same way `session.ts` persists `rememberMe`. A signed-in account's own answer overrides the cookie. The file exists so the banner, footer link, HTTP header, Umami and Faro all follow one consent state.

## Key elements
- `AnalyticsConsentChoice`: type `'unknown' | 'granted' | 'denied'`.
- `isAnalyticsConsentEnabled()`: returns `true` only if a Umami or Faro config is present (`readUmamiConfig` / `readFaroConfig`). With neither, there is no banner, footer link or header.
- `useAnalyticsConsentStore`: Pinia setup store (`analytics-consent`). It exposes:
  - **State and derived values:**
    - `choice`: the guest cookie value, restored on load.
    - `effective` / `effectiveAnswer`: the answer that applies now, as three-state or `true`/`false`/`undefined`.
    - `promptOpen`: whether the banner should ask.
    - `accountRead`: whether an account answer has been read.
    - `browserDisagrees` / `disagreementOpen`: the account says no while the browser says yes, and whether the banner should point that out.
  - **Actions:**
    - `grant` / `deny`: record a guest answer and call `syncTracker`.
    - `denyBrowserToo`: sets the browser cookie to denied without calling `deny`.
    - `keepBrowserYes`: the "Leave it" button, kept in memory only.
    - `reopen`: shows the banner again, so consent can be withdrawn.
    - `syncTracker`: pushes the answer to the observability store.
    - `trackBrowsing(name, data)`: sends a Umami event only when consent is enabled and `effective` is `granted`.
    - `expectAccountAnswer` / `setAccountChoice`: how the account module reports its answer (`true`/`false`, `'unanswered'`, or `undefined` to clear it).
- Private helpers: `readStoredChoice` (anything other than `granted` or `denied` becomes `unknown`) and `writeStoredChoice`.

## Relationships
- `@/infrastructure/browser-storage.ts`: supplies the cookie name (`BROWSER_STORAGE_NAME.analyticsConsent`), the six-month lifetime (`SIX_MONTHS_DAYS`) and the `isAuth` hint cookie name.
- `@/infrastructure/observability/config.ts`: `readUmamiConfig` and `readFaroConfig` decide whether consent is enabled.
- `@/infrastructure/observability/store.ts`: `useObservabilityStore` receives `setUmamiConsent`, `setFaroConsent` and `trackUmamiEvent`. `UmamiEventData` is imported from there.
- `@/infrastructure/session.ts`: `useSessionStore` supplies `hasSession` and `isAuth`.
- Per the header comment, `http/interceptors.ts` uses the `Analytics-Consent` header, and an account module calls `expectAccountAnswer` and `setAccountChoice`. Neither is imported here.

## Notes
- **Effective answer:** when the account answer is `'unanswered'`, only a cookie `denied` carries over. A cookie `granted` becomes `unknown`, because it may belong to someone else.
- **Account sign-in:** while a session (or the `isAuth` hint cookie) exists and no account answer has arrived, `syncTracker` holds Umami and does not start Faro. A stale guest `granted` therefore cannot start a tracker for an account that declined.
- **Cookie writes:** `recordGuestChoice` skips the cookie when an account answer exists or `isAuth` is true. The account module saves the answer instead.
- **Faro and Umami:** Faro starts only on `granted`. Umami also loads for a never-asked visitor where consent is not required, per the file's own comments.
- **Cookie attributes:** `path: '/'`, `sameSite: 'Lax'`, and `secure` only over HTTPS.
- **Credentials without an account:** a credential with no account, such as the dev/e2e admin key, has no answer. The banner's answer is not kept for it. More detail is in `docs/operate/umami.md#consent`.
