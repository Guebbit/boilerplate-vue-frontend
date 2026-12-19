---
source: scripts/audit/unused-locale-keys/scan.ts
source_sha256: 66400fc069e7b0bddea1bd4cd1a90d04fa336fbadf6118131cebd54d60c5cba6
context_sha256: c969826fa309140637f591daab279bf55cb0be1fe5aea84e187580b3cd4ebb43
generated_at: 2026-12-19T06:00:21.501365+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/unused-locale-keys/scan.ts

## Purpose
Report-only audit that finds locale keys nothing in the app reads: dead leftovers from refactors, or keys never wired to a component. Locale JSON has no compiler, so this scans the source text. It never blocks anything, and `report.ts` prints its result.

## Key elements
- `Dictionary`: a nested object type whose leaves are strings or arrays.
- `leafPathsOf(dictionary, prefix?)`: returns every dot-joined leaf path. An array counts as a single leaf, because `tm()`/`rt()` read it whole.
- `dynamicPrefixesOf(sourceText)`: returns the key prefixes the source builds dynamically. It matches template literals up to `${` (such as `` `generic.${code}` ``) and quoted strings ending in `.` or `-`.
- `unusedPaths(dictionary, haystack, prefixes)`: keeps the leaf paths that do not appear literally in the haystack and do not start with any dynamic prefix.
- `readDictionary(file)`: a private helper that parses one locale JSON file.
- `scanLocaleKeys()`: the entry point, which scans the repo in the working directory. It returns `{ unused, files }`:
  - `unused` holds one `file: dot.path` line per unused key.
  - `files` is the number of locale files read.

## Relationships
- `report.ts` consumes `scanLocaleKeys()` and prints the result.
- `tests/unit/scripts/audit/unused-locale-keys.spec.ts` presumably tests this module.
- The other listed neighbors (`scripts/lighthouse/evaluate.ts`, `src/kernel/registry.ts`, the layout-default, locale-parity and mutation waves specs) have no visible interaction in this file.

## Notes
- **Sources scanned:** `src/**/*.vue` and `src/**/*.ts`.
- **Locale files:** `src/locales/*.json` and `src/modules/*/locales/*.json`.
- **What counts as used:** a key is used if its dot-path appears literally in the source. It also counts as used if the path appears in any dictionary's stringified JSON, which covers linked messages like `@:a.b.c`.
- **Self-matches:** the haystack includes the dictionary being checked. This is a substring match, so a leaf path can match inside another entry's string, or inside a longer path in the same stringified dictionary.
- **Deliberately permissive:** the exemption is broad, so any quoted string ending in `.` or `-` exempts every key sharing that prefix. This can hide genuinely unused keys, and the module header says this is on purpose.
- **Matching is textual:** `.includes` on paths, with no AST parsing.
- **Glob use:** it uses `globSync` from `node:fs` and resolves paths relative to the current working directory.
