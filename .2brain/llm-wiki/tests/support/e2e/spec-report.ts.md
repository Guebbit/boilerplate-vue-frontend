---
source: tests/support/e2e/spec-report.ts
source_sha256: 2911b0768f7d75f61d1cb10a8aeab7d5a870c7e9494c111f19f2e51b802afe0e
context_sha256: a7c4b04c5f1e6d488844099b6912dbc4e9b64e01cca43e7e58a26f6147f68710
generated_at: 2026-12-14T11:59:56.263152+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/spec-report.ts

## Purpose
Read-merge-write helper for per-spec JSON report files used by the E2E audit tasks. Each spec gets one file, with one entry per audited state keyed by label. A retried test overwrites its own entry instead of appending a duplicate. CI shards each run their own specs, so no two processes write the same file.

## Key elements
- `specSafeName(spec)` strips a trailing `.ts` and replaces every run of non-alphanumeric characters with `-`. For example, `src/modules/<name>/tests/e2e/a11y.cy.ts` becomes `src-modules-<name>-tests-e2e-a11y-cy`.
- `recordSpecEntry(directory, spec, context, entry, suffix = '')` records one audited state:
  - It creates `directory` recursively if needed.
  - It builds the file path `<directory>/<specSafeName(spec)><suffix>.json`.
  - It reads the existing report, sets `entries[context] = entry`, and writes the file back as pretty-printed JSON with a trailing newline.
  - It returns the absolute path of the written file. A Cypress task must return a serialisable value, and `undefined` makes the command fail.
- `readReport` (internal) parses the existing file. If the file is missing or unparseable, for example half-written by a crashed run, it returns a fresh `{ spec, entries: {} }`.
- `SpecReport` (internal) is the file shape: `{ spec: string; entries: Record<string, unknown> }`.

## Relationships
- `a11y-task.ts` and `touch-task.ts` share this module, per the file header.
- The `suffix` parameter (for example `.layout`) lets a second report for the same spec sit next to the first. The `layout-task.ts` neighbor is the likely consumer of this, but the file itself doesn't say so.

## Notes
- A corrupt or unreadable existing file is silently replaced, so earlier entries in it are lost.
- The read-merge-write is not atomic or locked. It relies on one process owning each spec file.
- `entry` is typed `unknown`, so callers decide the shape of each entry.
