---
source: tests/support/e2e/scenario.ts
source_sha256: 5120ff446ee1e5cf11843dbbad6443d0215dcf682387869a961cf9aa7e3366d9
context_sha256: 097b8c249d3ac3f5af17b67b432e403c5cfde636d513974df9fd944e2dc9325f
generated_at: 2026-12-24T23:47:51.824557+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/scenario.ts

## Purpose
Gives Cypress specs access to what the running backend says it seeded: the login accounts and a named id for each guaranteed row. Specs ask for rows by guarantee name (e.g. `order.paid`, `product.rich`) rather than hard-coding ids, because ids are backend-private. Seeded passwords can also be overridden per deployment, so credentials are read from the backend instead of copied into this repo.

## Key elements
- `loadScenario()` re-fetches the `ScenarioDescription`, stores it on `globalThis.e2eScenario`, and returns it. Used by the `before` hook and documented as being called on restore.
- `fetchScenario()` (internal) picks the source by profile:
  - **demo:** `GET {apiUrl}/__test/scenario`.
  - **live:** the `readScenarioFile` Cypress task, which reads the file `LIVE_RESET_COMMAND` wrote. If no file exists, it falls back to an empty description.
- `currentScenario()` (internal) reads `globalThis.e2eScenario`, or an empty `NOTHING_DESCRIBED` (`scenario: null`, no accounts, no subjects) if nothing is loaded.
- `seedAccount(role)` is a synchronous lookup of a `ScenarioAccount` by `E2ERole`. It throws an `Error` listing the roles the backend does describe. If none are described, the message points at setting `LIVE_RESET_COMMAND`.
- The `subjectId` custom command (`Chainable.subjectId(name)`) yields the id published under `name`. It throws, listing every offered name, if the backend has no such row. It is a command because subjects change after a `blank` restore mid-spec.
- The `accountOf` custom command (`Chainable.accountOf(role)`) is the command form of `seedAccount`. It is evaluated when the command runs, which is after the test's reset.
- `before()` hook calls `loadScenario()` once per spec file.
- `declare global` adds the `e2eScenario` global and the `subjectId` and `accountOf` types to `Cypress.Chainable`.

## Relationships
- Imports the types `E2ERole`, `ScenarioAccount` and `ScenarioDescription` from `tests/support/scenario-description.ts`, the shared contract.
- It is part of the support layer next to `commands.ts`, `e2e.ts` and `fixtures.ts`. The restore command is documented as calling `loadScenario()`, and the `readScenarioFile` task is supplied by the Cypress setup.
- The account specs (`a11y`, `keyboard`, `password-reset`, `profile`, `two-factor`, and the visual spec), `consultations.cy.ts` and `locale.cy.ts` are neighbors. Those that use credentials or row ids get them through `seedAccount` and the `accountOf` and `subjectId` commands.

## Notes
- The description lives on `globalThis` rather than in a module variable. Cypress bundles the support file and each spec separately, so a module variable would exist once per bundle, and a restore would refresh only its own copy.
- Specs should use the `accountOf` command and import nothing from this file. Importing it duplicates the command registrations.
- `subjectId` is not called `subject` because Cypress reserves that name for its own chain state.
- A mistyped subject name fails at runtime, not at `tsc`, because the list of names comes from the backend.
