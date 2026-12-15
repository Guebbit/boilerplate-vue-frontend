---
source: tests/cross-cutting/eslint-suppressions.spec.ts
generated_at: 2026-12-14T11:37:45.375518+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/eslint-suppressions.spec.ts

## Purpose
A Vitest guard on the ESLint suppressions file read from the repo root. That file freezes existing hits of the UI-guideline lint rules (`local/field-autofill` and its siblings) so new hits fail while old ones wait for a fix pass. The test makes sure the frozen list can only shrink and doesn't grow by accident. The header comment points to a design note on "the frozen list" in `docs/understand/design-system.md`.

## Key elements
- `ROOT`: `process.cwd()`. Tests are expected to run from the repo root.
- `FROZEN_RULES`: the only rule ids a suppression may name, each with a maximum total hit count (ceiling):
  - `local/field-autofill`: 142
  - `local/no-number-input`: 7
  - `local/submit-button`: 0
  - `local/navigation-is-a-link`: 2
  - `local/img-dimensions`: 4
- `Suppressions`: type for the file's shape, `{ [file]: { [rule]: { count } } }`.
- `suppressions`: the parsed JSON file.
- `rows`: the file flattened into `{ file, rule, count }` entries.
- Three checks in `describe('eslint-suppressions.json')`:
  - **Rule check**: every rule id is in `FROZEN_RULES`. This catches a stray `eslint --suppress-all`.
  - **File check**: every listed path exists on disk, because ESLint never reports a deleted file's entry.
  - **Ceiling check** (`it.each` over `FROZEN_RULES`): each rule's summed `count` is at most its ceiling.

## Relationships
No dependency-graph neighbors. It reads the suppressions JSON file from the working directory and uses only `vitest` and Node's `fs` and `path`. The header comment says `eslint --prune-suppressions` (run in `lint:fix` and lint-staged) removes fixed hits.

## Notes
- Ceilings may be lowered when convenient but never raised.
- Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`, `better-tailwindcss/…`) are deliberately never frozen, since one id would freeze every future ban under it. A hit there takes a reasoned `eslint-disable-next-line` instead.
- `local/submit-button` has a ceiling of 0, so it can have no frozen hits.
