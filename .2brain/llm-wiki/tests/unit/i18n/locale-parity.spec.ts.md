---
source: tests/unit/i18n/locale-parity.spec.ts
source_sha256: 5fe8d6804f7db21f699fba9b56dddd12bcb6ff6228c364c3b9e58619c5ec9de6
context_sha256: 390540eb6e160d1a2dcce04070fb46f0eb2ece56eefc76c471d5449116b03069
generated_at: 2026-12-24T23:52:37.220209+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/locale-parity.spec.ts

## Purpose
A Vitest spec that keeps the `en` and `it` locale dictionaries in sync and checks that the code only reads keys that exist. Each half asserts a minimum count of what it compared, so a glob that stops matching fails the test instead of passing it silently.

## Key elements
- `read(file)`: parses a locale JSON file into a `Dictionary`.
- `LOCALE_FOLDERS`: `src/locales` plus every `src/modules/*/locales` folder, found with `globSync`.
- `pairOf(folder)`: returns `{ folder, en, it }` with sorted leaf-path lists when the folder has both an `en.json` and an `it.json` file. It returns an empty array otherwise, so one-language folders are skipped.
- `describe('locale parity')`:
  - Asserts that at least 2 pairs were found (the app dictionary and one module).
  - Runs `it.each` over the pairs. For each folder, `onlyEn` and `onlyIt` must both be empty.
- `describe('keys the code reads')`:
  - `OWNED_BY_AN_ABSENT_MODULE`: keys that are exempt from the check. The only entry is `navigation.label-signup`. A shared file reads it behind a guard (`hasSignUp`) that is false when the module is absent.
  - `known`: every leaf path from every `en` dictionary file.
  - `literalKeys`: a deduplicated set of keys pulled by regex from `src/**/*.vue` and `src/**/*.ts`. Files whose names end in `.generated.ts` are excluded. The regex matches `t`, `$t`, `tm`, `te` and `rt` calls whose argument is a plain quoted dotted key. It does not match keys built with `${`.
  - Asserts that more than 50 literal keys were found.
  - Asserts that each literal key (outside the exemption set) is declared in `en`. A key counts as declared if it equals a leaf or is a prefix of one (`leaf.startsWith(key + '.')`).

## Relationships
- Imports `leafPathsOf` and the `Dictionary` type from `scripts/audit/unused-locale-keys/scan.ts`. The audit script and this spec therefore share one definition of how a locale dictionary is flattened into leaf key paths.

## Notes
- Only `en` is checked against code usage. `it` is covered indirectly through the parity check.
- Dynamically built keys (template literals) are not checked.
- Because the checks are regex-based, calls whose key is not a literal string are invisible to the test.
- A module that adds a guarded read of a key from another module's locales needs an entry in `OWNED_BY_AN_ABSENT_MODULE`.
