---
source: tests/unit/i18n/locale-parity.spec.ts
generated_at: 2026-12-14T12:15:59.385831+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/locale-parity.spec.ts

## Purpose
A Vitest spec that keeps the `en` and `it` locale dictionaries in sync. It also checks that every literal translation key the code reads exists in `en`. Each half asserts a minimum count of what it compared. If a glob stops matching, the test fails instead of passing with nothing to check.

## Key elements
- `read(file)`: parses a locale JSON file into a `Dictionary`.
- `LOCALE_FOLDERS`: `src/locales` plus every folder matched by `src/modules/*/locales`.
- `pairOf(folder)`: returns `{ folder, en, it }` with sorted leaf-path lists when the folder contains both an `en` and an `it` locale file (`en.json` and `it.json` inside that folder). It returns an empty array otherwise, so single-language folders are skipped.
- `describe('locale parity')`:
  - A guard test requires at least 2 compared pairs (the app dictionary plus one module).
  - A per-folder `it.each` test asserts that the `en`-only and `it`-only key lists are both empty.
- `describe('keys the code reads')`:
  - `OWNED_BY_AN_ABSENT_MODULE`: an exemption set containing `navigation.label-signup`.
  - `known`: all leaf paths from every locale folder's `en` file.
  - `literalKeys`: unique keys pulled by regex from `src/**/*.vue` and `src/**/*.ts`, excluding `*.generated.ts`. The regex matches `t`, `$t`, `tm`, `te` and `rt` calls whose argument is a plain quoted dotted key.
  - A guard test requires more than 50 literal keys.
  - A check that every literal key is declared in `en`.

## Relationships
- Imports `leafPathsOf` and the `Dictionary` type from `scripts/audit/unused-locale-keys/scan.ts`. That is the same flattening of a dictionary into leaf key paths that the unused-key audit uses, so the two share one definition of what a key is.

## Notes
- A key counts as declared if it equals a leaf path or is a prefix of one (`leaf.startsWith(`${key}.`)`). A `t()` call on a namespace node therefore passes.
- Keys built with `${` are not checked, because the regex only matches plain string literals.
- Only `en` is checked for missing keys. `it` is covered indirectly through the parity test.
- `navigation.label-signup` is exempt. A shared file reads it behind a guard (`hasSignUp`) that is false when the module is absent, so it can be undeclared on tiers without that module.
- Paths are repo-relative, so the test relies on being run from the repo root.
