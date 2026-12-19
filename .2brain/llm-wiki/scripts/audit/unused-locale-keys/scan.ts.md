---
source: scripts/audit/unused-locale-keys/scan.ts
source_sha256: 66400fc069e7b0bddea1bd4cd1a90d04fa336fbadf6118131cebd54d60c5cba6
context_sha256: c969826fa309140637f591daab279bf55cb0be1fe5aea84e187580b3cd4ebb43
generated_at: 2026-12-19T04:22:06.125137+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/unused-locale-keys/scan.ts

## Purpose
Report-only audit that finds locale keys nothing in the app reads. Locale JSON has no compiler, so dead or misplaced keys (leftovers from refactors, or never wired to a component) can only be found by reading the source. `report.ts` prints the result. Nothing is blocked by it.

## Key elements
- `Dictionary`: type for a parsed locale file, meaning nested objects whose leaves are strings or arrays.
- `leafPathsOf(dictionary, prefix?)`: returns dot-joined leaf paths. An array counts as one leaf, because `tm()`/`rt()` read it whole.
- `dynamicPrefixesOf(sourceText)`: collects key prefixes the source builds dynamically. It matches template literals up to `${`, and quoted strings that start with a lowercase letter and end in `.` or `-`.
- `unusedPaths(dictionary, haystack, prefixes)`: keeps leaves whose full dot-path is not a substring of the haystack and does not start with any dynamic prefix.
- `readDictionary(file)`: private helper that parses one JSON file.
- `scanLocaleKeys()`: entry point that scans the working directory and returns `{ unused, files }`.
  - `unused` holds `file: dot.path` lines.
  - `files` is the number of locale files read.

## Relationships
- `report.ts` is the consumer. It prints the output of `scanLocaleKeys()`.
- `tests/unit/scripts/audit/unused-locale-keys.spec.ts` is the unit test for this audit.
- `tests/unit/i18n/locale-parity.spec.ts` covers locale files, which are the same inputs this scan reads.
- The other neighbors (`scripts/lighthouse/evaluate.ts`, `src/kernel/registry.ts`, `tests/unit/app/layout-default.spec.ts`, `tests/unit/scripts/mutation/ci/waves.spec.ts`) have no interaction visible in this file.

## Notes
- **Source scanned:** `src/**/*.vue` and `src/**/*.ts`, joined into one string.
- **Locale files:** `src/locales/*.json` and `src/modules/*/locales/*.json`.
- **Used keys:** a key counts as used if its literal dot-path appears anywhere in the source, or inside any dictionary's stringified JSON. The second case covers linked messages such as `@:a.b.c`. Because the haystack includes the key's own dictionary, a path that appears in a value of any dictionary counts as used.
- **Permissive on purpose:** any key under a dynamic prefix is exempt, and the prefix match is loose. A prefix can come from any quoted string in `src/` that ends in `.` or `-`, so some truly unused keys will go unreported.
- **Runtime requirement:** it uses `globSync` from `node:fs` and paths relative to the current working directory, so it must run from the repo root.
