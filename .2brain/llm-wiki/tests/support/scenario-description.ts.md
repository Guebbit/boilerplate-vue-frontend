---
source: tests/support/scenario-description.ts
source_sha256: e4d227aab4ef10fcf8e64c5294fa9b1a320e021049d0b51e9ab446f0e99f2655
context_sha256: 442168ac011d3382886bcdb6bb611f70860244b393c2f8470ca82ff009bbcab9
generated_at: 2026-12-15T05:25:57.880742+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/scenario-description.ts

## Purpose
Defines the shape of what a running backend reports it has seeded: the logins and one row id per guarantee name. It has no Cypress dependency. The Cypress support code and the Node Lighthouse runner can therefore share one set of types. The module contains only types and has no runtime logic.

## Key elements
- `ScenarioAccount`: one seeded login.
  - `email` and `password` are required. The passwords are the demo ones, and a deployment can override them in its own `.env`.
  - `backupCodes?` holds single-use backup codes. They are published only for the two-factor persona.
  - `totpSecret?` is the base32 secret of the authenticator app a staff account is armed with. A staff role grants nothing without one, so staff logins ask for a code on top of the password. Shoppers don't have it.
- `ScenarioDescription`: the full response.
  - `scenario` is the scenario name the backend gave, or `null` if nothing described itself.
  - `accounts` maps role name to `ScenarioAccount`. It is empty when the backend's only sign-in is the admin key.
  - `adminKey?` is the shared admin key, present when the backend signs in with one (the "empty tier").
  - `subjects` maps guarantee name to row id. It is empty for a scenario that promises nothing, such as `blank`.
- `E2ERole`: a union of the twelve seeded accounts a command can mean.
  - Roles: `admin`, `user`, `editor`, `moderator`.
  - Customer personas: `unverified`, `twoFactor`, `pendingEmail`, `banned`, `secondUser`.
  - Staff: `manager`, `support`, `operator`. `operator` has the platform role only and no shop membership.

## Relationships
The header comment names two consumers: the Cypress support, which loads this module, and the Node Lighthouse runner in `scripts/lighthouse/`, which reads `GET /__test/scenario`. Those two are the only consumers the file itself documents. The graph neighbors are the Lighthouse scripts (`scripts/lighthouse/collect.ts`, `scripts/lighthouse/run.ts`), the e2e helpers (`tests/support/e2e/a11y-sweep.ts`, `action-table.ts`, `commands.ts`, `fixtures.ts`, `harness.ts`, `visual-sweep.ts`) and `tests/support/lighthouse/case.ts`. They depend on this module's types. The file doesn't say which types each one uses.

## Notes
- Every backend that can pair with this repo is documented as seeding all twelve `E2ERole` accounts. The `accounts` record is keyed by plain role name strings, not by `E2ERole`.
- `accounts` and `subjects` can legitimately be empty, so consumers shouldn't assume specific keys are present.
- The file must stay Cypress-free so the Node Lighthouse runner can import it.
