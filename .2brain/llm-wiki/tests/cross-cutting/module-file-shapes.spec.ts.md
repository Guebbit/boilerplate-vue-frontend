---
source: tests/cross-cutting/module-file-shapes.spec.ts
source_sha256: bffed4119c7f857114bef7b28fae01f6b59166814788d777bd428f518cecc85c
context_sha256: c1f30c19a638e2310c3c80d04390e2df7fc616fcec291a9ce0fdd339e120d555
generated_at: 2026-12-24T23:45:01.196057+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-file-shapes.spec.ts

## Purpose
A Vitest sweep that enforces one rule across every enabled module: a form schema (`schemas.ts`) must not restate a size bound the backend contract already declares. Contract bounds arrive as generated constants, so a numeric literal in a schema is a second copy that can silently drift from the backend. The test walks each module folder to find these files. See `docs/understand/modules.md`.

## Key elements
- `MODULES_ROOT`: resolves `src/modules` relative to this spec file.
- `walk(directory, base)`: recursively lists files under a directory as sorted relative paths. It returns `[]` if the directory doesn't exist.
- `filesInModules()`: for each module in `enabledModules` (imported from `@/modules`), returns `{ module, file }` pairs for every file in that module's folder.
- `schemaFiles()`: keeps only files named exactly `schemas.ts` at a module's root. It returns each file's `where` path (`src/modules/<module>/schemas.ts`) and its `source` text.
- `LITERAL_BOUND`: a regex matching `.min/.max/.length/.gte/.lte/.gt/.lt(<number>`.
- Test `finds the schema files it means to check`: a sanity guard. It requires at least `max(1, floor(enabledModules.length / 3))` schema files.
- Test `writes no size bound as a number`: collects every `LITERAL_BOUND` match and expects the list to be empty.

## Relationships
- Depends on `enabledModules` from `@/modules` to decide which module folders to scan. It reads source files from disk and does not import the schemas.
- The listed neighbors, `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts`, are related only through the dependency graph. This file doesn't reference them directly.

## Notes
- `.min(1)` is the only allowed literal. It means "empty means missing" and carries the field's own translated message. Every other numeric bound fails.
- The matcher is textual, so it checks source text rather than schema behavior.
- The floor on schema file count scales with the number of enabled modules. Builds that serve fewer modules are held to a smaller minimum, which stops the sweep from passing vacuously.
- Only `schemas.ts` at the top level of a module folder is checked. Schemas elsewhere in a module are not.
- Failure messages have the form `src/modules/<module>/schemas.ts: <call>…`.
