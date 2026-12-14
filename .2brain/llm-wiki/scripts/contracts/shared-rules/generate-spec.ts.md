---
source: scripts/contracts/shared-rules/generate-spec.ts
source_sha256: 2e85488402b3c0969aa34903f25a8fd66021b9362cfbb31d97b6df8af789c264
context_sha256: 14c639e14cc471487197e81dcdc6907ab3ac41341a130632739a1f4a33d03255
generated_at: 2026-12-14T07:43:53.337371+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/shared-rules/generate-spec.ts

## Purpose
Defines the type shapes of the "spec" that a rules file declares to say how it becomes a committed `as const` TypeScript file. It is read only at generation time, never at runtime. The shapes match the backend's generator, so a rules file written for one side reads the same on the other. Types only; no runtime code.

## Key elements
- `GenerateShape` — union `'verbatim' | 'keyed-list'`. `verbatim` dumps the parsed data as an `as const` literal. `keyed-list` turns a list of `{ value, description }` into `{ KEY: 'value' }` with one JSDoc per key.
- `GeneratedExport` — one exported constant in the generated file:
  - `exportName`: the constant's name.
  - `shape`: a `GenerateShape`.
  - `field?`: the top-level field the data comes from. When absent, the whole document is used.
  - `description`: the constant's docblock.
- `GenerateSpec` — what a rules file generates:
  - `out`: repo-relative path of the gitignored generated TypeScript file.
  - `exports`: a readonly, ordered list of `GeneratedExport`.
- `KeyedEntry` — one entry of a `keyed-list`. `value` is the wire string, and the constant's key is derived from it. `description` is the key's docblock.

## Relationships
The graph lists `render.ts`, `rules.ts` and `tests/unit/scripts/contracts/shared-rules-render.spec.ts` as neighbors, but this file imports nothing. The module docblock says the spec is read by a generator script rather than at runtime; that role is not shown in this file as being filled by any specific neighbor.

## Notes
- The generated output path is gitignored, though the module docblock describes the result as a committed file.
