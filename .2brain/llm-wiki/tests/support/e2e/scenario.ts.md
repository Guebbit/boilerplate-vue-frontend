---
source: tests/support/e2e/scenario.ts
source_sha256: e1d2f7811770bfaaf81440439a946476d6a025a0e184e0b425d1fa7244e24fc4
context_sha256: 9cf6ce8828e68ca0f9b3b85b8922abab94998bc9e7e4a79489f2a6622a434d63
generated_at: 2026-12-19T04:35:23.295582+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/scenario.ts

## Purpose
Gives Cypress specs a way to learn what the running backend actually seeded: the login accounts, the admin key, and one row id per named guarantee (e.g. `order.paid`, `product.rich`). Specs ask for rows by published name instead of hard-coding backend-specific ids. It is also the only way to reach an order, because the paired backend mints order ids when it builds the shop.

## Key elements
- `loadScenario()` fetches the description, stores it on `globalThis.e2eScenario`, and returns it.
  - Demo profile: `GET {apiUrl}/__test/scenario`.
  - Live profile: the `readScenarioFile` task. This is the file `LIVE_RESET_COMMAND` wrote. If the file is absent, it falls back to an empty description.
- `currentScenario()` (internal) reads `globalThis.e2eScenario`, or an empty `{ scenario: null, accounts: {}, subjects: {} }` if none is loaded.
- `seedAccount(role)` is a synchronous lookup of one account's credentials. It throws, listing the available roles, if the backend describes no such account.
- `adminKeyFor(role)` is a synchronous lookup of the published `adminKey`. It only accepts `'admin'` and throws for other roles or if no key was published.
- Custom Cypress commands, registered with `Cypress.Commands.add` and typed through `declare global`:
  - `cy.subjectId(name)` yields the id published under `name`. It throws, listing the offered names, if the name is missing.
  - `cy.accountOf(role)` is the command form of `seedAccount`.
  - `cy.adminKeyOf(role)` is the command form of `adminKeyFor`.
- A root `before()` hook calls `loadScenario()` once per spec file.
- `declare global` also types `var e2eScenario`.

## Relationships
- `tests/support/scenario-description.ts` supplies the `E2ERole`, `ScenarioAccount` and `ScenarioDescription` types, which define the shape of the data this file fetches and serves.
- `commands.ts`, `e2e.ts` and `fixtures.ts` are neighbors in the same support folder. The file text shows no direct calls to them. It only notes that specs should not import this file directly.

## Notes
- The description is held on `globalThis` rather than in a module variable. Cypress bundles the support file and each spec separately, so a module variable would be duplicated per bundle, and a restore would refresh only its own copy.
- `seedAccount` and `adminKeyFor` are synchronous because specs call them inline, for example when typing into login forms. This is why the description is loaded in a `before` hook.
- Specs should use `cy.accountOf` and `cy.adminKeyOf` and import nothing from this file. Importing it would duplicate the command registrations.
- `subjectId` is a command, not a plain function, because subjects change mid-spec when a different scenario is restored (for example `cy.restore('blank')`), while accounts do not. It is not named `subject` because Cypress reserves that name.
- A mistyped subject name fails at runtime, not at `tsc`, because the name list comes from the backend.
- Under the live profile, a checkout with no `LIVE_RESET_COMMAND` never gets a description, and the error messages say so.
