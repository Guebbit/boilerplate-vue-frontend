---
source: tests/cross-cutting/locale-plurals.spec.ts
source_sha256: da361dc5d9349dfe87aca0386b7df55e5173516493326bd37c302b1a09c454ad
context_sha256: 75908159e6cd46790918ac6fd9aa511b63eded08338206754bbb063897f4d570
generated_at: 2026-12-19T04:34:30.563434+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/locale-plurals.spec.ts

## Purpose
A cross-cutting Vitest spec that enforces plural handling for counted messages in the app's i18n. Every locale message containing `{count}` must be a vue-i18n plural (`one | many`), and every `t()` call that passes `count` must also pass the plural number as its third argument. Without the third argument, vue-i18n picks the last form whatever the count, so "1 order" would read "1 orders". The rule is based on Emil Kowalski's `break-ui` guidance and the vue-i18n pluralization docs.

## Key elements
- `localeFiles()`: lists existing `en` and `it` JSON files in `src/locales/` and in each `src/modules/<name>/locales/`.
- `flatten(value, key)`: flattens a locale tree into `[dottedKey, string]` pairs.
- `singularCounts(files)`: returns `<file> <key>` for each message that contains `{count}` but no `|`.
- `sourceFiles(directory)`: recursively collects `.ts` and `.vue` files under `src/`. It skips `tests` directories and files with `.generated.` in the name.
- `CLOSERS`: maps each opening bracket to its closing bracket.
- `argumentsAt(text, start)`: a small scanner that splits a call's top-level arguments from just after its `(`. It tracks bracket nesting and skips whole string literals (`'`, `"`, backtick), including escaped quotes.
- `countsWithoutPlural(file, text)`: finds each `t(` call. It returns `<file>:<line>` when the second argument is an object literal with a `count` key and the call has no third argument.
- Tests in `describe('locale plurals')`:
  - Every `{count}` message has a plural form.
  - Every `t()` call that passes a count also passes the plural number.
  - A sanity check that both scans find files, so an empty scan cannot pass.
  - Unit cases for the detector: a multiline call with only `count` is flagged. Calls with `count` plus a third argument, calls with no `count` (even with commas inside strings), and template-literal keys are not flagged.

## Relationships
The listed neighbor, `tests/unit/scripts/mutation/ci/waves.spec.ts`, is not imported or referenced by this file. It has no direct interaction with this spec. This spec reads `src/` files and locale JSON directly from disk.

## Notes
- Tests must run from the repo root, because `ROOT` is `process.cwd()`.
- Only the `en` and `it` locales are checked.
- The `t()` detection is regex and text based, not AST based. It matches `\bt\(` and only recognizes a second argument that starts with `{` and has a `count` key. A call with a variable as its second argument is not checked.
- Any call with more than two arguments counts as passing the plural number.
- A message with `|` but no real plural semantics passes the locale check, since only `|` presence is tested.
