---
source: src/modules/site/index.ts
source_sha256: 88a727f08953857c8db8466b01a295b2f69fe414277069df228ad9cfa5200ad7
context_sha256: 3ce0749af54f7db52d1cf93dd236f7008ad7a865a8c0409c39de02bbdc425fdd
generated_at: 2026-12-14T11:09:30.773599+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/index.ts

## Purpose
Public barrel for the `site` module. It lists everything the module exposes for sibling modules to import, so siblings go through this entry point instead of reaching into the module's internals.

## Key elements
- `BrowserStorageTable`: re-export of the default export of `src/modules/site/components/BrowserStorageTable.vue`.
- `FooterOperator`: re-export of the default export of `src/modules/site/components/FooterOperator.vue`.
- `OperatorIdentityBlock`: re-export of the default export of `src/modules/site/components/OperatorIdentityBlock.vue`.

## Relationships
- Each of the three neighbor `.vue` components is re-exported here under its component name. The barrel contains no logic of its own.

## Notes
- Unused exports are allowed on purpose. An export nobody imports yet costs nothing, and a missing one makes the next author copy the logic.
- Never published through this barrel: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also left out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets.
- The governing rule is documented in `docs/understand/strategic-ddd.md` §5.
