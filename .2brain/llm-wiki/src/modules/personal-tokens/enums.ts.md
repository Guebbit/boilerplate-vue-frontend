---
source: src/modules/personal-tokens/enums.ts
source_sha256: 6324e855629f8d9a547f55c76628fb5f8f29a6a0da4af6fb4f9d331d5e4f0905
context_sha256: 3d8bfb836a3e35136c6fd62d414ec03941e69dd2be278bfbd8795c2dd1b49806
generated_at: 2026-12-29T06:08:21.163107+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/enums.ts

## Purpose
Re-exports the runtime enum constants from the generated API (`@api`) that the personal-tokens module's templates need to branch on. A `.vue` file may not import `@api` directly, so the enums are routed through this file. The module header comment says they are re-exported one at a time, and that the module barrel publishes them so siblings read them from `@/modules/personal-tokens`.

## Key elements
- `PersonalTokenSortItem`: re-exported from `@api`. The header comment describes it as the lists' sort enum.

## Relationships
- `src/modules/personal-tokens/index.ts`: the barrel, which publishes the enums from this file.
- `src/modules/personal-tokens/components/PersonalTokensTable.vue`: related to this file in the dependency graph. It is a `.vue` component, so it gets the enum through the module rather than importing `@api` itself.

## Notes
- The file contains no logic. Each new enum has to be added as its own explicit re-export.
