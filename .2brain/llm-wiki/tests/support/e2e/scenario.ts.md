---
source: tests/support/e2e/scenario.ts
generated_at: 2026-12-14T08:49:15.942007+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/scenario.ts

## Purpose
Gives Cypress E2E tests access to what the running backend says it seeded: account logins, an optional admin key, and one row id per named guarantee (e.g. `order.paid`, `product.rich`). Specs ask for a name instead of hard-coding backend-specific ids or passwords. The description is loaded from the backend and held in module state so it can be read synchronously.

## Key elements
- `current` (module-private): the cached `ScenarioDescription`. It defaults to an empty "nothing described" value (`scenario: null`, no accounts, no subjects).
- `fetchScenario()` (private): reads the description from the active profile's source. Under the live profile it runs the `readScenarioFile` task, and a missing file becomes the empty description. Otherwise it requests `GET {apiUrl}/__test/scenario`. The profile and URL come from `cy.env(['liveProfile', 'apiUrl'])`.
- `loadScenario()` (exported): fetches the description, stores it in `current` and returns it.
- `seedAccount(role)` (exported): synchronously returns the `ScenarioAccount` for an `E2ERole`. It throws an error listing the accounts the backend does describe. The message points at `LIVE_RESET_COMMAND` for the live profile.
- `adminKeyFor(role)` (exported): returns `current.adminKey`. It throws for any role other than `admin`, and throws when no key was published (the message mentions `NODE_ADMIN_KEY` and `LIVE_RESET_COMMAND`).
- `cy.subjectId(name)` (custom command): yields the row id published under `name`. It throws listing every available name if the name is missing. It is named `subjectId` because `subject` is reserved by Cypress.
- `cy.accountOf(role)` (custom command): yields `seedAccount(role)`, evaluated when the command runs rather than when it is queued.
- `declare global` block: adds both commands to Cypress's `Chainable` interface.
- A top-level `before()` hook calls `loadScenario()` once per spec file.

## Relationships
- `tests/support/scenario-description.ts`: source of the `E2ERole`, `ScenarioAccount` and `ScenarioDescription` types that define the backend contract.
- `tests/support/e2e/commands.ts`: the file's comments say `loadScenario()` is re-called from `cy.restore()` (a different scenario promises different rows), and that this file follows the same load-ahead-of-time pattern `commands.ts` uses for `__APP_CONFIG`.
- `tests/support/e2e/e2e.ts` and `tests/support/e2e/fixtures.ts`: support-layer neighbors in the dependency graph. The file's content shows no direct interaction with them beyond sharing the support-file setup.
- `src/modules/admin-key/tests/e2e/admin-key.cy.ts`: a spec that falls under the "admin key sign-in" use case. It is the likely consumer of `adminKeyFor` and the commands, but the file does not name it.

## Notes
- **Specs should not import this module.** A spec that imports it gets its own copy of `current`, loaded once and never refreshed by `cy.restore()`, and the import also re-registers `subjectId` against that stale copy. Account logins are stable, but `order.*` ids change after every live reset. Specs should use `cy.accountOf()` and `cy.subjectId()` instead.
- `seedAccount` and `adminKeyFor` are synchronous, so they only work after the `before` hook (or a `restore`) has loaded the description.
- Under the live profile, the description exists only if `LIVE_RESET_COMMAND` ran a reset that wrote the file. Without it, lookups fail with explanatory errors rather than returning empty values.
- Subject names are not checked by TypeScript, because the list belongs to the backend. A mistyped name fails at runtime.
