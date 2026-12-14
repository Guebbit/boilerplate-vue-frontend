---
source: tests/support/e2e/spec-report.ts
source_sha256: 2911b0768f7d75f61d1cb10a8aeab7d5a870c7e9494c111f19f2e51b802afe0e
context_sha256: a7c4b04c5f1e6d488844099b6912dbc4e9b64e01cca43e7e58a26f6147f68710
generated_at: 2026-12-14T08:49:22.314251+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/spec-report.ts

## Purpose
Read-merge-write helper for per-spec JSON report files used by Cypress tasks. Each spec gets one file, with one entry per audited state keyed by its label. A retried test overwrites its own entry instead of adding a duplicate. CI shards run different specs, so no two processes write the same file.

## Key elements
- `specSafeName(spec)`: strips a trailing `.ts` and replaces each run of non-alphanumeric characters with `-`, giving a filesystem-safe name. For example, `src/modules/<name>/tests/e2e/a11y.cy.ts` becomes `src-modules-<name>-tests-e2e-a11y-cy`.
- `recordSpecEntry(directory, spec, context, entry, suffix = '')`: the main export.
  - It creates `directory` recursively, then reads the existing report at `<directory>/<safeName><suffix>.json`.
  - It sets `entries[context] = entry` and writes the file as pretty-printed JSON with a trailing newline.
  - It returns the absolute file path (the doc comment says so; the path is whatever `directory` resolves to, so a relative `directory` gives a relative path). Cypress tasks must return something serialisable, and `undefined` makes the command fail.
- `readReport` (internal): parses the existing file. If the file is missing or unreadable, it returns a fresh `{ spec, entries: {} }`.
- `SpecReport` (internal interface): `{ spec: string; entries: Record<string, unknown> }`.

## Relationships
- Per the module doc, it is shared by the a11y task (`a11y-task.ts`) and the touch task (`touch-task.ts`).
- `layout-task.ts` is also a neighbor. The `suffix` parameter's doc cites `.layout` as an example, for keeping a second report of the same spec beside the first. This file does not itself reference the layout task.

## Notes
- Read-merge-write is not atomic and has no locking. It relies on a single process writing a given spec's file.
- Any parse failure, including a half-written file left by a crashed run, silently resets that spec's report. Only the entries recorded afterwards survive.
- The `spec` argument should be `Cypress.spec.relative`. Names are derived only by stripping `.ts` and sanitising, so the report name is derived from the spec path alone.
- The same `context` label written twice to one file replaces the earlier entry.
