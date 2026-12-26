---
source: tests/cross-cutting/eslint-suppressions.spec.ts
source_sha256: 1fbd9916d43e31c9c258040b69050d04159b95532c0ea951f06d9377a99537e5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:44:43.322905+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/eslint-suppressions.spec.ts

## Purpose
A Vitest guard on the ESLint suppressions file, which freezes existing hits of the UI-guideline lint rules (`local/field-autofill` and its siblings). A new hit fails lint, while an old one waits for the fix pass. The list is meant to only shrink: `eslint --prune-suppressions` (in `lint:fix` and lint-staged) removes fixed hits. This spec stops the file from growing by accident.

## Key elements
- `ROOT`: `process.cwd()`, the repo root. Tests are expected to run from it.
- `FROZEN_RULES`: the only rule ids a suppression may name, each with a maximum frozen-hit ceiling:
  - `local/field-autofill`: 142
  - `local/no-number-input`: 7
  - `local/submit-button`: 0
  - `local/navigation-is-a-link`: 2
  - `local/img-dimensions`: 4
- `Suppressions`: the type of the file's shape, `{ [file]: { [rule]: { count } } }`.
- `suppressions`: the parsed suppressions file.
- `rows`: the file flattened into `{ file, rule, count }` entries.
- Tests in `describe('eslint-suppressions.json')`:
  - **Only frozen rules:** every rule id must be in `FROZEN_RULES`. This catches a stray `eslint --suppress-all`.
  - **Only existing files:** every path must exist on disk, because ESLint never reports a deleted file's entry.
  - **Ceilings** (`it.each` over `FROZEN_RULES`): each rule's summed `count` must be at most its ceiling.

## Relationships
No graph neighbors. The spec reads the suppressions file from the repo root directly, using `node:fs` and `node:path`. It uses `vitest` for the test API.

## Notes
- Lower a ceiling when convenient, but never raise one.
- Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`, `better-tailwindcss/…`) are deliberately never frozen. One id would freeze every future ban under it. A hit there takes a reasoned `eslint-disable-next-line` instead.
- `local/submit-button` has a ceiling of 0, so no hits of it may be frozen.
