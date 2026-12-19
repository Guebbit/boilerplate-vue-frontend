---
source: tests/support/e2e/scenario.ts
generated_at: 2026-12-19T06:30:43.022895+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/scenario.ts

## Purpose
Gives Cypress specs access to what the running backend says it seeded: the login accounts and one row id per named guarantee (e.g. `order.paid`, `product.rich`). Specs ask for a name instead of hard-coding backend-specific ids or passwords. The description comes from one of two places. The demo profile uses `GET /__test/scenario`. The live profile uses a file written by `LIVE_RESET_COMMAND`.

## Key elements
- `loadScenario()` re-fetches the description and stores it on `globalThis.e2eScenario`. `cy.restore()` calls it, and so does the `before` hook.
- `seedAccount(role)` is a synchronous lookup of a `ScenarioAccount` by `E2ERole`. It throws an `Error` listing the available accounts when the role isn't described. Under the live profile with no description, the message tells you to set `LIVE_RESET_COMMAND`.
- `cy.subjectId(name)` is a custom command that yields the id published under a guarantee name. It throws and lists the offered names if the name is missing. It is a command rather than a function because subjects change after `cy.restore('blank')`.
- `cy.accountOf(role)` is the command form of `seedAccount`. It reads the account when the command runs, which is after the test's reset.
- `fetchScenario` (internal) branches on the `liveProfile` and `apiUrl` Cypress env values. Live reads the `readScenarioFile` task, and an absent file becomes an empty description. Demo makes an HTTP request.
- `currentScenario` (internal) returns `globalThis.e2eScenario`, or an empty `{ scenario: null, accounts: {}, subjects: {} }` fallback.
- A global `before` hook calls `loadScenario()` once per spec file.
- `declare global` adds `e2eScenario` and the `subjectId` and `accountOf` types to `Cypress.Chainable`.

## Relationships
- It imports the types `E2ERole`, `ScenarioAccount` and `ScenarioDescription` from `tests/support/scenario-description.ts`, which defines the shared contract.
- The spec files in the graph (`src/modules/account/tests/e2e/a11y.cy.ts`, `account.visual.cy.ts`, `keyboard.cy.ts`, `password-reset.cy.ts`, `profile.cy.ts`, `two-factor.cy.ts`, `src/modules/observability/tests/e2e/consultations.cy.ts` and `tests/e2e/specs/locale.cy.ts`) are its neighbors. They are expected to use the commands and helpers it provides. That use isn't visible in this file.
- It sits beside `commands.ts`, `e2e.ts` and `fixtures.ts` in `tests/support/e2e/`. The file's text says `cy.restore()` calls `loadScenario`. The `readScenarioFile` task is also referenced but not defined here.

## Notes
- The description is stored on `globalThis` because Cypress bundles the support file and each spec separately. A module-level variable would give each bundle its own copy, and a restore would only refresh one of them.
- Specs should use the `cy.accountOf` command and should not import this file. Importing it registers the commands twice.
- A mistyped subject name fails at runtime, not at type-check time, because the list of names comes from the backend.
- A live checkout that never runs a reset has no description. This is treated as a normal state, not a failure, until something asks for an account or subject.
- The command is named `subjectId` because Cypress reserves `subject`.
