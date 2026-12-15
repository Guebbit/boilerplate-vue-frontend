---
source: tests/cross-cutting/copy-style.spec.ts
source_sha256: d69f96a0be97a571fcfb99391d76fb14a2e74a9a9ed4f02d982aa0f8c51f265f
context_sha256: 23a70a1d57c8a6a073a91f3215535228d485f4162dfdc189c7b076c82ec7d7ca
generated_at: 2026-12-14T11:36:22.676198+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/copy-style.spec.ts

## Purpose
A Vitest spec that enforces the house style of interface copy across every locale JSON file (the root `en`/`it` locale files under `src/locales/` plus each module's `en`/`it` locale files under `src/modules/<name>/locales/`). It checks how ellipses, quotes and loading labels are written, and which words the copy avoids. Existing violations are tracked in reasoned "known hits" lists, so new violations fail the test and fixed strings must be removed from the lists.

## Key elements
- **Rules** (`Rule` type): `three-dots`, `typographic-mark`, `loading-label`, `placeholder`, `banned-term`.
  - `three-dots`: text contains `...` instead of `…`.
  - `typographic-mark`: text contains any of `’ ‘ “ ” « »`. Straight `'` and `"` are the house style.
  - `loading-label`: a loading key must end with `…`. If the text has a `{arg}`, it only needs to contain `…`.
  - `placeholder`: a placeholder key must contain `…`.
  - `banned-term`: a whole-word, case-insensitive match against the locale's terms.
- `Violation`: the rule, file, dotted key and text, plus the banned `term` where relevant.
- `flatten`: turns a locale tree into `[dottedKey, string]` pairs. Array items use `a.b[0]`.
- `lastSegment`, `isLoadingKey`, `isPlaceholderKey`, `hasArgument`: key and text classifiers.
  - Loading keys are `loading`, `loading-state`, `…-loading` and `…-progress`.
  - Placeholder keys are `placeholder` and `…-placeholder`.
- `violationsIn(file, tree)`: returns every violation in one locale file. The locale is taken from the file's basename (`en` or `it`), and it selects the banned terms from `COPY_TERMS`.
- `localeFiles()`: lists the existing locale files, skipping any that are missing.
- `real`: the violations found in the actual files.
- `idOf`: builds the id `<rule> <file> <key> [term]`.
- `KNOWN`: per rule, a `why` and the `[file, key, term?]` hits that exist today. `placeholder` has none.
- `knownIds`: `KNOWN` flattened to ids. It drops entries under `src/modules/<x>` when that module folder doesn't exist, as in a core-tier build.
- `rulesOf`: test helper that returns the rules a planted string breaks. It defaults to an `en` file.

## Relationships
- `shared/rules/copy-terms.yaml` is the source of the banned-word list the `banned-term` rule uses. The header says the list is that file plus each module's own `copy-terms.yaml`.
- `scripts/audit/ui-guidelines/register.yaml` and `tests/cross-cutting/module-map.spec.ts` are graph neighbors. The file shows no direct interaction with either. The `WIG:` references in the header are presumably guideline ids.

## Notes
- The tests come in two groups:
  - **Planted strings**: these check that each rule fires and that valid strings pass.
  - **Real files**: these check that the scan isn't empty, that there are no unlisted hits, and that every `KNOWN` entry still hits.
- The last two checks make the lists ratchet-only. Fixing a string without removing its entry also fails.
- `generic.loading-state` appears under both `three-dots` and `loading-label`, and is fixed with them together.
- `kpi-status-loading` is listed under `loading-label` as a status word rather than a message about work in flight.
- No non-breaking-space rule exists. A plain space is used.
- Banned terms apply only to the file's own locale. For example, `Clicca qui` is flagged in an `it` locale file but not in an `en` one.
- The tests read files relative to `process.cwd()`, so they must run from the repo root.
