---
source: src/modules/account/tests/routes.spec.ts
source_sha256: e4c9838a168570e5d83788327bc1a77841e95f738fac95f014a02cd9d08a4e0f
context_sha256: c6d7af94bcf71b7e5366a18698efd86c36e567dae2c8fd3f47e49be0e469b5cb
generated_at: 2026-12-14T10:29:01.902309+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/routes.spec.ts

## Purpose
A Vitest spec that pins the `meta.access` value declared by every route in the account module. It asserts directly against the module's own route records (not a resolved router), so it needs neither the locale prefix nor the rest of the app. A route that silently loses `meta.access` would look public, so each expected value is written out literally rather than derived. The router spec proves enforcement is *attached*. This file proves the declarations are *there*.

## Key elements
- `byName(name)`: helper that finds a route in the imported `routes` array by its `name`. Returns `RouteRecordRaw | undefined`.
- `describe('account route access')`: the single suite, containing two tests.
- Table test (`it.each`): for each of 16 route names, asserts the route exists and that `meta.access` strictly equals the expected value.
  - `'guest'`: `Login`, `Signup`, `TwoFactorChallenge`, `AccountRestoreChallenge`, `PasswordResetRequest`
  - `'auth'`: `AccountExportDownload`, `Profile`
  - `undefined` (no access declared): `PasswordResetConfirm`, `AccountSetup`, `AccountRestore`, `VerifyEmailConfirm`, `EmailChangeConfirm`, `EmailChangeUndo`, `OAuthCallback`, `StaticTerms`, `Logout`
- Completeness test, "declares no route this file does not know about": compares the sorted list of all route names in `routes` against a hardcoded sorted list. It fails if a route is added or removed without this file being updated.

## Relationships
- Imports the default export (`routes`) from `src/modules/account/routes.ts` (`../routes`), which is the only subject under test. The spec reads the route records' names and access metadata and does not touch a router instance.

## Notes
- Adding a route to `routes.ts` requires updating both the `it.each` table and the name list in the completeness test. The completeness test exists to force an explicit access decision for new routes.
- `undefined` is an asserted value, not a gap. It means the route is expected to declare no access.
- The test uses `Array.prototype.toSorted`, so it needs a runtime that supports it.
- The header comment describes this as a module-colocated test, a fact about this domain, and notes that the separate router spec covers enforcement.
