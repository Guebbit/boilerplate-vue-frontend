---
source: src/modules/api-keys/index.ts
source_sha256: f0f7c133183686d4ae6337f7b35b0907043a10fd3f48dcd0d9385b0b47df7f89
context_sha256: 6f31f3707d3861627d53c348ce3964da719e7209a357c58be6c308e9be644160
generated_at: 2026-12-14T10:38:17.367503+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/index.ts

## Purpose
Public barrel for the `api-keys` module. It defines what sibling modules may import from this module by re-exporting selected submodules, so consumers go through one entry point instead of reaching into internals.

## Key elements
- `export * from './enums'`: re-exports everything from the module's enums.
- `export * from './store'`: re-exports everything from the module's store.

## Relationships
- `src/modules/api-keys/enums.ts`: all of its exports become part of the public surface.
- `src/modules/api-keys/store.ts`: all of its exports become part of the public surface.

## Notes
- Unused exports are allowed on purpose. An export nobody imports yet costs nothing, and a missing one makes the next author copy the logic.
- These are deliberately not published through the barrel: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also left out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets.
- The rule behind this is documented in `docs/understand/strategic-ddd.md` §5.
