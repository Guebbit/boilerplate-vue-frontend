---
source: src/infrastructure/analytics-consent.ts
source_sha256: 8cb00306d5e55db73b1dcfcabb28d4b00d9959043380f40cdb2b2fbd91b19ec5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:06:41.511226+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/analytics-consent.ts

## Purpose
Holds a visitor's analytics consent (`unknown` / `granted` / `denied`) and turns it into tracker behavior. A guest's answer is persisted in a first-party cookie through `@guebbit/js-toolkit`'s `getCookie`/`setCookie`, the same way `session.ts` stores `rememberMe`. A signed-in account's own answer outranks the cookie. The answer drives Umami, Faro and the browsing events sent to Umami.

## Key elements
- `AnalyticsConsentChoice`: the type `'unknown' | 'granted' | 'denied'`.
- `isAnalyticsConsentEnabled()`: returns `true` when a Umami or Faro config is present (`readUmamiConfig`/`readFaroConfig`). The banner, footer link and the `Analytics-Consent` header in `http/interceptors.ts` all follow it.
- `useAnalyticsConsentStore`: the Pinia store (`'analytics-consent'`). Its exports:
  - State and computeds:
    - `choice`: the guest cookie value, read at load.
    - `effective` / `effectiveAnswer`: the answer that applies now. The account's answer wins. An account that holds no answer takes the cookie's `denied` but not its `granted`. `effectiveAnswer` maps to `true`, `false` or `undefined`.
    - `promptOpen`: true when the answer is unknown or the banner was reopened.
    - `accountRead`: true once an account has been read.
    - `browserDisagrees` / `disagreementOpen`: the account says no while the browser cookie says yes, until "Leave it" is pressed.
  - Actions:
    - `grant` / `deny`: record the guest choice and call `syncTracker`.
    - `denyBrowserToo`: sets the browser's own answer to `denied` and writes the cookie. It does not go through `deny`.
    - `keepBrowserYes`: the "Leave it" action, kept in memory only.
    - `reopen`: shows the banner again, so a visitor can withdraw.
    - `setAccountChoice`: takes `true`, `false`, `'unanswered'` or `undefined`. It is pushed in by the profile store.
    - `syncTracker`: calls `setUmamiConsent` and `setFaroConsent` on the observability store.
    - `trackBrowsing(name, data?)`: sends a Umami event only when consent is enabled and `effective` is `granted`.

## Relationships
- `@/infrastructure/browser-storage.ts`: supplies `BROWSER_STORAGE_NAME` (the `analyticsConsent` cookie name and the `isAuth` hint cookie) and `SIX_MONTHS_DAYS`, the cookie lifetime.
- `@/infrastructure/observability/config.ts`: `readUmamiConfig` and `readFaroConfig` decide whether consent is enabled.
- `@/infrastructure/observability/store.ts`: the store calls `setUmamiConsent`, `setFaroConsent` and `trackUmamiEvent`, and imports the `UmamiEventData` type.
- `@/infrastructure/session.ts`: `useSessionStore().hasSession` and `.isAuth` decide who owns the answer. The `isAuth` hint cookie is also read to detect a session that may still be restored.
- Profile store and `http/interceptors.ts`: named in comments only. The profile store pushes `setAccountChoice` and listens to `grant`/`deny`. The interceptor reads the consent for its header.

## Notes
- The cookie is `Lax`, site-wide (`path: '/'`), lasts about six months, and is `Secure` only over HTTPS. Any value other than `granted` or `denied` reads as `unknown`.
- While signed in, or once the account holds an answer, `grant`/`deny` do not write the cookie. The profile store persists the answer instead.
- While a signed-in account's answer has not yet arrived (`awaitingAccountAnswer`), `syncTracker` holds Umami off and does not start Faro. This stops a stale guest `granted` from booting a tracker for an account that declined.
- A credential with no account, such as the dev/e2e admin key, has no answer. The banner's answer is not kept for it, and no tracker starts. A tracker a guest's yes already started runs until reload.
- Umami can also load for a visitor never asked, where consent is not required. Faro loads only after `granted`.
- See `docs/operate/umami.md#consent`.
