---
source: tests/unit/i18n/locale-parity.spec.ts
source_sha256: 5fe8d6804f7db21f699fba9b56dddd12bcb6ff6228c364c3b9e58619c5ec9de6
context_sha256: 390540eb6e160d1a2dcce04070fb46f0eb2ece56eefc76c471d5449116b03069
generated_at: 2026-12-14T09:01:10.606725+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/locale-parity.spec.ts

## Purpose
A Vitest spec that guards the i18n dictionaries in two ways. It checks that the `en` and `it` locale files declare the same leaf keys wherever both exist. It also checks that every literal key passed to a translation call in `src` exists in an `en` dictionary. Each half asserts a minimum count of what it compared, so a glob that stops matching makes the test fail instead of passing with nothing to check.

## Key elements
- `read(file)`: parses a locale JSON file into a `Dictionary`.
- `LOCALE_FOLDERS`: `src/locales` plus every `src/modules/*/locales` folder found by `globSync`.
- `pairOf(folder)`: returns `{ folder, en, it }` with sorted leaf-path lists when the folder holds both an English and an Italian locale file (`en` and `it` dictionaries, as JSON). It returns an empty array otherwise, so a single-language folder is skipped.
- `describe('locale parity')`:
  - Asserts that at least 2 folder pairs are found, meaning the app dictionary and one module.
  - Runs an `it.each` per folder asserting that the keys only in `en` and the keys only in `it` are both empty.
- `describe('keys the code reads')`:
  - `OWNED_BY_AN_ABSENT_MODULE`: an allow-list, currently `navigation.label-signup`. It holds keys that a shared file reads behind a guard (`hasSignUp`) that is false when the module is absent.
  - `known`: all leaf paths from every `en` dictionary in the locale folders.
  - `literalKeys`: a deduplicated set of keys found by regex over `src/**/*.vue` and `src/**/*.ts`, excluding `*.generated.ts`. The regex matches `t`, `$t`, `tm`, `te` and `rt` calls whose argument is a plain quoted dotted string.
  - Asserts that more than 50 literal keys are found.
  - Asserts that every literal key is declared in `en`, either as an exact leaf or as a prefix of a leaf (`key.`). Allow-listed keys are exempt.

## Relationships
- Imports `leafPathsOf` and the `Dictionary` type from `scripts/audit/unused-locale-keys/scan.ts`. It reuses that audit script's logic for flattening a dictionary into leaf paths.

## Notes
- Keys built with `${...}` interpolation are not matched, so dynamically constructed keys are not checked.
- The regex requires at least one dot and a lowercase-initial first segment. It skips calls preceded by a word character or `.`, such as `foo.t(`.
- Only `en` is the reference for the code-reads check. `it` is covered only by the parity check.
- Paths are repo-relative, so the tests assume they run from the repo root.
