---
source: src/modules/account/tests/confirm-once.spec.ts
source_sha256: cacc792ac227bc40c2f0874fcb982e09e78d85b769504bae649b5d61d229704a
context_sha256: 6ab6c2d5a05788f0dc40cab286cceb95d5740600c9af4833fd5b62ab039c5110
generated_at: 2026-12-14T10:18:17.019275+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/confirm-once.spec.ts

## Purpose
A Vitest spec checking that account panels which ask for confirmation before writing are protected against double presses. Each case clicks the trigger twice in the same tick with the dialog answering "yes", then asserts the dialog was asked once and the write happened once.

## Key elements
- `router`: a `vue-router` instance with a memory history and no routes. The panels only need a router instance to be installed.
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())` and awaits `loadLocale('en')`.
- `pressTwice(button)`: spies on `useDialogStore().confirm` with `mockResolvedValue(true)`. It fires two `click` triggers via `Promise.all`, awaits `flushPromises()`, and returns the `confirm` spy.
- Test "requests the account deletion once": mounts `ProfileDeleteAccount`, spies on `useAccountProfileStore().requestAccountDelete`, and presses the component's `button`. It expects one `confirm` call and one `requestAccountDelete` call.
- Test "logs out everywhere once": mounts `ProfileSessions`, stubs `useAccountSessionsStore().fetchSessions` to resolve `[]`, and spies on `useAccountAuthStore().logoutEverywhere`. It presses `[data-test=sessions-logout-everywhere]` and expects one `confirm` call and one `logoutEverywhere` call.

## Relationships
- `src/modules/account/components/ProfileDeleteAccount.vue` and `src/modules/account/components/ProfileSessions.vue` are the components under test. They are mounted with the `router`, `vuetify` and `i18n` plugins.
- `src/modules/account/stores/profile.ts` provides `useAccountProfileStore`, whose `requestAccountDelete` is spied on.
- `src/modules/account/stores/auth.ts` provides `useAccountAuthStore`, whose `logoutEverywhere` is spied on.
- `src/modules/account/stores/sessions.ts` provides `useAccountSessionsStore`, whose `fetchSessions` is stubbed so `ProfileSessions` can mount.
- `tests/support/unit/wire-modules.ts` provides `wireModulesIntoCore()`, which is called at module load, before the router and tests are set up.
- Outside the listed neighbors, the spec also imports `useDialogStore`, `i18n`, `loadLocale` and `vuetify` from the core `@/` aliases (dialog, i18n and vuetify modules).

## Notes
- The store actions are mocked, so the spec tests the components' guard against repeat presses, not the stores' real behavior.
- The two clicks are issued without awaiting between them. That is what simulates a second press before the first confirmation answer arrives.
- `pressTwice` actually returns the `confirm` spy. Its JSDoc says "How many times the dialog was asked", but callers assert the count themselves.
