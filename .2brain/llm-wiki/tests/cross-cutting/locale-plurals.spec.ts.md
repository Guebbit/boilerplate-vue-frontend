---
source: tests/cross-cutting/locale-plurals.spec.ts
source_sha256: 94df7b968df7de2b449601321e199c178468fd29eb1830ea1d23ac65bc80f6b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:38:27.891547+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/locale-plurals.spec.ts

## Purpose
A Vitest guard that enforces correct pluralization of counted messages across the app. Every locale message containing `{count}` must be a vue-i18n plural (`one | many`), and every `t()` call that passes `count` must also pass the plural number as its third argument. Without that argument, vue-i18n always picks the last form, so "1 order" would never be rendered. The rule is sourced from Emil Kowalski's `break-ui` ("a count of exactly 1").

## Key elements
- `localeFiles()`: lists `src/locales/{en,it}.json` plus `src/modules/<name>/locales/{en,it}.json`, keeping only files that exist.
- `flatten(value, key)`: flattens a locale JSON tree into `[dottedKey, string]` pairs.
- `singularCounts(files)`: returns `<file> <key>` for each message that has `{count}` but no `|`.
- `sourceFiles(directory)`: recursively lists `.ts` and `.vue` files under `src/`. It skips any `tests` directory and any file with `.generated.` in its name.
- `CLOSERS`: maps each opening bracket to its closing character.
- `argumentsAt(text, start)`: a small scanner that splits a call's top-level arguments. It tracks bracket nesting and skips whole string literals (including escaped quotes), so commas inside strings or nested brackets are ignored.
- `countsWithoutPlural(file, text)`: finds each `t(` call. It returns `<file>:<line>` when the second argument is an object literal with a `count` key and the call has no third argument.
- The `describe('locale plurals')` block has four tests:
  - No locale message with `{count}` lacks a plural form.
  - No `t()` call passes `count` without the plural number.
  - A sanity check that more than 10 locale files and more than 100 source files are found, so an empty scan cannot pass.
  - Unit checks of the detector on inline snippets: a multi-line call is flagged, and calls with a third argument, without `count`, or with a template-literal key are not.

## Relationships
No graph neighbors. The test is self-contained: it reads the repo's locale and source files directly from disk using `node:fs` and `node:path`, and uses only `vitest`. It does not import any application modules.

## Notes
- It must run from the repo root, because `ROOT` is `process.cwd()`.
- Only the `en` and `it` locales are checked.
- Detection is regex and text based. Only calls matching `\bt\(` whose second argument starts with `{` and contains `count` are flagged. A call that passes a variable as its options object is not caught.
- A message is treated as a plural if it contains `|` anywhere.
- The sanity thresholds (more than 10 locale files, more than 100 source files) will need updating if the codebase shrinks below them.
