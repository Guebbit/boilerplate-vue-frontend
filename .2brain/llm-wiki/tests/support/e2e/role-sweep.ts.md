---
source: tests/support/e2e/role-sweep.ts
source_sha256: 07a51fc9ae560ed4f460de45868bfd23ede2b54ad947426d2915c974a5d08259
context_sha256: 6a9e11fffe0b36088cec6fe050d37048891aab76e116a10d58fa014d1e2b549a
generated_at: 2026-12-14T11:59:14.683414+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/role-sweep.ts

## Purpose
A Cypress helper that walks a module's pages once per staff persona and checks that each role gets exactly the page, administration-menu link and buttons its permissions allow. It exists so each module can own its own role spec (it names no domain). A central matrix would go stale or be deleted as modules come and go.

## Key elements
- `sweepRoles(label, cases, personas = SWEEP_PERSONAS)`: the entry point. It declares a `describe` with one `it` per persona. Each `it` restores state, signs in as the persona, installs a listening intercept on the API origin that records 401/403 responses, builds the persona's evaluator, then walks every case.
- `SWEEP_PERSONAS`: the default personas: `user`, `editor`, `moderator`, `manager`, `support`, `operator`, `admin`.
- `RoleSweepCase`: a page under test. Fields:
  - `name`
  - `route`, either a string or a function returning a chainable
  - optional `can` as `[action, subject]`
  - optional `menuHref`
  - `pageRoot` selector
  - optional `buttons`
- `RoleSweepButton`: a `{ selector, can }` pair for a control whose presence follows one permission.
- `evaluatorOf(persona)` (internal): requests `GET /account` as the persona, unpacks the `abilities.tenant` and `abilities.platform` packed CASL rules, and answers `can` as true if either scope grants it. This mirrors `session.can`.
- `walkCases` (internal): resolves each route, then calls `expectAllowed` if the case has no `can` or the evaluator grants it, and `expectRefused` otherwise.
- `expectAllowed` (internal): visits the page and checks all of these:
  - `pageRoot` exists.
  - The pathname is unchanged.
  - The network settles.
  - No 401/403 came from the API while loading.
  - The menu link is present, if `menuHref` is set.
  - The buttons match the permissions.
- `expectRefused` (internal): asserts the visitor was turned back with `isTurnedBack`, and that the menu link is absent.
- `menuHas` and `expectButtons` (internal): check menu link presence and button presence against the evaluator.

## Relationships
- The per-module specs `src/modules/api-keys/tests/e2e/roles.cy.ts`, `src/modules/locales/tests/e2e/roles.cy.ts`, `src/modules/notes/tests/e2e/roles.cy.ts`, `src/modules/observability/tests/e2e/roles.cy.ts`, `src/modules/users/tests/e2e/roles.cy.ts` and `src/modules/webhooks/tests/e2e/roles.cy.ts` call `sweepRoles` with their own cases.
- `tests/support/e2e/harness.ts` provides `skipUnlessSessionMode`, used to run only the `jwt` leg.
- `tests/support/e2e/steps.ts` provides `adminMenuLinks` and `isTurnedBack`.
- `tests/support/scenario-description.ts` provides the `E2ERole` type for personas.

## Notes
- Expected results are derived from each persona's real `/account` abilities and never hard-coded. This also checks that the seeded persona, the packed rules, `implies:` and both scopes reach the browser intact.
- A case with no `can` is treated as open to every persona, the customer included. Each persona must load it with no 401/403.
- A route `meta.can` that disagrees with the API door its page calls shows up as a 401/403 failure. The file says only this sweep catches that.
- Only `session.can`-gated buttons are checked. `actions.*`-gated ones belong to journeys.
- It runs only in `jwt` session mode, because the cookie leg would repeat the same walk.
- The doc comment calls `SWEEP_PERSONAS` staff personas plus the customer, but the array lists only the staff roles. The customer is not in it.
- The refusal intercept only listens and lets every request continue.
- The file depends on custom Cypress commands (`cy.apiAs`, `cy.restore`, `cy.loginAsFast`, `cy.settleNetwork`) defined elsewhere, and on `cy.env(['apiUrl'])`.
