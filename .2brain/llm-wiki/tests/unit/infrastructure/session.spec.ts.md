---
source: tests/unit/infrastructure/session.spec.ts
generated_at: 2026-12-14T09:07:51.791644+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/session.spec.ts

## Purpose
Vitest unit spec for the core session store in `src/infrastructure/session.ts`, which tracks who is signed in and what they may do. It does not test how a session is proven (that belongs to the registered credential's own specs, e.g. `account`). Instead it uses a test credential to check that `isAuth` means "a held session AND a viewer".

## Key elements
- `VIEWER`: fixture visitor (`id: 'u1'`, role `customer`).
- `RULES`: fixture packed rules; the tenant may `read` `Translation`, with no platform rules.
- `beforeEach`: installs a fresh Pinia, so each test gets a new store.
- **No credential registered**: `setViewer(VIEWER, RULES)` leaves `hasSession` and `isAuth` false, and `can('read', 'Translation')` false.
- **Credential holding a session**:
  - `isAuth` becomes true only after a viewer is set, and `can` follows the published rules (`read` allowed, `update` denied).
  - `hasSession` reacts to a credential registered later, and goes false again after `registerSessionCredential(undefined)`, all on the same store.
  - `setViewer()` with no arguments clears both the viewer and its rules.
  - `signalExpired()` and `signalAbilitiesChanged()` each bump `expiredSignal` and `abilitiesSignal` to 1.

## Relationships
- Imports `signInForTest` from `tests/support/unit/fake-session.ts`, which registers the test credential that makes `hasSession` true.
- The module under test (`useSessionStore` and `registerSessionCredential` from `src/infrastructure/session.ts`) is imported directly and is not among the listed graph neighbors.

## Notes
- The signal test does not call `signInForTest()`, so the signals work without a session.
- State is reset per test only via a new Pinia. The `signInForTest()` credential registration is not reset in this file, so isolation depends on the helper or the store implementation.
