---
source: tests/cross-cutting/notes-template.spec.ts
source_sha256: e6de1412130653ae8d9bd758435ecada808c3bb7d4fba6cfaec0b1546eeb8419
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:39:54.938918+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/notes-template.spec.ts

## Purpose
A Vitest spec that guards two conventions around the `notes` template module. It checks that the module-template docs table names files that exist. It also checks that no module keeps a client-side status transition table, because the server's `actions` flags already list the moves a caller may make and a client copy would drift. The file is tagged `// requires-module: notes`.

## Key elements
- `ROOT`: repo root, resolved from `import.meta.url` (two levels up from this file).
- `NOTE_ROOT`: `src/modules/notes`, the template module's folder.
- `sourceFiles(directory, prefix)`: recursively lists non-test `.ts`/`.vue` files, as paths relative to `directory`. It skips any folder named `tests`.
- **"the note docs table names real files"**: reads `docs/understand/modules.md` and takes the text from `## The module template` onward. It extracts backticked paths starting with `views/`, `components/`, `composables/` or `domain/`. It expects every one to exist in `sourceFiles(NOTE_ROOT)`.
- **"no module keeps a status transition table on the client"**: uses `it.each` over every directory in `src/modules`. For each module it scans `domain/` (a missing folder is tolerated). It expects no file to match `export const NEXT_STATUSES` or `export const TRANSITIONS`.

## Relationships
No dependency-graph neighbors. The file is self-contained and touches other files only at runtime through the filesystem (`src/modules/notes/**` and `src/modules/*/domain/**`, plus the docs file read by the first test).

## Notes
- The transition check is name-based only. The `Record<XStatus, …>` shape is refused by lint (the `src/modules/<module>/domain` block in `eslint.config.ts`), so the regex only catches the export names.
- The docs check only matches paths under the four listed top-level folders. Paths in other forms aren't validated.
- If `## The module template` is missing from the docs, `indexOf` returns -1 and `slice(-1)` keeps only the last character. No paths are extracted, so the test passes without checking anything.
