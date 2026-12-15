---
source: tests/cross-cutting/module-file-shapes.spec.ts
source_sha256: bffed4119c7f857114bef7b28fae01f6b59166814788d777bd428f518cecc85c
context_sha256: fbab2e457861e743e8cf89c277226d1a153fd3f755e106218fd1b80e8a726194
generated_at: 2026-12-14T11:38:55.131898+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-file-shapes.spec.ts

## Purpose
A cross-cutting Vitest sweep that enforces one rule: a module's form schema (`schemas.ts`) must not restate a size bound that the API contract already declares. Contract bounds arrive as generated constants (e.g. `createWebhookSubscriptionBodyUrlMax`), so a numeric literal in `schemas.ts` is a second copy that can silently drift from the backend. The test walks every enabled module's folder to find those files. It references `docs/understand/modules.md`.

## Key elements
- `MODULES_ROOT`: absolute path to `src/modules`, resolved relative to this test file.
- `walk(directory, base)`: recursively lists files under a directory as sorted relative paths. Returns `[]` if the directory doesn't exist.
- `filesInModules()`: for each module in `enabledModules` (from `@/modules`), returns `{ module, file }` pairs for every file in that module's folder.
- `schemaFiles()`: filters those pairs to files named exactly `schemas.ts` (at the module root) and reads their source. Each result is `{ where, source }`, where `where` is `src/modules/<module>/schemas.ts`.
- `LITERAL_BOUND`: regex matching a call to one of the size-bound methods `min`, `max`, `length`, `gte`, `lte`, `gt` or `lt` followed by a numeric literal.
- Test `finds the schema files it means to check`: a sanity floor. It requires at least `max(1, floor(enabledModules.length / 3))` schema files, so the sweep can't pass by finding nothing.
- Test `writes no size bound as a number`: collects every `LITERAL_BOUND` match in each `schemas.ts` and expects the list to be empty. Failures are reported as `<path>: <call>…`.

## Relationships
- Depends on `enabledModules` from `@/modules`. The set of modules scanned, and the size of the floor, follow the modules the current build serves.
- Neighbor `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` is a separate spec, and this file doesn't import it. The only visible link is that both are module-related specs. This one covers all modules from `tests/cross-cutting/`, while that one sits in a module's own `tests/` folder.

## Notes
- `.min(1)` is the only allowed literal. It means "empty means missing" and carries the field's own translated message. Every other numeric bound is flagged.
- Only `schemas.ts` directly under a module folder is checked. Nested files with that name aren't, because the filter compares the whole relative path to `'schemas.ts'`.
- The regex matches only numeric literals, so bounds written as constants or expressions are not flagged.
- The `min` exemption applies only when the value is exactly `'1'`, so `.min(1.0)` or `.max(1)` would still be flagged.
