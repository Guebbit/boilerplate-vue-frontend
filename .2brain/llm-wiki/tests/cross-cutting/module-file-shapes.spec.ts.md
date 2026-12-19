---
source: tests/cross-cutting/module-file-shapes.spec.ts
source_sha256: bffed4119c7f857114bef7b28fae01f6b59166814788d777bd428f518cecc85c
context_sha256: 75908159e6cd46790918ac6fd9aa511b63eded08338206754bbb063897f4d570
generated_at: 2026-12-19T04:34:52.324234+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-file-shapes.spec.ts

## Purpose
A Vitest sweep that enforces one rule: a module's form schema must not restate a size bound that the contract already declares. Contract bounds arrive as generated constants, so a numeric literal in a module's `schemas.ts` is a second copy that can silently drift from the backend. The test walks every enabled module's folder to find those files and checks them.

## Key elements
- `MODULES_ROOT`: path to `src/modules`, resolved relative to this test file.
- `walk(directory, base)`: recursively lists files under a directory as sorted relative paths. It returns `[]` if the directory doesn't exist.
- `filesInModules()`: for each module in `enabledModules` (imported from `@/modules`), returns `{ module, file }` pairs for all of its files.
- `schemaFiles()`: filters those to files named exactly `schemas.ts` at the module root. It returns each file's `where` (`src/modules/<module>/schemas.ts`) and its `source` text.
- `LITERAL_BOUND`: a regex matching the bound methods `min`, `max`, `length`, `gte`, `lte`, `gt` and `lt` called with a numeric literal.
- Test "finds the schema files it means to check": a sanity floor asserting that at least `max(1, floor(enabledModules.length / 3))` schema files were found. This guards against the walk silently matching nothing.
- Test "writes no size bound as a number": collects every `LITERAL_BOUND` match across the schema files and expects the list to be empty. Failures are reported as `where: call…`.

## Relationships
- Reads `enabledModules` from `@/modules`, so it only checks the modules the current build serves.
- It reads the real source tree on disk rather than importing the schemas.
- The neighbor `tests/unit/scripts/mutation/ci/waves.spec.ts` shares no code with this file in the visible content.

## Notes
- `.min(1)` is the only allowed literal. It means "empty means missing" and carries the field's own translated message.
- The regex only catches literals that start with a digit directly after the opening parenthesis. Bounds passed through constants or expressions aren't flagged.
- Only the top-level `schemas.ts` of each module is inspected, not nested files.
- The sanity floor scales with the number of enabled modules, so builds with fewer modules are held to a smaller minimum.
