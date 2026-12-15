---
source: src/modules/api-keys/tests/e2e/roles.cy.ts
source_sha256: 31f7139c6addc7e751e3aa881317864f4fe986f6668eaef691e5e064092f87db
context_sha256: d3b9fdbd1aaf4586ad3d85087598aa4466738aa4261861580ddc6cf9e8ae15e2
generated_at: 2026-12-14T10:40:19.318916+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/e2e/roles.cy.ts

## Purpose
Cypress e2e spec that checks who may open the API key pages. Every persona walks the listed pages and buttons, and the browser's behavior must match what that persona's own permission rules say. It is co-located with the `api-keys` module so that deleting the module also deletes its sweep.

## Key elements
- `sweepRoles('api-keys', [...])`: the only call in the file. It registers the role sweep for the `api-keys` module using a list of cases.
- Case `keys`: route `/en/api-keys`, permission `['read', 'ApiKey']`, menu link `/en/api-keys`, page root `#api-keys-list-page`.
- Case `key create`: route `/en/api-keys/create`, permission `['create', 'ApiKey']`, page root `#api-key-create-page`. It has no `menuHref`.

## Relationships
- Imports `sweepRoles` from `tests/support/e2e/role-sweep.ts`, which is the shared helper. This file only supplies the case list: `name`, `route`, `can`, optional `menuHref`, and `pageRoot`.

## Notes
- Each case's `can` tuple is an action and subject pair (`'read'`/`'create'` with `'ApiKey'`). Its use as the persona's expected access follows from the module doc comment, but the matching logic lives in the helper and is not visible here.
- Routes are hard-coded under the `/en/` locale prefix.
- To cover another API key page, add an entry to the array.
