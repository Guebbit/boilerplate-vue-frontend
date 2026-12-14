---
source: tests/cross-cutting/copy-style.spec.ts
source_sha256: d69f96a0be97a571fcfb99391d76fb14a2e74a9a9ed4f02d982aa0f8c51f265f
context_sha256: 2a4b8df7f33caa848982824cc63f6076fdb403471cffdb2c992a71798564b627
generated_at: 2026-12-14T08:38:18.673899+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/copy-style.spec.ts

## Purpose
A Vitest spec that enforces the house style of interface copy across every locale JSON file (`src/locales/{en,it}.json` and each `src/modules/*/locales/{en,it}.json`). It checks ellipsis form, quote characters, loading labels, input placeholders, and banned words. Existing violations are recorded in reasoned allowlists so new ones fail and fixed ones must be removed from the lists.

## Key elements
- `Rule` / `Violation`: the five rules (`three-dots`, `typographic-mark`, `loading-label`, `placeholder`, `banned-term`) and the shape of a hit (rule, file, dotted key, text, optional term).
- `flatten`: walks a locale tree into `[dottedKey, string]` pairs, using `a.b[0]` for array items.
- `lastSegment`, `isLoadingKey`, `isPlaceholderKey`, `hasArgument`: key and string classifiers. Loading keys are `loading`, `loading-state`, `…-loading` and `…-progress`. Placeholder keys are `placeholder` and `…-placeholder`.
- `violationsIn(file, tree)`: applies all rules to one locale file. The banned terms come from `COPY_TERMS[<en|it>]` (imported from a generated copy-terms support module), chosen by the file's basename. Matching is whole-word and case-insensitive.
  - Loading labels must end with `…`. If the text contains a `{arg}`, it only needs to contain `…`.
  - Placeholders must contain `…`.
- `localeFiles()`: lists the existing locale files. It reads the module folders under `src/modules`.
- `real`: the violations found in the actual repo files, computed at import time.
- `idOf`: builds the id `<rule> <file> <key> [term]`.
- `KNOWN`: per-rule `{ why, hits }` allowlist of current violations.
- `knownIds`: `KNOWN` flattened to ids. Entries under `src/modules/` are dropped when that module folder does not exist.
- `rulesOf`: test helper that runs `violationsIn` on a planted tree, defaulting to a placeholder file path in an `en` locale.

## Relationships
The only graph neighbor is `tests/cross-cutting/module-map.spec.ts`, a sibling cross-cutting spec. No direct code dependency is visible here. Both belong to the same cross-cutting suite and presumably relate to the `src/modules` layout.

## Notes
- Three test groups:
  - Planted-string tests show each rule fires and that straight quotes pass.
  - A sanity test checks that the scan finds files and violations, so an empty scan cannot pass.
  - The allowlist tests require no unlisted hits and no listed entry that has stopped hitting.
- Fixing a string means deleting its entry from `KNOWN`. A stale entry fails the "lists only strings that still hit" test.
- The generic `loading-state` string is listed under both `three-dots` and `loading-label`, and is meant to be fixed together.
- `placeholder` has an empty hit list.
- Only `…` is allowed as a typographic mark. Straight `'` and `"` are the style, and there is no non-breaking-space rule.
- The `ROOT` path is `process.cwd()`, so tests must run from the repo root.
- Style reference: `docs/understand/content-style.md`.
