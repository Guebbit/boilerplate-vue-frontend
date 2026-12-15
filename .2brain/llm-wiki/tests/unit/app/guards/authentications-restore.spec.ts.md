---
source: tests/unit/app/guards/authentications-restore.spec.ts
source_sha256: bc6886067c59aea227a24c370473050153ab1a3e693e74c5347005223a15aa1a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:09:17.249145+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/authentications-restore.spec.ts

## Purpose
Unit spec for the `tryRestoreAuth` guard in `@/app/guards/authentications`. The guard asks the session credential to restore a returning visitor's session on every navigation, before `enforceRouteAccess` reads `isAuth`. The spec pins its contract: always resolve, never redirect, because a rejection would abort the navigation and leave the visitor on a blank page with no error. What `restore` does internally (cookie check, mode, refresh, viewer read) is covered by the account module's own `credential.spec.ts`, not here.

## Key elements
- `restore`: a `vi.fn` standing in for the credential's `restore()`. Each test sets what it resolves or rejects with.
- `registered`: a `vi.hoisted` holder for the credential the mocked session registry returns, or `undefined` for none.
- Module mocks:
  - `@/infrastructure/session`: `useSessionStore` returns `{}`, and `sessionCredential` returns `registered.value`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns a stub `addMessage`.
  - `pinia`: `storeToRefs` returns `isAuth: { value: false }`.
  - `@/i18n`: `translate` echoes the key.
- `beforeEach`: clears mocks, makes `restore` resolve `undefined`, and registers the credential.
- Tests in `describe('tryRestoreAuth')`:
  - `restore` is called on every navigation (called twice after two guard calls).
  - With no credential registered, the guard resolves to `undefined`.
  - If `restore` rejects (for example a `401`), the guard still resolves to `undefined`.
  - If `restore` resolves with a value (`{ id: 'u1' }`), the guard still resolves to `undefined`, so the router just proceeds.

## Relationships
It imports and tests only `tryRestoreAuth` from `@/app/guards/authentications`. It mocks the session registry, the notifications store, pinia, and i18n, so none of those run for real. No other files are linked through the dependency graph.

## Notes
- The tests return promises instead of using `async/await`, and "resolves" is the assertion on the failure paths.
- The imports of the guard come after the `vi.mock` calls, so the mocks are in place first.
- The notification and i18n mocks are present, but no test asserts on them.
