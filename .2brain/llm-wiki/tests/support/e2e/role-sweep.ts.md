---
source: tests/support/e2e/role-sweep.ts
source_sha256: 07a51fc9ae560ed4f460de45868bfd23ede2b54ad947426d2915c974a5d08259
context_sha256: ea38a664773bd61d325ef3ff9dc0ad64f3bc1cab697fdd6bce2eed46d82667d8
generated_at: 2026-12-29T06:17:44.335868+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/role-sweep.ts

## Purpose
Provides a reusable Cypress helper, `sweepRoles`, that walks a module's pages once per staff persona. For each page it checks that the role gets exactly the page, the admin-menu link and the buttons its permission rules allow. It lives in shared support code, and each module passes its own cases. This avoids a central matrix that would go stale when a module is removed.

## Key elements
- **`sweepRoles(label, cases, personas?)`**: declares a `describe("roles — <label>")` with one `it` per persona. Each `it` restores state, signs in with `cy.loginAsFast`, and installs a passive intercept on `apiUrl/**` that records 401/403 responses. It then fetches the persona's abilities and walks every case. It runs only in the `jwt` session mode, via `skipUnlessSessionMode`.
- **`SWEEP_PERSONAS`**: the default personas: `user`, `editor`, `moderator`, `manager`, `support`, `operator`, `admin`.
- **`RoleSweepCase`**: one page, with these fields:
  - `name`
  - `route`: a string, or a function returning a chainable path
  - optional `can: [action, subject]`
  - optional `menuHref`
  - `pageRoot` selector
  - optional `buttons`
- **`RoleSweepButton`**: a `selector` plus the `can: [action, subject]` it is gated on.
- **`evaluatorOf` / `abilityOf`** (internal): call `GET /account` as the persona and unpack the packed CASL rules for the `tenant` and `platform` scopes with `unpackRules` and `createMongoAbility`. The resulting `can` returns true if either scope grants the permission, which mirrors `session.can`.
- **`walkCases`**: resolves each route, then calls `expectAllowed` if the case has no `can` or the evaluator grants it. Otherwise it calls `expectRefused`.
- **`expectAllowed`**:
  - visits the path and asserts `pageRoot` exists and the pathname is unchanged
  - waits for `cy.settleNetwork()`
  - asserts that no 401/403 was collected
  - asserts the menu link is present
  - checks the buttons
- **`expectRefused`**: calls `isTurnedBack(path)` and asserts the menu link is absent.
- **`expectButtons`**: asserts each button's selector is present iff the persona `can` the permission.
- **`menuHas`**: reads `adminMenuLinks()` only if `[data-test=admin-menu]` exists. Otherwise it treats the menu as empty, as for the customer.

## Relationships
- Called by the per-module specs `roles.cy.ts` in `api-keys`, `locales`, `notes`, `observability`, `personal-tokens`, `users` and `webhooks`. Each passes its own `RoleSweepCase` list.
- `harness.ts` supplies `skipUnlessSessionMode`.
- `steps.ts` supplies `adminMenuLinks` and `isTurnedBack`.
- `scenario-description.ts` supplies the `E2ERole` type.
- It relies on custom Cypress commands defined elsewhere: `cy.apiAs`, `cy.restore`, `cy.loginAsFast`, `cy.settleNetwork` and `cy.env`.

## Notes
- Expected outcomes are derived from the persona's real `/account` abilities, never hand-typed. This also checks that the seeded persona, packed rules, `implies:` and both scopes reach the browser intact.
- A case with no `can` is treated as open to everyone, the customer included. Every persona must load it with no 401/403. This catches a route `meta.can` that disagrees with the API door the page calls.
- Only `session.can`-gated buttons are covered. `actions.*`-gated buttons are left to journey specs.
- The 401/403 intercept only listens and never stubs responses.
- The doc comment says the customer is turned back, but the default `SWEEP_PERSONAS` array has no customer entry. A caller would have to pass one in `personas` explicitly.
