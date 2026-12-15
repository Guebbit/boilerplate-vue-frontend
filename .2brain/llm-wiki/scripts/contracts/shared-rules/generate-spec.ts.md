---
source: scripts/contracts/shared-rules/generate-spec.ts
source_sha256: 2e85488402b3c0969aa34903f25a8fd66021b9362cfbb31d97b6df8af789c264
context_sha256: 14c639e14cc471487197e81dcdc6907ab3ac41341a130632739a1f4a33d03255
generated_at: 2026-12-14T09:31:34.992999+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/shared-rules/generate-spec.ts

## Purpose
Defines the type shapes of the "spec" a rules file declares to describe how it becomes a committed `as const` TypeScript file. It is read at generation time only, never at runtime. The shapes match the backend's generator, so a rules file written for one side reads the same on the other. Types only; no runtime code.

## Key elements
- `GenerateShape`: union `'verbatim' | 'keyed-list'`.
  - `verbatim` dumps the parsed data as an `as const` literal.
  - `keyed-list` turns a list of `{ value, description }` into `{ KEY: 'value' }`, with one JSDoc per key.
- `GeneratedExport`: one exported constant in the generated file.
  - `exportName`: the constant's name.
  - `shape`: a `GenerateShape`.
  - `field?`: the top-level field the data comes from. When absent, the whole document is used.
  - `description`: the constant's docblock.
- `GenerateSpec`: what a rules file generates.
  - `out`: repo-relative path of the gitignored generated output file.
  - `exports`: a readonly, ordered list of `GeneratedExport`.
- `KeyedEntry`: one entry of a `keyed-list`, with `value` (the wire string, from which the constant's key is derived) and `description` (the key's docblock).

## Relationships
- `scripts/contracts/shared-rules/rules.ts` and `scripts/contracts/shared-rules/render.ts` sit alongside this file in the same directory and are the likely consumers of these types. The file itself contains no imports, so this is not confirmed from its content.
- `tests/unit/scripts/contracts/shared-rules-render.spec.ts` is a graph neighbor, probably exercising the rendering of these shapes.

## Notes
- The `out` field's doc describes the output file as gitignored, while the module doc calls the result "committed", so check the doc for which applies.
- The key for a `keyed-list` entry is derived from `value`. This file does not say how.
