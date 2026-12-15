---
source: src/modules/locales/tests/e2e/roles.cy.ts
source_sha256: 007420fe357b1b4463d69d63b68d5947522b7925e21544630f890251fde35ecb
context_sha256: d3b9fdbd1aaf4586ad3d85087598aa4466738aa4261861580ddc6cf9e8ae15e2
generated_at: 2026-12-14T10:46:16.088967+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/e2e/roles.cy.ts

## Purpose
Cypress e2e spec that checks who may open the language (locales) pages. For each persona, the browser's behavior must agree with that persona's own permission rules. It is co-located with the locales module so deleting the module also deletes its sweep. This file holds only the case list. The sweep logic lives in the helper.

## Key elements
- `sweepRoles('locales', [...])`: the single call in the file. It registers the locales module's role-access cases with the shared helper.
- Case list, one entry per page:
  - `languages`: route `/en/locales`, permission `['update', 'Locale']`, `menuHref: '/en/locales'`, page root `#locales-list-page`.
  - `dictionary`: route `/en/locales/dictionary`, permission `['update', 'Locale']`, page root `#locales-dictionary-page`.
  - `entries of a language`: route `/en/locales/en`, permission `['update', 'Locale']`, page root `#locale-entries-page`.
  - `entity translations`: the route is a function. It calls `cy.createNote()` and returns `/en/locales/translations/note/${id}`. Permission is `['read', 'Translation']`, page root `#entity-translations-page`.

## Relationships
- Imports `sweepRoles` from `tests/support/e2e/role-sweep.ts`, which runs the per-persona checks. This file only supplies the module name (`'locales'`) and the case definitions.

## Notes
- Each case has a `name`, a `route` (a string, or a function that creates data via Cypress and returns the path), a `can` tuple (action, subject), and a `pageRoot` selector. Only the first case sets `menuHref`.
- The `entity translations` case needs a freshly created note, so its URL is built at run time.
- The comments describe `can` as each persona's own rules. The case list does not say how the helper interprets `can`, `menuHref` or `pageRoot`, so check `role-sweep.ts` for that.
