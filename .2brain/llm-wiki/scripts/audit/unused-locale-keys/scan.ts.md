---
source: scripts/audit/unused-locale-keys/scan.ts
source_sha256: 66400fc069e7b0bddea1bd4cd1a90d04fa336fbadf6118131cebd54d60c5cba6
context_sha256: c87b6f7c85e7cbdffba9d2967bc4797160c7fac869f602b81ebe258144306333
generated_at: 2026-12-14T09:29:13.756656+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/unused-locale-keys/scan.ts

## Purpose
Report-only audit that finds locale keys nothing in the app reads. Locale JSON has no compiler, so dead or misplaced keys (leftovers from refactors, or never wired to a component) can only be found by scanning source text. `report.ts` prints the result; nothing here blocks anything, so the heuristics are deliberately permissive.

## Key elements
- `Dictionary` — type for a parsed locale file: nested objects whose leaves are strings or arrays.
- `leafPathsOf(dictionary, prefix?)` — returns dot-joined leaf paths. An array counts as a single leaf, since `tm()`/`rt()` read it whole.
- `dynamicPrefixesOf(sourceText)` — extracts prefixes the source builds dynamically. It matches template literals up to `${`, and quoted strings that start with a lowercase letter and end in `.` or `-`.
- `unusedPaths(dictionary, haystack, prefixes)` — keeps leaves whose path is not a substring of the haystack and does not start with any dynamic prefix.
- `readDictionary(file)` — private; reads and parses one locale JSON file.
- `scanLocaleKeys()` — entry point. It works from the current working directory and returns `{ unused, files }`: `unused` is `file: dot.path` lines, and `files` is the number of locale files read.

## Relationships
- `report.ts` consumes `scanLocaleKeys()` and prints its output.
- `tests/unit/scripts/audit/unused-locale-keys.spec.ts` is the unit test for this audit.
- The other neighbors (`scripts/lighthouse/evaluate.ts`, `src/kernel/registry.ts`, `tests/unit/app/layout-default.spec.ts`, `tests/unit/i18n/locale-parity.spec.ts`) do not appear in this file's code, so no interaction is visible here.

## Notes
- Source set: `src/**/*.vue` and `src/**/*.ts`, joined into one string.
- Locale set: `src/locales/*.json` and `src/modules/*/locales/*.json`.
- The haystack is the source text plus every dictionary stringified. A key therefore counts as used if another entry's string mentions its path, such as a linked message `@:a.b.c`.
- A key's own dictionary is in the haystack, and the match is a plain substring `includes`. A key can therefore match inside the JSON-stringified dictionary or as a substring of a longer path. This is another way the audit errs toward calling keys "used".
- Dynamic-prefix detection is broad. Any quoted string ending in `.` or `-` exempts every key beneath it.
- Uses `globSync` from `node:fs`, so it needs a Node version that provides it.
