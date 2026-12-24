---
source: tests/unit/infrastructure/session.spec.ts
source_sha256: 6c8a518002c405c2b70c8dc2e419dcac090740ca02f274604b276144201be263
context_sha256: f3aee53747232d7c18eceecf33421717fe382c64e130385a84bab846c6f174f4
generated_at: 2026-12-24T04:25:29.544667+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/session.spec.ts

## Purpose
Vitest unit spec for the core session store in `src/infrastructure/session.ts`, which tracks who is signed in and what they may do. It doesn't test how a session is proven. That belongs to the registered credential, which is covered in `account`'s own specs. This file uses a test credential and checks how the store combines "a held session" with "a viewer".

## Key elements
- `VIEWER` is a fixture visitor (`id: 'u1'`, role `customer`).
- `RULES` is a fixture of packed rules, `{ tenant: [['read', 'Translation']], platform: [] }`. It lets the customer read translations.
- `beforeEach` installs a fresh Pinia with `setActivePinia(createPinia())`, so each test gets a new store.
- **No credential registered**: after `setViewer(VIEWER, RULES)`, `hasSession`, `isAuth` and `can('read', 'Translation')` are all `false`.
- **Credential holding a session**:
  - Once `signInForTest()` has run and a viewer is set, `isAuth` is `true`. `can()` answers from the published rules: `read` is allowed and `update` isn't. Before the viewer is set, `isAuth` is `false`.
  - `hasSession` reacts to a credential registered later, with no new store. `registerSessionCredential(undefined)` flips it back to `false`.
  - `setViewer()` with no arguments clears both `viewer` and its rules, so `can()` returns `false`.
  - `signalExpired()` and `signalAbilitiesChanged()` each bump `expiredSignal` and `abilitiesSignal` to `1`. These are the two signals the shell watches.

## Relationships
- It imports `signInForTest` from `tests/support/unit/fake-session.ts`. That helper is used by the "holds a session" cases so they can run without a real credential.

## Notes
- `isAuth` requires both a held session and a viewer. A viewer alone is not enough.
- The tests rely on the credential registration being reset between tests. The file doesn't reset it itself, and presumably `fake-session.ts` or the test setup handles that. The signal test and the "follows a credential registered later" test both start without calling `signInForTest()` first.
