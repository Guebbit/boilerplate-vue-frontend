---
source: src/modules/account/tests/use-post-login-redirect.spec.ts
source_sha256: 47588d8638c6ee60a39cd3617e482de8f5ac26f4946a81c77f028229c0fafd55
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T10:32:25.647475+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/use-post-login-redirect.spec.ts

## Purpose
Vitest spec for the `usePostLoginRedirect` composable (`src/modules/account/composables/use-post-login-redirect.ts`). It verifies two things. First, `?continue=` is honored only when it is a single same-origin path, and anything else falls back to `Home`. Second, a saved language preference is applied by routing to it with `params.locale`, never by calling `changeLanguage` directly. The reason is that `localeChoice` is the one place that loads a locale's dictionary and overrides.

## Key elements
- **Mocks** (hoisted `vi.mock` calls):
  - `vue-router`: `useRoute` returns the mutable `currentRoute`, and `useRouter` returns `{ push }`.
  - `vue-i18n`: the active locale is fixed at `'en'`.
  - `@/i18n`: `changeLanguage` is mocked and `supportedLanguages` is `['en', 'it']`.
  - `src/i18n/router-link.ts`: `routerLinkI18n` is an identity function.
  - `src/modules/account/stores/profile.ts`: `useAccountProfileStore` returns `profileState`.
- **`push`, `changeLanguageMock`**: `vi.fn` stubs. `changeLanguageMock` must never be called.
- **`currentRoute`**: holds `query`, which each test sets.
- **`profileState`**: its `profile` can be set to `{ locale }` to simulate a signed-in user with a saved locale.
- **`usePostLoginRedirect`**: loaded with a dynamic `await import` after the mocks are registered.
- **`describe('redirectAfterLogin')`**: `beforeEach` clears the mocks and resets `profile`. The cases are:
  - Same-origin continue paths are pushed as-is (`/cart`).
  - A missing continue pushes `Home`.
  - A saved locale `it` pushes `Home` with `params: { locale: 'it' }`.
  - A saved locale equal to the active one (`en`) adds no `locale` param.
  - A `/it/cart` deep link wins over the saved preference.
  - `it.each` cases keep the query and hash of the continue path.
  - `it.each` dot-segment cases fall back to `Home`: `/..//evil.example`, `/%2e%2e//evil.example`, `/a/../..//evil.example`.
  - Array, protocol-relative (`//evil.example`), backslash (`/\evil.example`) and absolute-URL continues fall back to `Home`.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to type the empty query placeholder of the mocked current route.

## Notes
- The mocks must be registered before the composable is imported, which is why it is loaded with top-level `await import`.
- Every case except the `Home` fallbacks and the preference-matches-active case also asserts `changeLanguage` was not called. The locale-preference case is the regression guard: activating the language first would hide the switch from the guard.
- A comment in the file says the `localeChoice` guard itself is tested elsewhere, so this spec only covers the routing half.
- The "preference matches active" test carries an `eslint-disable` for `no-unsafe-assignment`, because Vitest types a nested `expect.objectContaining()` as `any`.
