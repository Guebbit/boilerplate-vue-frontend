---
source: src/modules/account/tests/profile-sessions-last-used.spec.ts
source_sha256: 7ce0bf84ecb853c77f142571f89afa90e2d8ce189a9787f3df8f4527574533ad
context_sha256: a30de621ab84abe34d244522ae09901a03976d582891d8f99360a5dc168ce40c
generated_at: 2026-12-14T10:27:17.047937+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-sessions-last-used.spec.ts

## Purpose
Vitest spec for the `ProfileSessions` component. It checks that the sessions panel shows what a visitor needs to pick the device to revoke: when each session was last used, when it signed in, and (for `cookie`-mode sessions) the device label.

## Key elements
- `SESSION`: fixture `Session` that is not current, with `createdAt`, `expiration` and `lastUsedAt` set and no `device`.
- `SESSION_WITH_DEVICE`: copy of `SESSION` with `id: 's2'` and `device: 'Firefox on Linux'`.
- Mock of `src/modules/account/stores/sessions.ts`: `useAccountSessionsStore` returns a plain object with both sessions, plus `fetchSessions` and `revokeSession` as `vi.fn()`.
- Mock of `pinia`: keeps the real exports but replaces `storeToRefs` with an identity function, so the plain-object store works.
- Mock of `src/modules/account/stores/auth.ts`: `useAccountAuthStore` returns an object with `logoutEverywhere`.
- `router`: memory-history router with no routes, supplied only because the component needs an instance.
- Tests in `describe('the sessions list')`:
  - The `[data-test=session-last-used]` element contains "Last used".
  - The `[data-test="session-started"]` element contains "Signed in".
  - The `[data-test="session-device"]` elements are exactly `['Firefox on Linux']`, so only the session that has a device renders one.

## Relationships
- Mounts `src/modules/account/components/ProfileSessions.vue` with Pinia, the router, Vuetify and i18n as plugins, and asserts on its `data-test` hooks.
- Calls `wireModulesIntoCore()` from `tests/support/unit/wire-modules.ts` once at module load, before the mocks and tests. That helper's behavior is not shown in this file.
- Also imports `i18n` and `loadLocale` from `@/i18n`, the Vuetify instance from `@/ui/vuetify`, and the `Session` type from `@types`.

## Notes
- Each test calls `loadLocale('en')` before mounting, so the text assertions depend on the English strings.
- The real `createPinia()` is installed, but the component reads from the mocked stores.
- The first two tests use `wrapper.find(...)`, which returns only the first matching element. They therefore don't check every session, despite the "each session" wording in the first test title.
- The sessions store mock is a plain object and is read-only for these tests.
