---
source: src/types/index.ts
source_sha256: eca2ef7d86deb8dc38dcb626129774215ced24eedd5a18aae1dc32f0a9a9950e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:23:05.189393+00:00
model: claude-code:claude-sonnet-5-5
---

# src/types/index.ts

## Purpose
A barrel file that gathers the app's generated types, from the REST client and the AsyncAPI feed, behind one import path, `@/types`. It owns no types itself. View-only types that belong to a single module (`realtime`, `webhooks`) live in that module's own `types.ts`.

## Key elements
- `export type * from '@api'`: re-exports the Orval-generated REST types. It is type-only on purpose, so the runtime client and runtime enum constants that `@api` also exports do not come through.
- `export * from '../../contracts/asyncapi.generated'`: re-exports the generated AsyncAPI types, so consumers don't import the generated file directly.

## Relationships
None. The dependency graph lists no neighbors for this file. It only re-exports from the two generated sources named above.

## Notes
- Don't change `export type *` to a value re-export. A `.vue` file could then import the runtime client or enums through `@/types` and skip the `@api` import ban that the lint config enforces on components.
- The runtime enums a template needs live in each module's own enums file, not in this barrel.
- The AsyncAPI re-export is a plain `export *`, so anything the generated file exports at runtime, not just types, is reachable from `@/types`.
- Both generated outputs are committed to the repo. The AsyncAPI file is written by `npm run gen:asyncapi` from `asyncapi.yaml`, so regenerate it rather than hand-editing.
- The AsyncAPI generator is the same one the paired backend uses, but with a different input. The queue channels stay in the backend.
