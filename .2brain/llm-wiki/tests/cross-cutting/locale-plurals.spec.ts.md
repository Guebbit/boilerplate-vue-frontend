---
source: tests/cross-cutting/locale-plurals.spec.ts
source_sha256: 94df7b968df7de2b449601321e199c178468fd29eb1830ea1d23ac65bc80f6b1
context_sha256: 75908159e6cd46790918ac6fd9aa511b63eded08338206754bbb063897f4d570
generated_at: 2026-12-19T06:26:54.705657+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/locale-plurals.spec.ts

## Purpose
A Vitest guard that keeps count-bearing messages grammatically correct ("1 order", never "1 orders"). It scans the app's locale JSON files and its source files, and fails if a `{count}` message lacks a vue-i18n plural form. It also fails if a `t()` call passes `count` without the plural number as its third argument. The rules come from Emil Kowalski's `break-ui` guidance and the vue-i18n pluralization docs.

## Key elements
- `localeFiles()`: lists `src/locales/{en,it}.json` plus `src/modules/<name>/locales/{en,it}.json`, keeping only files that exist.
- `flatten()`: turns a locale tree into `[dottedKey, string]` pairs.
- `singularCounts(files)`: returns `<file> <key>` for each message that contains `{count}` but no `|`.
- `sourceFiles(directory = 'src')`: recursively lists `.ts` and `.vue` files under `src/`. It skips directories named `tests` and any file with `.generated.` in its name.
- `CLOSERS`: maps each opening bracket to its closing one.
- `argumentsAt(text, start)`: a small hand-written parser. It returns the top-level arguments of a call, tracking bracket nesting and skipping quoted strings (including backtick and escaped quotes), so commas inside strings or brackets don't split arguments.
- `countsWithoutPlural(file, text)`: finds every `t(` call. It flags `<file>:<line>` when the second argument is an object literal containing `count` and the call has no more than two arguments.
- Tests:
  - Every `{count}` message has a plural form.
  - Every `t()` call that passes a count also passes the plural number.
  - A sanity check on scan size: more than 10 locale files and more than 100 source files.
  - Unit cases for the detector: a multi-line call is flagged; calls with a plural number, with no `count`, or with a template-literal key are not.

## Relationships
The graph lists `tests/unit/scripts/mutation/ci/waves.spec.ts` as a neighbor. This file does not import it or share any code with it. It is self-contained and uses only `vitest`, `node:fs` and `node:path`.

## Notes
- Paths resolve against `process.cwd()`, so tests must run from the repo root.
- Detection is regex and text based, not AST based. It matches `\bt\(` and requires the second argument to start with `{` and contain `count` as a key. A call that passes its options through a variable is not caught.
- Only the `en` and `it` locales are checked.
- The "reads the real files" test stops an empty or misconfigured scan from passing silently.
