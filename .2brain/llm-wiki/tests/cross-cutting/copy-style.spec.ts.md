---
source: tests/cross-cutting/copy-style.spec.ts
generated_at: 2026-12-19T04:33:48.867536+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/copy-style.spec.ts

## Purpose
A Vitest spec that enforces the interface copy house style across every locale JSON file (`src/locales/{en,it}.json` and each `src/modules/*/locales/{en,it}.json`). It checks ellipsis form, quote characters, loading labels, input placeholders and banned words. Strings that break a rule today are recorded in a reasoned allowlist, so new violations fail the test. The style itself is documented in `docs/understand/content-style.md`.

## Key elements
- **`Rule` / `Violation`**: the rule names (`three-dots`, `typographic-mark`, `loading-label`, `placeholder`, `banned-term`) and a record of `{rule, file, key, text, term?}`.
- **`flatten`**: walks a locale tree and returns `[dottedKey, string]` pairs. Array items use `a.b[0]` keys.
- **`lastSegment`, `isLoadingKey`, `isPlaceholderKey`, `hasArgument`**: key and text classifiers.
  - A loading key is `loading`, `loading-state`, `…-loading` or `…-progress`.
  - A placeholder key is `placeholder` or `…-placeholder`.
  - `hasArgument` detects `{arg}` interpolations.
- **`violationsIn(file, tree)`**: returns every rule a string breaks.
  - `...` is flagged (`…` is required).
  - Any of `’ ‘ “ ” « »` is flagged (straight quotes are the house style).
  - A loading label must end with `…`, or contain one if it has a `{arg}`.
  - A placeholder key must contain `…`.
  - Banned terms are matched as whole words, case-insensitively. They come from `COPY_TERMS[locale]`, with the locale taken from the file's basename (`en` or `it`).
- **`localeFiles()`**: lists the existing locale JSON files. `real` holds the violations found in them.
- **`KNOWN`**: per-rule `{why, hits}` allowlist of `[file, key, term?]`. `knownIds` flattens it into ids. Hits under `src/modules/<name>` are dropped when that module folder doesn't exist.
- **`idOf` / `rulesOf`**: `idOf` builds the id `<rule> <file> <key> [term]`. `rulesOf` runs `violationsIn` on a planted tree, with a default placeholder file path ending in `en.json`.
- **Test groups**:
  - "the rules fire on a planted string" covers each rule with synthetic inputs.
  - "the locale files" has three cases. The scan must be non-empty. No hit may fall outside `KNOWN`. Every `KNOWN` entry must still hit.

## Relationships
- The listed graph neighbors, `tests/cross-cutting/module-map.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts`, are related through the dependency graph. This file shows no direct interaction with either.

## Notes
- The allowlist is two-way. A fixed string must be removed from `KNOWN`, or the "still hit" test fails.
- The `placeholder` list is empty, because no key holds a placeholder today.
- Banned terms are per locale. `Clicca qui` is only banned in an `it` file.
- `generic.loading-state` appears under both `three-dots` and `loading-label`, so it is fixed in one change.
- There is no non-breaking-space rule. The header says CLDR and `Intl` use plain spaces.
- Tests read files relative to `process.cwd()`, so they must run from the repo root.
