---
source: tests/cross-cutting/eslint-suppressions.spec.ts
generated_at: 2026-12-19T06:26:32.455488+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/eslint-suppressions.spec.ts

## Purpose
A Vitest guard on the ESLint suppressions file read from the repo root. That file freezes existing hits of the UI-guideline lint rules (`local/field-autofill` and siblings). A new hit fails lint, while old hits wait for a fix pass. The list may only shrink: `eslint --prune-suppressions` (run in `lint:fix` and lint-staged) removes fixed hits. This spec stops the file from growing by accident.

## Key elements
- `ROOT`: `process.cwd()`. Tests are expected to run from the repo root.
- `FROZEN_RULES`: the only rule ids a suppression may name, each with a maximum hit count (ceiling):
  - `local/field-autofill`: 142
  - `local/no-number-input`: 7
  - `local/submit-button`: 0
  - `local/navigation-is-a-link`: 2
  - `local/img-dimensions`: 4
- `Suppressions`: type for the file's shape, `{ [file]: { [rule]: { count } } }`.
- `suppressions`: the parsed JSON file.
- `rows`: the file flattened into `{ file, rule, count }` entries.
- Tests in `describe('eslint-suppressions.json')`:
  - **Names only the frozen rules.** Any rule id not in `FROZEN_RULES` fails. This catches a stray `eslint --suppress-all`.
  - **Names only files that exist.** ESLint never reports a deleted file's entry, so stale paths must be caught here.
  - **Ceiling per rule.** An `it.each` over `FROZEN_RULES` checks that each rule's summed `count` is at most its ceiling.

## Relationships
No graph neighbors. At runtime the spec reads the suppressions JSON file from the repo root and checks each listed path with `existsSync`.

## Notes
- Lower a ceiling when convenient and never raise one.
- Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`, `better-tailwindcss/…`) are never frozen. One id would freeze every future ban under it. A hit there takes a reasoned `eslint-disable-next-line` instead.
- `local/submit-button` has a ceiling of 0, so no suppressions may exist for it.
