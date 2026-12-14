---
source: tests/cross-cutting/notes-template.spec.ts
source_sha256: e6de1412130653ae8d9bd758435ecada808c3bb7d4fba6cfaec0b1546eeb8419
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:41:22.704599+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/notes-template.spec.ts

## Purpose
A Vitest guard test, gated by the `// requires-module: notes` header, that protects two conventions. First, the file names in the "module template" section of the docs must point at real files in the `notes` module. Second, no module may keep a client-side status transition table, because the server already lists permitted moves through the `actions` flags and a client copy would drift.

## Key elements
- `ROOT` – the repo root, resolved relative to this spec file (`../..`).
- `NOTE_ROOT` – `src/modules/notes`, the template module's folder.
- `sourceFiles(directory, prefix)` – recursively lists `.ts` and `.vue` files under a folder as posix-style relative paths. It skips any `tests` subfolder.
- Test suite `the note docs table names real files`
  - Reads `docs/understand/modules.md` and takes everything from `## The module template` onward.
  - Extracts backticked paths that start with `views/`, `components/`, `composables/` or `domain/`.
  - Asserts that every one exists in `NOTE_ROOT`.
- Test suite `no module keeps a status transition table on the client`
  - Runs once per directory in `src/modules`, using `it.each`.
  - Scans each module's `domain/` folder. A missing folder is tolerated and treated as empty.
  - Fails if any file contains `export const NEXT_STATUSES` or `export const TRANSITIONS`.

## Relationships
No graph neighbors; the file is self-contained and imports only `vitest` and Node built-ins (`node:fs`, `node:path`, `node:url`). It inspects the filesystem directly rather than importing other project modules.

## Notes
- The transition-table check is a name-based regex. It cannot see the `Record<XStatus, …>` shape. Per the comment in the file, ESLint refuses that shape through the `src/modules/<module>/domain` block in `eslint.config.ts`. This test only catches the export names.
- The docs check only matches paths with the four listed prefixes. Other names in the section are not verified.
- The docs section is found with `indexOf('## The module template')`. If that heading is missing, `indexOf` returns `-1` and `slice(-1)` keeps only the last character of the file. No paths would be extracted, so the test would pass without checking anything.
