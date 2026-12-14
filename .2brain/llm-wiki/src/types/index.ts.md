---
source: src/types/index.ts
generated_at: 2026-12-14T08:29:11.943174+00:00
model: claude-code:claude-sonnet-5-5
---

# src/types/index.ts

## Purpose
A barrel file that exposes the app's generated types, both the REST client's and the AsyncAPI feed's, behind a single import path, `@/types`. It owns no types itself. View-only types that belong to one module (`realtime`, `webhooks`) live in that module's own `types.ts`.

## Key elements
- `export type * from '@api'`: re-exports the Orval-generated REST types, type-only.
- `export * from '../../contracts/asyncapi.generated'`: re-exports the generated AsyncAPI types.

## Relationships
No graph neighbors are listed. The file only re-exports from two generated sources:
- `@api`, the Orval-generated REST package.
- `contracts/asyncapi.generated.ts`, which sits next to the REST client's output.

## Notes
- The REST re-export is type-only on purpose. `@api` also exports the runtime client and some runtime enum constants. A `.vue` file importing those through this barrel would get around the `@api` import ban that `eslint.config.ts` enforces on components.
- Runtime enums that a template needs live in each module's own `<module>/enums.ts`.
- Both sources are codegen output that the repo commits, so don't edit them by hand. `npm run gen:asyncapi` writes the AsyncAPI file from `asyncapi.yaml`.
- The AsyncAPI generator is the same one the paired backend uses, but with a different input. The queue channels stay in the backend.
- The AsyncAPI re-export is a plain `export *`, not type-only. Any runtime exports in that generated file would pass through this barrel.
