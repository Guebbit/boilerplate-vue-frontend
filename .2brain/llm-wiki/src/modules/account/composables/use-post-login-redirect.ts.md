---
source: src/modules/account/composables/use-post-login-redirect.ts
source_sha256: cd1b766674cbf5ef5a47ccc27d3aa833369499dea79c658f742e7bfd410a2b99
context_sha256: db4950bd55462cbb014a7a184b0787a6d302ec63519b4238e210207cf03bbef2
generated_at: 2026-12-14T10:12:12.161504+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/composables/use-post-login-redirect.ts

## Purpose
Composable that decides where a visitor lands once a session exists. It is extracted so both login steps (the plain form and the 2FA challenge) end the same way instead of each re-deriving the destination. It may chain a locale-preference switch before the actual navigation.

## Key elements
- `usePostLoginRedirect()` — composable that grabs `useRouter()`, `useRoute()` and the current `locale` from `useI18n()`. It returns `{ redirectAfterLogin }`.
- `redirectAfterLogin()` — returns the `router.push` promise, which resolves once navigation settles. It picks the destination in this order:
  1. The `?continue=` query value, if `isSameOriginPath` accepts it. It is pushed as a plain string so the router keeps the query and hash.
  2. The saved profile locale (`useAccountProfileStore().profile?.locale`), if it is a string, differs from the current locale, and is in `supportedLanguages`. This goes to `Home` with that `:locale` param, built via `routerLinkI18n`.
  3. Otherwise plain `Home` via `routerLinkI18n({ name: 'Home' })`.

## Relationships
- `src/modules/account/stores/profile.ts` — `useAccountProfileStore` supplies the saved profile locale read at redirect time.
- `src/modules/account/views/Login.vue` and `src/modules/account/views/TwoFactorChallenge.vue` — the two login steps this was extracted for, and the callers of `redirectAfterLogin`.
- `src/modules/account/views/OAuthCallback.vue`, `src/modules/account/views/Signup.vue`, `src/modules/account/views/AccountRestoreChallenge.vue` and `src/modules/account/index.ts` are listed as graph neighbors. The file content does not show how they use this composable.

## Notes
- It does routing only. It deliberately does not activate the language. `localeChoice` loads the dictionary and activates the language from the `:locale` route param it navigates to (see the `AppLanguageSwitcher.vue` docblock).
- A `?continue=` deep link keeps its own locale, so the saved preference is ignored in that case.
- A saved locale that is missing, equal to the current one, or unsupported by this build changes nothing.
- It calls `useAccountProfileStore()` inside the action, not at composable setup time.
- Locale whitelisting, locale-aware route building and `continue` validation come from `supportedLanguages` (`@/i18n`), `routerLinkI18n` and `isSameOriginPath`.
