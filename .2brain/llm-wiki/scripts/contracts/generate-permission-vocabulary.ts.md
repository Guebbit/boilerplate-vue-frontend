---
source: scripts/contracts/generate-permission-vocabulary.ts
source_sha256: 1f82c26f2888760b05951b7e71ecfe566cea8f7216632f526e938492226f5604
context_sha256: 10a64cd4e9049030df76ce3cb7406fa335f633448441cb75b55968c13bab4437
generated_at: 2026-12-14T07:42:36.551095+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-permission-vocabulary.ts

## Purpose
A small `tsx` CLI script that generates the permission vocabulary module from `authorization-keys.generated.yaml`. The output covers actions, subjects, rule ids, set names, scopes, step-up tiers and the subject-to-actions pair map. Each is emitted as a runtime array plus its union type. It exists so the backend and frontend share one generated vocabulary derived from the same YAML document.

## Key elements
- `ROOT`: repo root, resolved from `import.meta.url` because the script runs as ESM (no `__dirname`).
- `INPUT`: path of the YAML to read, taken from `--in` via `requiredPath('in', ROOT)`.
- `OUTPUT`: path of the file to write, taken from `--out` via `requiredPath('out', ROOT)`.
- `output`: the full generated text, built as `renderPermissionVocabulary(readPermissionVocabulary(<yaml text>))`.
- The script has no exported functions. It runs top to bottom: it writes `OUTPUT` as UTF-8 and logs `✓ Generated <path>`.

Usage: `tsx scripts/contracts/generate-permission-vocabulary.ts --in <yaml> --out <path>`

## Relationships
- `scripts/cli.ts`: provides `requiredPath`, which parses the `--in` and `--out` arguments against `ROOT`.
- `scripts/contracts/permission-vocabulary-render.ts`: provides `readPermissionVocabulary` (parses the YAML text) and `renderPermissionVocabulary` (produces the module text). This script only does the file I/O around them.

## Notes
- The render module is the same text in the backend and frontend repos. It is kept identical by hand, not synced automatically.
- Both repos write a `permission-vocabulary` module next to their other generated contract types.
- The input YAML is the same document in both repos. The frontend reads the copy that `sync:frontend` provides at `contracts/authorization-keys.generated.yaml`; the backend reads its own copy of the same document.
