---
source: src/modules/account/tests/oauth-callback-view.spec.ts
source_sha256: 99e6422d48c1909fa2871f993f76405f90f9aadb86d9b97b08eece7e678a16a8
context_sha256: 6288c3fc1b8677f8f38bd085c0a2560c9a75ff72c1f5c4d9a5d2c07367b03607
generated_at: 2026-12-14T10:22:47.615550+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/oauth-callback-view.spec.ts

## Purpose
Vitest spec for the `OAuthCallback.vue` landing page, which the backend redirects to after an OAuth flow. It checks what the page decides for each redirect query: a provider-connected toast, a deletion-restore offer, a second-factor challenge, or a refusal message. The router and post-login redirect are stubbed, so it tests the page's decisions and not the navigation itself.

## Key elements
- `query`: mutable object that the mocked `useRoute()` returns. Each test sets it to simulate the redirect's query string.
- `redirectAfterLogin`, `addMessage`, `push`: spies for the post-login redirect, the toast store, and `router.push`. `push` is created with `vi.hoisted` so the `vi.mock` factory can use it.
- `vi.mock` calls: stub `vue-router` (`useRoute`, `useRouter`, `RouterLink`), `src/modules/account/composables/use-post-login-redirect.ts`, and `useNotificationsStore` from `@guebbit/vue-toolkit` (the rest of the toolkit is kept via `importOriginal`).
- `mountPage()`: mounts `OAuthCallback` with the Vuetify and i18n plugins.
- `beforeEach`: sets up a fresh Pinia, clears mocks, resets `query`, and loads the `en` locale.
- Test groups:
  - **Connected provider**: `linked=google` raises the toast "Google is connected. You can now sign in with it." and calls `redirectAfterLogin` once.
  - **Deletion grace**: `deletionPending` with both `purgeAt` and `expiresAt` fills `useAccountDeletionRestoreStore().pending` and pushes the `AccountRestoreChallenge` route, with no `redirectAfterLogin`. If a date is missing, there is no offer and the ordinary redirect runs.
  - **Second-factor challenge**: `mfaRequired` with a valid JSON `methods` list fills `useAccountTwoFactorStore().challenge` and pushes the `TwoFactorChallenge` route. A malformed list (not an array, missing fields, wrong types) is treated as no challenge and falls back to `redirectAfterLogin`.
  - **Refusals**: `error` codes `account_exists`, `already_linked` and `link_expired` each render their own text in the page, and `redirectAfterLogin` is not called.

## Relationships
- `src/modules/account/views/OAuthCallback.vue`: the component under test.
- `src/modules/account/stores/deletion-restore.ts`: `useAccountDeletionRestoreStore`, whose `pending` state is asserted.
- `src/modules/account/stores/two-factor.ts`: `useAccountTwoFactorStore`, whose `challenge` state is asserted.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the tests run, to wire the modules into the core app.
- `src/app/forget-viewer-queries.ts`: not imported here, and no direct interaction is visible in this file.

## Notes
- The malformed-`methods` cases use `it.each` and assert that no challenge is stored, so a hand-edited URL cannot open a bogus challenge.
- Navigation tests use `toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name }))`, so they match the route name and not the full location.
