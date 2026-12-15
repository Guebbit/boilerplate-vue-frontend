---
source: scripts/contracts/generate-permission-vocabulary.ts
source_sha256: 1f82c26f2888760b05951b7e71ecfe566cea8f7216632f526e938492226f5604
context_sha256: 10a64cd4e9049030df76ce3cb7406fa335f633448441cb75b55968c13bab4437
generated_at: 2026-12-14T09:30:20.623233+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-permission-vocabulary.ts

## Purpose
A small CLI script (run with `tsx`) that generates the permission vocabulary module from `authorization-keys.generated.yaml`. The output covers actions, subjects, rule ids, set names, scopes, step-up tiers and the subject-to-actions pair map. Each is emitted as a runtime array plus its union type. The same script text is used in both the backend and frontend repos, so both produce a `permission-vocabulary` module from the same YAML document.

## Key elements
- `ROOT`: repo root, resolved from `import.meta.url` (the script runs as ESM, so no `__dirname`).
- `INPUT`: path of the YAML to read, taken from `--in` via `requiredPath('in', ROOT)`.
- `OUTPUT`: path of the file to write, taken from `--out` via `requiredPath('out', ROOT)`.
- `output`: the generated text, built by `renderPermissionVocabulary(readPermissionVocabulary(<yaml text>))`.
- The script writes `OUTPUT` as UTF-8 and logs `✓ Generated <path>`.

Usage: `tsx scripts/contracts/generate-permission-vocabulary.ts --in <yaml> --out <path>`

## Relationships
- `scripts/cli.ts`: provides `requiredPath`, which parses the `--in` and `--out` arguments relative to `ROOT`.
- `scripts/contracts/permission-vocabulary-render.ts`: provides `readPermissionVocabulary` (parses the YAML text) and `renderPermissionVocabulary` (produces the output text). All parsing and rendering logic lives there. This file only handles I/O.

## Notes
- The render module is the same text in both repos, but it is kept in step by hand and not synced automatically.
- The input is the same YAML document in both repos. This repo's copy is at `contracts/authorization-keys.generated.yaml`, which `sync:frontend` supplies.
- The script runs at import time, with no exported functions. The output file is overwritten on each run.
