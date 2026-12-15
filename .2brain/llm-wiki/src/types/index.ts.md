---
source: src/types/index.ts
generated_at: 2026-12-14T11:26:18.737366+00:00
model: claude-code:claude-sonnet-5-5
---

# src/types/index.ts

## Purpose
A barrel file that gathers the app's generated types behind one import path, `@/types`. It covers the Orval-generated REST client types and the AsyncAPI feed types. It owns no types of its own.

## Key elements
- `export type * from '@api'`: re-exports only the types from the generated REST package.
- `export * from '../../contracts/asyncapi.generated'`: re-exports everything from the generated AsyncAPI file.

## Relationships
- No graph neighbors are listed, so this file has no tracked dependency-graph interactions.
- It re-exports from `@api` (the Orval-generated REST package, type-only) and from the committed AsyncAPI codegen output at `../../contracts/asyncapi.generated`.

## Notes
- The REST re-export is type-only on purpose. `@api` also exports the runtime client and some runtime enum constants. If those came through this barrel, a `.vue` file could import them and get around the `@api` import ban that `eslint.config.ts` enforces on components.
- Runtime enums that a template needs live in each module's own `<module>/enums.ts`.
- View-only types that a single module owns (such as `realtime` and `webhooks`) live in that module's `types.ts`, not here.
- Both re-exported sources are codegen output that the repo commits. Edit the generator inputs, not the generated files.
- The AsyncAPI file sits next to the REST client's output. `npm run gen:asyncapi` writes it from `asyncapi.yaml`.
- The AsyncAPI generator is the same one the paired backend uses, but with a different input. The queue channels stay on the backend side.
