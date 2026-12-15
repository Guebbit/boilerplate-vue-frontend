---
source: tests/support/e2e/scenario.ts
source_sha256: 7e23eec5b7c90cc749969206eb114ab496d54136341b8b4bcccc4c2e1fe58312
context_sha256: 00ad0f06a2b1861c4c81ac7cf9314cf42ed0970fa43ce8d51ddee0b7fe561f17
generated_at: 2026-12-15T05:25:45.952702+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/scenario.ts

## Purpose
Gives Cypress E2E specs access to what the running backend says it seeded: account logins, an optional admin key, and a named row id for each guarantee (e.g. `order.paid`, `product.rich`). Ids are backend-private and format-free in the shared contract, so specs ask for a name and never hardcode an id. Order ids can only be reached this way.

## Key elements
- `current` (module-private): the held `ScenarioDescription`. It starts as an empty description (`NOTHING_DESCRIBED`). It is kept in a variable because `seedAccount()` is called synchronously and Cypress can't fetch synchronously.
- `fetchScenario` (module-private): picks the source by profile.
  - Live profile: reads the file through the `readScenarioFile` task. A missing file counts as an empty description, not a failure.
  - Demo profile: `GET {apiUrl}/__test/scenario`.
- `loadScenario()`: exported. Fetches the description and stores it in `current`. It is called by `cy.restore()` and by the `before` hook at the bottom.
- `seedAccount(role)`: exported, synchronous. Returns the `ScenarioAccount` for a role. It throws an error listing the roles the backend does describe, with a hint to set `LIVE_RESET_COMMAND` under the live profile.
- `adminKeyFor(role)`: exported, synchronous. Returns the admin key, and only `admin` is accepted. It throws for other roles or when no key was published.
- Custom commands, registered with `Cypress.Commands.add` and typed through a `declare global` augmentation of `Cypress.Chainable`:
  - `cy.subjectId(name)`: yields the id for a guarantee name. It throws and lists the available names when the name is missing. It is a command because subjects change after `cy.restore('blank')`. It is named `subjectId` because `subject` is reserved by Cypress.
  - `cy.accountOf(role)`: the command form of `seedAccount`, read when the command runs.
  - `cy.adminKeyOf(role)`: the command form of `adminKeyFor`, read when the command runs.
- `before(() => loadScenario())`: loads the description once per spec file.

## Relationships
- The comments say `commands.ts` uses the same load-ahead arrangement for `__APP_CONFIG`.
- Imports only types (`E2ERole`, `ScenarioAccount`, `ScenarioDescription`) from `../scenario-description`.
- Reads the `liveProfile` and `apiUrl` Cypress env values, and the `readScenarioFile` Cypress task.
- Its relationship to `e2e.ts` and `fixtures.ts` isn't visible in this file. The comments mention a support file that holds the copy of the description refreshed on restore.

## Notes
- Specs should use `cy.accountOf` and `cy.adminKeyOf` and should not import this module. An importing spec gets its own copy of the description, loaded once and never refreshed by a restore. Importing also re-registers `subjectId` against that stale copy. This matters because `order.*` ids change after every live reset.
- Under the live profile, no description exists until `LIVE_RESET_COMMAND` has run a reset. Before that, the helpers throw errors that say so.
- A mistyped subject name fails at runtime, not at `tsc`, because the list of names belongs to the backend.
