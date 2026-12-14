---
source: tests/cross-cutting/module-file-shapes.spec.ts
source_sha256: bffed4119c7f857114bef7b28fae01f6b59166814788d777bd428f518cecc85c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:40:31.144389+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-file-shapes.spec.ts

## Purpose
A Vitest sweep that enforces one rule: a module's form schema (`schemas.ts`) must not restate a size bound that the API contract already declares. Contract bounds arrive as generated constants (e.g. `createWebhookSubscriptionBodyUrlMax`), so a numeric literal in a schema is a second copy that can silently drift from the backend. The test walks every enabled module's folder to find those files and flags offending literals. It references `docs/understand/modules.md`.

## Key elements
- `MODULES_ROOT`: absolute path to `src/modules`, resolved relative to this test file.
- `walk(directory, base)`: recursively lists all files under a directory as sorted relative paths. It returns `[]` if the directory doesn't exist.
- `filesInModules()`: for each module in `enabledModules` (imported from `@/modules`), returns `{ module, file }` pairs for every file in that module's folder.
- `schemaFiles()`: filters those pairs to files named exactly `schemas.ts` (top level of the module only) and reads their source, with a `where` label like `src/modules/<name>/schemas.ts`.
- `LITERAL_BOUND`: regex matching a call to one of the schema methods `min`, `max`, `length`, `gte`, `lte`, `gt` or `lt` followed by a numeric literal.
- Test `finds the schema files it means to check`: a sanity guard asserting that at least `max(1, floor(enabledModules.length / 3))` schema files were found, so the sweep can't pass vacuously.
- Test `writes no size bound as a number`: collects all `LITERAL_BOUND` matches across schema files and expects the list to be empty. Failures are reported as `path: call…`.

## Relationships
Its only project dependency is `enabledModules` from `@/modules`, which determines which module folders are scanned. It reads module source files from disk and does not import them. No other graph neighbors.

## Notes
- `.min(1)` is the one allowed literal. It means "empty means missing" and carries the field's own translated message.
- The floor on the number of schema files scales with the enabled modules, so builds that serve fewer modules are held to a smaller minimum.
- Only a file named `schemas.ts` at the module root is checked. Nested or differently named schema files are not.
