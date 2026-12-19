---
source: tests/cross-cutting/module-file-shapes.spec.ts
generated_at: 2026-12-19T06:27:18.496755+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-file-shapes.spec.ts

## Purpose
A Vitest sweep that enforces one rule: a module's form schema (`schemas.ts`) must not restate any size bound the API contract already declares. Contract bounds arrive as generated constants (e.g. `createWebhookSubscriptionBodyUrlMax`), so a numeric literal in a schema is a second copy that can silently drift from the backend. It walks every enabled module's folder to find those files. See `docs/understand/modules.md`.

## Key elements
- `MODULES_ROOT`: absolute path to `src/modules`, resolved relative to this test file.
- `walk(directory, base)`: recursively lists files under a directory as sorted relative paths. It returns `[]` if the directory doesn't exist.
- `filesInModules()`: for each module in `enabledModules` (imported from `@/modules`), returns `{ module, file }` pairs for every file in that module's folder.
- `schemaFiles()`: keeps only files named exactly `schemas.ts` at a module's root. It returns each file's repo-relative path (`where`) and its source text.
- `LITERAL_BOUND`: regex matching a call to `.min`, `.max`, `.length`, `.gte`, `.lte`, `.gt` or `.lt` followed by a numeric literal.
- Test `finds the schema files it means to check`: a guard asserting that at least `max(1, floor(enabledModules.length / 3))` schema files were found, so the sweep can't pass vacuously.
- Test `writes no size bound as a number`: collects every `LITERAL_BOUND` match across schema files and expects the list to be empty. The one exemption is `.min(1)`, which means "empty means missing" and carries the field's own translated message.

## Relationships
- Imports `enabledModules` from `@/modules`, so the sweep covers only the modules the current build serves.
- Reads each module's `schemas.ts` from disk under `src/modules/`. It does not import those files.
- The graph neighbors `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are other specs. Nothing in this file's code references them.

## Notes
- The floor on the number of schema files scales with the number of enabled modules, so builds with fewer modules are held to a smaller minimum.
- Only a top-level `schemas.ts` is checked. A `schemas.ts` in a nested folder is not matched.
- The regex matches only numeric literals placed directly after the method call. Bounds passed via a variable or constant are not flagged.
- Failure messages have the form `src/modules/<module>/schemas.ts: <call>…`.
