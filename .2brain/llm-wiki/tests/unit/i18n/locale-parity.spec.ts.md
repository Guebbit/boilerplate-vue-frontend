---
source: tests/unit/i18n/locale-parity.spec.ts
generated_at: 2026-12-19T06:35:45.482120+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/locale-parity.spec.ts

## Purpose
A Vitest suite that keeps the `en` and `it` locale dictionaries in step and checks that the code only reads keys that exist. It also asserts how many items it compared, so a glob that stops matching makes the test fail instead of passing without checking anything.

## Key elements
- `read(file)`: parses a locale JSON file into a `Dictionary`.
- `LOCALE_FOLDERS`: `src/locales` plus every `src/modules/*/locales` folder, found with `globSync`.
- `pairOf(folder)`: returns the sorted leaf-path lists for the folder's English and Italian dictionaries (`en.json` and `it.json` inside that folder). It returns an empty array if the folder lacks either file.
- `describe('locale parity')`:
  - Asserts at least 2 pairs were found (the app dictionary and one module).
  - Runs `it.each` per folder and expects no keys that exist in only one language (`onlyEn` and `onlyIt` both empty).
- `describe('keys the code reads')`:
  - `OWNED_BY_AN_ABSENT_MODULE`: an allowlist, currently `navigation.label-signup`. A shared file reads this key behind a guard (`hasSignUp`) that is false when the module is absent.
  - `known`: every leaf path from every `en` dictionary in the locale folders.
  - `literalKeys`: a deduplicated set of keys taken by regex from `src/**/*.vue` and `src/**/*.ts`. Files whose names end in `.generated.ts` are skipped. The regex matches `t`, `$t`, `tm`, `te` and `rt` calls whose argument is a plain string literal.
  - Asserts more than 50 keys were found, then asserts every key exists in `en`. A key counts as existing if it equals a leaf or is a prefix of one (`leaf.startsWith(key + '.')`).

## Relationships
- Imports `leafPathsOf` and the `Dictionary` type from `scripts/audit/unused-locale-keys/scan.ts`. That is the only neighbor, and the test uses its leaf-path flattening to turn dictionaries into key lists.

## Notes
- Only `en` is checked for the keys the code reads. `it` is covered indirectly through the parity check.
- Keys built dynamically (a `${` in the argument) are not matched by the regex, so they are never checked.
- Parity is checked only in folders where both the English and Italian dictionary files exist. A folder with one language is skipped.
- Paths are repo-relative, so the test assumes it runs from the repo root.
