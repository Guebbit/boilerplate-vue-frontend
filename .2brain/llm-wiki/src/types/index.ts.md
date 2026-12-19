---
source: src/types/index.ts
generated_at: 2026-12-19T06:23:49.295571+00:00
model: claude-code:claude-sonnet-5-5
---

# src/types/index.ts

## Purpose
A barrel file that exposes the app's generated types through one import path, `@/types`. It combines the Orval-generated REST client types with the generated AsyncAPI feed types. It owns no types itself.

## Key elements
- `export type * from '@api'`: re-exports only the types from the Orval-generated REST package. The export is type-only on purpose.
- `export * from '../../contracts/asyncapi.generated'`: re-exports everything from the generated AsyncAPI file.

## Relationships
The file has no graph neighbors, so the dependency graph shows nothing importing it and nothing it imports. Its only references are the two module specifiers it re-exports from:
- `@api`: the Orval-generated REST package. Only its types pass through this barrel. Its runtime client and enum constants do not.
- `../../contracts/asyncapi.generated`: the generated AsyncAPI file. It sits next to the REST client's output.

## Notes
- The REST re-export is type-only so a `.vue` file can't reach the runtime client or enums through `@/types`. That would get around the `@api` import ban that `eslint.config.ts` enforces on components.
- Runtime enums that a template needs live in each module's own `<module>/enums.ts`.
- Types that only one module uses, such as `realtime` and `webhooks`, live in that module's own `types.ts`. They are not put here.
- Both sources are generated code that the repo commits. Don't edit them by hand. Change the generator input and regenerate. `npm run gen:asyncapi` writes the AsyncAPI file from `asyncapi.yaml`.
- The AsyncAPI generator is the same one the paired backend uses, but it reads a different input. The queue channels stay in the backend.
