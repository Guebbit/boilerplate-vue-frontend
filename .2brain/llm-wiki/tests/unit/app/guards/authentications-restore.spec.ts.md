---
source: tests/unit/app/guards/authentications-restore.spec.ts
source_sha256: bc6886067c59aea227a24c370473050153ab1a3e693e74c5347005223a15aa1a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:56:07.272059+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/authentications-restore.spec.ts

## Purpose
Unit spec for the `tryRestoreAuth` guard in `@/app/guards/authentications`. The guard runs on every navigation, before `enforceRouteAccess` reads `isAuth`, and asks the session credential to restore a returning visitor's session. Its contract is "always resolve, never redirect": a rejection would abort the router navigation and leave a blank page, so the failure paths assert a resolved promise. What `restore` does internally is covered by the account module's own credential spec (`src/modules/<name>/tests/credential.spec.ts`), not here.

## Key elements
- `restore`: a `vi.fn` standing in for the credential's `restore()`. It resolves `undefined` by default, and each test overrides that as needed.
- `registered`: a `vi.hoisted` holder for the credential the mocked session registry returns. It is `{ restore }` by default, or `undefined` for the no-credential case.
- Module mocks:
  - `@/infrastructure/session`: `useSessionStore` returns `{}`, and `sessionCredential` returns `registered.value`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns a stub with `addMessage`.
  - `pinia`: `storeToRefs` returns `isAuth` as `false`.
  - `@/i18n`: `translate` returns the key it receives.
- `beforeEach`: clears mocks, resets `restore` to resolve `undefined`, and re-registers the credential.
- Test cases in `describe('tryRestoreAuth')`:
  - It calls `restore` on every navigation (two calls give two restores).
  - It resolves to `undefined` when no credential is registered.
  - It resolves instead of rejecting when `restore` rejects (`new Error('401')`).
  - It resolves to `undefined` even when `restore` answers with a value (`{ id: 'u1' }`), so the router is told "proceed".

## Relationships
No graph neighbors are listed. The spec imports only `tryRestoreAuth` from `@/app/guards/authentications` and replaces its collaborators (session registry, notifications store, pinia, i18n) with mocks.

## Notes
- The mocked `@/…` modules must be declared before the `tryRestoreAuth` import, so the `vi.mock` calls are placed above it.
- Tests return promises (no `async`/`await`) and use `resolves` assertions.
