---
source: tests/cross-cutting/copy-style.spec.ts
source_sha256: d69f96a0be97a571fcfb99391d76fb14a2e74a9a9ed4f02d982aa0f8c51f265f
context_sha256: 6bccc2028b2a75dfdfb6bff558775211bba56860328fd59013d50e55e032c1f7
generated_at: 2026-12-19T06:25:55.456254+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/copy-style.spec.ts

## Purpose
A Vitest spec that enforces the house style of interface copy across every locale JSON file (`en` and `it`, root and per-module). It checks how ellipses, quotes and loading labels are written, and which words the copy avoids. Existing violations are tracked in reasoned "known hits" lists, so new violations fail the test and fixed strings must be removed from the lists.

## Key elements
- `Rule` / `Violation`: the five rules (`three-dots`, `typographic-mark`, `loading-label`, `placeholder`, `banned-term`) and the shape of a finding (rule, file, key, text, optional term).
- `flatten`: walks a locale tree into `[dottedKey, string]` pairs, using `a.b[0]` for array items.
- `lastSegment`, `isLoadingKey`, `isPlaceholderKey`, `hasArgument`: key and text classifiers. Loading keys are `loading`, `loading-state`, `…-loading` and `…-progress`. Placeholder keys are `placeholder` and `…-placeholder`. `hasArgument` detects `{arg}` placeholders.
- `violationsIn(file, tree)`: applies all rules to one locale file. The locale (`en` or `it`) comes from the file name and selects the banned terms from `COPY_TERMS`. Banned terms match as whole words, case-insensitively.
- `localeFiles()`: lists `src/locales/{en,it}.json` and `src/modules/<name>/locales/{en,it}.json`, keeping only files that exist.
- `real`: the violations found in the actual repo files.
- `idOf`: builds the id `<rule> <file> <key> [term]`.
- `KNOWN`: per rule, a `why` and a list of `[file, key, term?]` hits that exist today.
- `knownIds`: `KNOWN` flattened to ids. It skips `src/modules/*` entries when that module folder is absent, as in a core-tier build.
- `rulesOf`: test helper that runs `violationsIn` on a planted tree, defaulting to an `en` file.
- Test groups:
  - "the rules fire on a planted string" checks each rule on synthetic input.
  - "the locale files" checks the scan is non-empty, that no hit is missing from `KNOWN`, and that no `KNOWN` entry has stopped hitting.

## Relationships
- `shared/rules/copy-terms.yaml` (plus each module's own `copy-terms.yaml`) defines the banned words. The spec consumes them through the generated `COPY_TERMS` map.
- I found no direct use of `scripts/audit/ui-guidelines/register.yaml`, `tests/cross-cutting/module-map.spec.ts` or `tests/unit/scripts/mutation/ci/waves.spec.ts` in this file's content.

## Notes
- The ellipsis rule is `…`, not `...`. Straight `'` and `"` are the style, and `…` is the only typographic mark allowed. There is no non-breaking-space rule.
- A loading label with an `{argument}` only needs to contain `…`. Without an argument it must end with `…`.
- The `placeholder` list is empty today.
- `generic.loading-state` is listed under both `three-dots` and `loading-label`, so fixing it clears both lists.
- The test "lists only strings that still hit" fails when a string has been fixed but is still listed.
- Paths are resolved from `process.cwd()`, so tests must run from the repo root.
