---
source: src/modules/users/tests/e2e/roles.cy.ts
source_sha256: 256a34a73fc438b89c795a8d35d332a459f1ec7f2cdae45e506ff40e3af0e641
context_sha256: d3b9fdbd1aaf4586ad3d85087598aa4466738aa4261861580ddc6cf9e8ae15e2
generated_at: 2026-12-14T11:14:14.071506+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/e2e/roles.cy.ts

## Purpose
Cypress e2e spec that checks who may open the people (users) pages. For each page listed, every persona visits it, and the browser's behavior must match what that persona's own permission rules say. It lives inside the users module so that deleting the module also deletes its sweep.

## Key elements
- `sweepRoles('users', [...])`: the only call in the file. It is imported from the shared helper and receives the module key `'users'` and a list of cases.
- Case fields used:
  - `name`: label for the case.
  - `route`: a path string, or a function returning a Cypress chain that resolves to a path.
  - `can`: a `[action, subject]` permission pair checked against each persona.
  - `pageRoot`: a selector for the element that shows the page rendered.
  - `menuHref` (optional): a menu link href.
- Cases:
  - **users list**: `/en/users`, needs `read User`, root `#users-list-page`, menu href `/en/users`.
  - **a user page**: `/en/users/{id}`, needs `read User`, root `h1`.
  - **user create**: `/en/users/create`, needs `create User`, root `#user-create-page`.
  - **user edit**: `/en/users/{id}/edit`, needs `update User`, root `#user-edit-page`.

## Relationships
- Depends on `tests/support/e2e/role-sweep.ts`, which supplies `sweepRoles`. The helper holds the sweep logic and this file supplies only the case list.

## Notes
- Routes are hard-coded under the `/en` locale.
- The dynamic routes (`a user page`, `user edit`) call `cy.accountInRole('unverified')` and use the returned `id` to build the URL. This is a custom Cypress command not defined in this file.
- The "a user page" case uses the generic `h1` as its page root, since it has no dedicated id selector.
- Only `menuHref` on the list case suggests a menu-link check. The other cases omit it.
- The relative import path climbs five levels (`../../../../../`) up to the repo root.
