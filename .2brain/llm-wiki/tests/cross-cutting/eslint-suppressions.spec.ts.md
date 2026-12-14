---
source: tests/cross-cutting/eslint-suppressions.spec.ts
source_sha256: 1fbd9916d43e31c9c258040b69050d04159b95532c0ea951f06d9377a99537e5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:39:24.323232+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/eslint-suppressions.spec.ts

## Purpose
A Vitest guard for the repo-root ESLint suppressions file, which freezes existing hits of the UI-guideline lint rules (`local/field-autofill` and siblings). New hits fail lint, while old ones wait for a fix pass. The test keeps that list shrink-only and stops it growing by accident. Design background is in `docs/understand/design-system.md`.

## Key elements
- `ROOT`: `process.cwd()`. Tests are expected to run from the repo root.
- `FROZEN_RULES`: the allow-list of rule ids a suppression may name, each with a maximum total hit count (ceiling):
  - `local/field-autofill`: 142
  - `local/no-number-input`: 7
  - `local/submit-button`: 0
  - `local/navigation-is-a-link`: 2
  - `local/img-dimensions`: 4
- `Suppressions`: the type of the file's shape, `{ [file]: { [rule]: { count } } }`.
- `suppressions`: the parsed suppressions file, cast to `Suppressions`.
- `rows`: the file flattened to `{ file, rule, count }` entries.
- Three checks in the `describe` block:
  - Only rule ids in `FROZEN_RULES` appear. This catches a stray `eslint --suppress-all`.
  - Every listed path exists on disk. ESLint never reports an entry for a deleted file.
  - For each rule (`it.each`), the summed `count` is at most its ceiling.

## Relationships
No graph neighbors. It reads the suppressions file at the repo root with `node:fs` and checks that each listed path exists. It mentions `eslint --prune-suppressions`, run by `lint:fix` and lint-staged, as the way fixed hits get removed.

## Notes
- Ceilings may be lowered but never raised.
- Shared rule ids (`no-restricted-syntax`, `no-restricted-properties`, `better-tailwindcss/…`) are never frozen. Freezing one would freeze every future ban under that id. A hit there takes a reasoned `eslint-disable-next-line` instead.
- `local/submit-button` has a ceiling of 0, so it must have no frozen hits.
- The ceiling check does not require equality. When hits are fixed, the ceiling stays high until someone lowers it.
