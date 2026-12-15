---
source: tests/support/e2e/scenario.ts
generated_at: 2026-12-14T11:59:33.260835+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/scenario.ts

## Purpose
Cypress support module that loads the backend's self-description (seeded account logins and named row ids) and exposes it to specs. Specs run against whichever backend the profile supplies, and ids are backend-private. Specs therefore ask for a guarantee name such as `order.paid` or `product.rich` and don't hard-code ids or passwords.

## Key elements
- `loadScenario()` re-fetches the description, stores it in the module-level `current`, and returns it. `cy.restore()` calls it, and the `before` hook calls it once per spec file.
- `seedAccount(role)` is a synchronous lookup of a `ScenarioAccount` for an `E2ERole`. It throws an `Error` that lists the accounts the backend does describe. Under the live profile the message also hints at setting `LIVE_RESET_COMMAND`.
- `cy.subjectId(name)` is a custom command that yields the id the backend promises under `name`. If the name is missing, it throws and lists every offered name. A mistyped name therefore fails at runtime, not at `tsc`.
- `cy.accountOf(role)` is a custom command form of `seedAccount`. It reads the account when the command runs, after the test's reset.
- `fetchScenario` (internal) picks the source by the `liveProfile` and `apiUrl` Cypress env values:
  - **live:** the `readScenarioFile` task, which reads the file written by `LIVE_RESET_COMMAND`. It falls back to an empty description if the file is absent.
  - **demo:** `GET {apiUrl}/__test/scenario`.
- `NOTHING_DESCRIBED` is the empty description `{ scenario: null, accounts: {}, subjects: {} }`.
- A `declare global` block adds `subjectId` and `accountOf` to `Cypress.Chainable`.
- A top-level `before()` hook calls `loadScenario()`.

## Relationships
- It imports the types `E2ERole`, `ScenarioAccount` and `ScenarioDescription` from `tests/support/scenario-description.ts`, which holds the shared contract.
- The file's comments say `loadScenario` is called by `cy.restore()` and compare its arrangement to how `commands.ts` handles `__APP_CONFIG`. `tests/support/e2e/commands.ts` is a neighbor in the same support directory.
- The account, observability and locale specs listed as neighbors (for example `profile.cy.ts`, `two-factor.cy.ts`, `consultations.cy.ts`, `locale.cy.ts`) sit downstream of this support module.
- `tests/support/e2e/e2e.ts` and `fixtures.ts` sit in the same support directory. The file doesn't say how they wire it in.

## Notes
- `current` is module state because `seedAccount()` is called synchronously from spec lines that type into login forms, and Cypress has no synchronous way to fetch anything.
- **Specs should not import this file.** An import gives the spec its own copy of the description. That copy is loaded once and never refreshed by `cy.restore()`. It is harmless for account logins but stale for `order.*` ids, which change after every live reset. Importing also re-registers `subjectId` against the stale copy. Specs should use `cy.accountOf` instead.
- `subjectId` is a command, unlike `seedAccount`, because subjects change with `cy.restore('blank')` mid-spec while accounts do not. It is named `subjectId` because Cypress reserves `subject`.
- Passwords come from the backend rather than a literal, since they can be overridden per deployment (`NODE_SEED_*_PASSWORD`).
- A live checkout that never runs a reset has no description, and the lookups say so when they throw.
