---
source: src/modules/account/composables/use-post-login-redirect.ts
source_sha256: 9806e0c1a8d095ea7de8be0f15a0a856e1bfcb19bbbecd34207d872648cf360d
context_sha256: 870132af0350abe1f7d91122f2a5f7aea5fe8ca2d42628fb92c3a6b8b319df99
generated_at: 2026-12-29T05:57:40.507748+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/composables/use-post-login-redirect.ts

## Purpose
A composable that decides where a visitor goes once a session exists. It's shared by the login steps (the plain form and the 2FA challenge), so each doesn't re-derive the destination. Where it applies, it picks a locale-aware `Home` target based on the saved profile's language preference.

## Key elements
- `usePostLoginRedirect()` is the only export. It returns `{ redirectAfterLogin }`.
- `redirectAfterLogin()` is a promise-returning action that resolves once navigation settles. It checks these in order:
  1. If the calling page is gone (`usePageGone()`) and the route's `meta.access` isn't `'guest'`, it resolves immediately and navigates nowhere.
  2. If `route.query.continue` passes `isSameOriginPath`, it pushes that value as a plain string. A string is used because the router only reads the query and hash out of a string, not out of `{ path }`.
  3. Otherwise it reads `profile?.locale` from the account profile store. If that's a string, differs from the current `locale`, and is in `supportedLanguages`, it pushes `Home` with `params.locale` set to it. If not, it pushes plain `Home`. Both targets are built with `routerLinkI18n`.

## Relationships
- `../stores/profile.ts`: `useAccountProfileStore()` supplies the saved `profile.locale`.
- `@/i18n` and `@/i18n/router-link.ts`: `supportedLanguages` validates the saved locale, and `routerLinkI18n` builds the locale-aware route targets.
- `@/infrastructure/utils/same-origin-path.ts`: `isSameOriginPath` validates the `continue` query value.
- `@/infrastructure/utils/use-page-gone.ts`: `usePageGone` detects that the requesting view has gone away.
- The login-flow views `Login.vue`, `TwoFactorChallenge.vue`, `Signup.vue`, `OAuthCallback.vue` and `AccountRestoreChallenge.vue` sit next to this file in the dependency graph. The source names only the two login steps as callers. The other views' use of it isn't visible here.
- `index.ts` (module entry) and `tests/use-post-login-redirect.spec.ts` (tests) are also graph neighbors.

## Notes
- It does routing only, on purpose. It does not activate the locale itself. The `localeChoice` mechanism loads the dictionary, including the bundle and any edited overrides, from the `:locale` param this navigates to. Activating the locale here first would load the bundle alone, and the guard would then skip the overrides.
- A `?continue=` deep link keeps its own locale, and the page it names wins over the saved preference.
- A record with no locale preference, or one this build doesn't support, changes nothing. The result is plain `Home`.
- The saved record's language wins over the current tab's locale. This is the moment the record joins the session.
- Guest-only pages are the exception to staying put. If the visitor is signed in, they are still moved even when the page has gone.
