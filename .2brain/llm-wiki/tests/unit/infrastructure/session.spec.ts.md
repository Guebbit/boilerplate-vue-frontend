---
source: tests/unit/infrastructure/session.spec.ts
source_sha256: 6c8a518002c405c2b70c8dc2e419dcac090740ca02f274604b276144201be263
context_sha256: f3aee53747232d7c18eceecf33421717fe382c64e130385a84bab846c6f174f4
generated_at: 2026-12-14T12:23:13.421342+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/session.spec.ts

## Purpose
Vitest unit spec for the core session store in `src/infrastructure/session.ts`, which tracks who is signed in and what they may do. It doesn't test how a session is proven, since that belongs to the registered credential's own specs (in `account`). It uses a test credential instead.

## Key elements
- `VIEWER` and `RULES`: fixtures for a customer viewer and packed rules (tenant may `read` `Translation`, no platform rules).
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())`.
- **No credential registered**: after `setViewer`, `hasSession` and `isAuth` are `false` and `can('read', 'Translation')` is `false`. A viewer alone doesn't make a visitor signed in.
- **Credential holding a session**:
  - `isAuth` is `false` until a viewer is set, then `true`. `can` answers from the supplied rules (`read` is allowed, `update` is not).
  - `hasSession` follows a credential registered later, and flips back to `false` after `registerSessionCredential(undefined)`. No new store is needed.
  - `setViewer()` with no arguments clears the viewer and its rules together.
  - `signalExpired()` and `signalAbilitiesChanged()` each bump `expiredSignal` and `abilitiesSignal` to `1`.

## Relationships
- Imports `signInForTest` from `tests/support/unit/fake-session.ts` to register a test credential that holds a session.

## Notes
- `isAuth` means a held session and a viewer. Both are required, whichever module holds the session.
- The credential registration is module-level state, not part of the Pinia store. The spec's `beforeEach` resets only Pinia. Some tests call `signInForTest()` and never unregister it, apart from the explicit `registerSessionCredential(undefined)` in one test. Any cleanup of the credential between tests isn't visible in this file.
