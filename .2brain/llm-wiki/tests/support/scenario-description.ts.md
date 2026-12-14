---
source: tests/support/scenario-description.ts
source_sha256: e4d227aab4ef10fcf8e64c5294fa9b1a320e021049d0b51e9ab446f0e99f2655
context_sha256: db682109d42e809a99fbbd1276934443439e4912d0ab5a592cf28ba014450f25
generated_at: 2026-12-14T08:50:54.151867+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/scenario-description.ts

## Purpose
Defines the shape of what a running backend reports about its seeded data: the logins and one row id per guarantee name. It is deliberately Cypress-free, so the Cypress support code and the Node-based Lighthouse runner can share a single type definition. It contains only types, with no runtime code.

## Key elements
- `ScenarioAccount`: one seeded login.
  - `email` and `password` are the demo credentials. A deployment can override the passwords in its own `.env`.
  - `backupCodes?` holds single-use backup codes, published only for the two-factor persona.
  - `totpSecret?` is the base32 authenticator secret for a staff account. Staff roles grant nothing without one, so their login asks for a code on top of the password. It is absent for shoppers.
- `ScenarioDescription`: the full backend answer.
  - `scenario` is the loaded scenario's name, or `null` if nothing described itself.
  - `accounts` maps role name to `ScenarioAccount`. It is empty when the backend's only sign-in is the admin key.
  - `adminKey?` is the shared admin key, for backends that sign in with one (the "empty tier").
  - `subjects` maps guarantee name to row id. It is empty for scenarios that promise nothing, such as `blank`.
- `E2ERole`: a union of the twelve seeded account names a command can refer to.
  - Roles: `admin`, `user`, `editor`, `moderator`.
  - Customer personas: `unverified`, `twoFactor`, `pendingEmail`, `banned`, `secondUser`.
  - Staff: `manager`, `support`, `operator`.
  - The docblock tabulates each persona's state and each staff role's holdings. `operator` is the platform role only, with no shop membership.

## Relationships
- `tests/support/e2e/scenario.ts` loads this module on the Cypress side. The module's docblock names it explicitly.
- `scripts/lighthouse/` (the Node Lighthouse runner) reads `GET /__test/scenario` and uses this shape for the response, per the module docblock. `collect.ts` and `run.ts` are graph neighbors in that directory.
- The other e2e and Lighthouse support neighbors are `tests/support/e2e/a11y-sweep.ts`, `action-table.ts`, `commands.ts`, `fixtures.ts`, `harness.ts`, `visual-sweep.ts` and `tests/support/lighthouse/case.ts`. They are linked through the dependency graph. This file does not show how each one uses these types.

## Notes
- Every backend that can pair with this repo is documented as seeding all twelve `E2ERole` accounts.
- Because `accounts` is keyed by `string`, it is not type-restricted to `E2ERole`.
