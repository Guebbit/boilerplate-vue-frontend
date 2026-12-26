---
source: src/types/index.ts
source_sha256: eca2ef7d86deb8dc38dcb626129774215ced24eedd5a18aae1dc32f0a9a9950e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:43:47.745890+00:00
model: claude-code:claude-sonnet-5-5
---

# src/types/index.ts

## Purpose
A barrel file that gathers the app's generated types behind one import path, `@/types`. It combines the Orval-generated REST client types with the generated AsyncAPI feed types. Types owned by a single module (`realtime`, `webhooks`) are not kept here. They live in that module's own types file.

## Key elements
- `export type * from '@api'`: re-exports only the types from the Orval-generated REST package. It is type-only on purpose, so no runtime client or enum constants come through.
- `export * from '../../contracts/asyncapi.generated'`: re-exports everything from the generated AsyncAPI file. It is a plain re-export, not type-only.

## Relationships
This file has no graph neighbors. It only re-exports from the two generated sources above, and nothing else in the dependency graph is linked to it.

## Notes
- Because `@api` is re-exported type-only, a `.vue` file that imports through `@/types` can't pull in the runtime client or enums. Importing them that way would get around the `@api` import ban that `eslint.config.ts` enforces on components. The runtime enums a template needs live in each module's own enums file instead.
- Both re-exported sources are codegen output that the repo commits. Don't edit them by hand. The AsyncAPI file is written by `npm run gen:asyncapi` from `asyncapi.yaml`.
- The AsyncAPI generator is the same one the paired backend uses, but it reads a different input. The queue channels stay in the backend.
