---
source: scripts/audit/unused-locale-keys/scan.ts
source_sha256: 66400fc069e7b0bddea1bd4cd1a90d04fa336fbadf6118131cebd54d60c5cba6
context_sha256: c87b6f7c85e7cbdffba9d2967bc4797160c7fac869f602b81ebe258144306333
generated_at: 2026-12-14T07:41:26.027221+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/unused-locale-keys/scan.ts

## Purpose
Report-only audit that finds locale keys nothing in the app reads. Locale JSON files have no compiler, so unused keys (refactor leftovers or never-wired keys) can only be found by scanning source text. This module does the scan. `report.ts` prints the result, and nothing here blocks anything.

## Key elements
- `Dictionary`: type for a parsed locale file, nested objects whose leaves are strings or arrays.
- `leafPathsOf(dictionary, prefix?)`: returns every dot-joined leaf path. An array counts as one leaf, because `tm()`/`rt()` read it whole.
- `dynamicPrefixesOf(sourceText)`: collects prefixes the source builds dynamically. These are template literals up to `${` (`` `generic.${code}` ``) and quoted strings ending in `.` or `-`.
- `unusedPaths(dictionary, haystack, prefixes)`: returns leaves whose path is not a substring of `haystack` and does not start with any dynamic prefix.
- `readDictionary(file)`: private helper that parses one JSON file.
- `scanLocaleKeys()`: entry point. It scans the working directory and returns `{ unused, files }`. `unused` holds `file: dot.path` lines and `files` is the number of locale files read.

## Relationships
- `report.ts` is the consumer. It calls `scanLocaleKeys()` and prints the output.
- `tests/unit/scripts/audit/unused-locale-keys.spec.ts` is the unit test for this module.
- The other listed neighbors (`scripts/lighthouse/evaluate.ts`, `src/kernel/registry.ts`, `layout-default.spec.ts`, `locale-parity.spec.ts`) have no visible interaction in this file's code.

## Notes
- A key counts as used if its full dot-path appears literally in `src/**/*.vue` or `src/**/*.ts`. It also counts as used if the path appears inside any dictionary's stringified content, which covers linked messages like `@:a.b.c`.
- The haystack includes every dictionary, including the one being checked. A key's own path is not a JSON string value, so it is not matched by its own entry. A match inside another entry's string value does count.
- Matching is plain substring (`includes`), and dynamic-prefix matching is deliberately permissive. Any quoted string ending in `.` or `-` exempts all keys starting with it, so false negatives are expected.
- Locale files come from `src/locales/*.json` and `src/modules/*/locales/*.json`. Paths are relative to the current working directory.
- It uses `globSync` from `node:fs`.
