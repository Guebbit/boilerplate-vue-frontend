---
source: tests/unit/infrastructure/session.spec.ts
generated_at: 2026-12-19T04:42:42.989526+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/session.spec.ts

## Purpose
Vitest unit spec for the core session store (`src/infrastructure/session.ts`), which tracks who is signed in and what they may do. It doesn't test how a session is proven, since that belongs to the registered credential (covered in `account`'s own specs). It uses a test credential instead, so `isAuth` means "a session is held AND a viewer is known".

## Key elements
- `VIEWER` and `RULES`: fixtures. The viewer is a customer, and the packed rules let the tenant `read` `Translation`.
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())`, so each test gets a clean store.
- **No credential registered**: after `setViewer`, `hasSession` and `isAuth` are false and `can('read', 'Translation')` is false.
- **Credential holding a session**:
  - Once a viewer is set, `isAuth` is true. `can` answers from the published rules: `read` is allowed and `update` is not.
  - `hasSession` follows a credential registered later, and goes false again after `registerSessionCredential(undefined)`, all on the same store instance.
  - `setViewer()` with no arguments clears the viewer and its rules together.
  - `signalExpired()` and `signalAbilitiesChanged()` bump `expiredSignal` and `abilitiesSignal` to 1.

## Relationships
- Imports `signInForTest` from `tests/support/unit/fake-session.ts`, which the spec uses to register a credential that holds a session.
- The module under test, `useSessionStore` and `registerSessionCredential` from `src/infrastructure/session.ts`, is imported through the `@/` alias.

## Notes
- The signal test doesn't call `signInForTest`, so the signals work without a session.
- Registering a credential after the store exists updates `hasSession` reactively. The tests rely on this and don't recreate the store.
