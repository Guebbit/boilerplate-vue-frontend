---
source: tests/support/scenario-description.ts
source_sha256: e4d227aab4ef10fcf8e64c5294fa9b1a320e021049d0b51e9ab446f0e99f2655
context_sha256: db682109d42e809a99fbbd1276934443439e4912d0ab5a592cf28ba014450f25
generated_at: 2026-12-19T04:35:35.056602+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/scenario-description.ts

## Purpose
Defines the Cypress-free types that describe what a running backend says it seeded: the logins and one row id per guarantee name. The Cypress support code (`tests/support/e2e/scenario.ts`) and the Node Lighthouse runner (`scripts/lighthouse/`, which reads `GET /__test/scenario`) share this one shape. The file contains types only and no runtime code.

## Key elements
- **`ScenarioAccount`**: one seeded login.
  - `email` and `password` are required. The passwords are the demo ones, and a deployment overrides them in its own `.env`.
  - `backupCodes?` holds single-use backup codes. They are published only for the two-factor persona.
  - `totpSecret?` is the base32 secret of the authenticator app a staff account is armed with. A staff role grants nothing without one, so the login asks for a code on top of the password. It is absent for a shopper.
- **`ScenarioDescription`**: the whole answer from the backend.
  - `scenario` is the loaded scenario's name, or `null` if nothing described itself.
  - `accounts` maps role name to `ScenarioAccount`. It is empty when the backend's only sign-in is the admin key.
  - `adminKey?` is the shared admin key, for backends that sign in with one (the empty tier).
  - `subjects` maps guarantee name to row id. It is empty for a scenario that promises nothing, like `blank`.
- **`E2ERole`**: a union of twelve seeded-account names.
  - Roles: `admin`, `user`, `editor`, `moderator`.
  - Personas, each a customer in one particular state: `unverified`, `twoFactor`, `pendingEmail`, `banned`, `secondUser`.
  - Staff: `manager`, `support`, `operator`. `operator` holds only the platform `operator` role and has no shop membership.

## Relationships
- `tests/support/e2e/scenario.ts` loads this module on the Cypress side, per the file's own docblock.
- `scripts/lighthouse/` (the neighbors `collect.ts` and `run.ts`) reads `GET /__test/scenario` on the Node side and uses this shape.
- The other neighbors (`a11y-sweep.ts`, `action-table.ts`, `commands.ts`, `fixtures.ts`, `harness.ts`, `visual-sweep.ts` under `tests/support/e2e/`, and `tests/support/lighthouse/case.ts`) are linked in the dependency graph. This file's content doesn't show how they use it.

## Notes
- Keep this file free of Cypress imports. It is shared with the plain Node Lighthouse scripts.
- The docblock says every backend that can pair with this repo seeds all twelve `E2ERole` accounts. A scenario's `accounts` record is nonetheless typed as a plain `Record<string, ScenarioAccount>`, so role keys aren't enforced by the type.
