---
source: tests/unit/infrastructure/session.spec.ts
generated_at: 2026-12-15T05:34:50.992795+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/session.spec.ts

## Purpose
Vitest unit spec for the core session store in `src/infrastructure/session.ts`, which tracks who is signed in and what they may do. It doesn't test how a session is proven, since that belongs to the registered credential (covered by `account`'s own specs). It uses a test credential and checks that `isAuth` means "a held session AND a viewer".

## Key elements
- `VIEWER`: a fixture visitor (`id: 'u1'`, role `customer`).
- `RULES`: packed rules fixture. The tenant may `read` `Translation`, and the platform has no rules.
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())`, so each test gets a new store.
- Test groups:
  - **No credential registered**: after `setViewer`, `hasSession` and `isAuth` are false and `can('read', 'Translation')` is false.
  - **Credential holding a session**:
    - `isAuth` turns true once a viewer is set, and `can` answers from the published rules. `read` is allowed and `update` is not.
    - `hasSession` follows a credential registered later. It flips true after `signInForTest()` and false after `registerSessionCredential(undefined)`, with no new store.
    - `setViewer()` with no arguments clears the viewer and its rules together.
    - `signalExpired()` and `signalAbilitiesChanged()` bump `expiredSignal` and `abilitiesSignal` to 1.

## Relationships
- Imports `signInForTest` from `tests/support/unit/fake-session.ts`, its only graph neighbor. That helper registers the test credential so the store reports a held session.
- Also exercises `useSessionStore` and `registerSessionCredential` from `src/infrastructure/session.ts`, the module under test.

## Notes
- Without a registered credential, a viewer alone doesn't make the visitor signed in. The store stays a guest and `can` returns false.
- Credential registration appears to be module-level state, not per-Pinia. The "registered later" test relies on the existing store reacting to `signInForTest()` and to `registerSessionCredential(undefined)`.
