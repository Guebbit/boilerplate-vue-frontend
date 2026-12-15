---
source: tests/support/scenario-description.ts
source_sha256: f00eb92cdfa8dcf5ace7ea9fef5efffedd5199dcc8868919193337c248cf38a8
context_sha256: 6b466e1d5b41528fe66f7f0a5a506e18fc64c2f2f66414f7c3a0cb328f91060b
generated_at: 2026-12-14T12:02:30.701849+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/scenario-description.ts

## Purpose
Defines the shape of what a running backend reports about its seeded data: the logins and one row id per guarantee name. It has no Cypress dependency, so the Cypress support code and the Node-based Lighthouse runner can share the same types.

## Key elements
- `ScenarioAccount`: one seeded login.
  - `email` and `password` are the demo credentials. A deployment can override the passwords in its own `.env`.
  - `backupCodes?` holds single-use codes, published only for the two-factor persona.
  - `totpSecret?` is the base32 authenticator secret for a staff account. A staff role grants nothing without one, so the login asks for a code on top of the password. Shoppers don't have one.
- `ScenarioDescription`: the full answer.
  - `scenario` is the scenario name the backend gave, or `null` if nothing described itself.
  - `accounts` maps role name to `ScenarioAccount`.
  - `subjects` maps guarantee name to row id. It is empty for a scenario that promises nothing, such as `blank`.
- `E2ERole`: a union of the twelve seeded account names that a command can target.
  - Core roles: `admin`, `user`, `editor`, `moderator`.
  - Personas, each a customer in one state: `unverified`, `twoFactor` (email 2FA with known backup codes), `pendingEmail`, `banned` (login refused), `secondUser` (verified customer with an address book).
  - Staff: `manager` and `support` (shop roles), and `operator` (platform role only, with no shop membership).

## Relationships
The file is types only and contains no runtime code.
- `tests/support/e2e/scenario.ts` loads it for the Cypress side.
- `scripts/lighthouse/` reads the backend's `GET /__test/scenario` endpoint, according to the module docblock. `collect.ts` and `run.ts` are graph neighbors there, as is `tests/support/lighthouse/case.ts`.
- Other E2E support files (`commands.ts`, `fixtures.ts`, `harness.ts`, `role-sweep.ts`, `a11y-sweep.ts`, `visual-sweep.ts`, `action-table.ts`) and the `op19-only-a-role-manager-hands-out-roles.cy.ts` journey spec are linked in the dependency graph. The file content doesn't show how each one uses it.

## Notes
- Every backend that can pair with this repo is expected to seed all twelve `E2ERole` accounts.
- Keep this module free of Cypress imports. The Node Lighthouse runner depends on that.
