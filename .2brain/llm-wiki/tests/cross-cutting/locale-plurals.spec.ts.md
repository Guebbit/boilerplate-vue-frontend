---
source: tests/cross-cutting/locale-plurals.spec.ts
source_sha256: da361dc5d9349dfe87aca0386b7df55e5173516493326bd37c302b1a09c454ad
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:40:09.641031+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/locale-plurals.spec.ts

## Purpose
A Vitest guard that enforces plural handling for counted messages in a vue-i18n app. Any locale message containing `{count}` must be a plural (`one | many`), and every `t()` call that passes `count` must also pass the plural number as its third argument. Without that argument, vue-i18n picks the last form regardless of count, so "1 order" would read "1 orders". The rule is credited to Emil Kowalski's `break-ui` guidance.

## Key elements
- `localeFiles()`: lists existing English and Italian locale JSON files (`<tag>.json` for `en` and `it`) in `src/locales/` and in each `src/modules/<name>/locales/`.
- `flatten(value, key)`: flattens a locale tree into `[dottedKey, string]` pairs.
- `singularCounts(files)`: returns `<file> <key>` for each message that has `{count}` but no `|`.
- `sourceFiles(directory)`: recursively lists `.ts` and `.vue` files under `src/`. It skips any `tests` directory and any file with `.generated.` in its name.
- `CLOSERS`: bracket-to-closer map used by the argument parser.
- `argumentsAt(text, start)`: a small hand-written scanner. It splits a call's top-level arguments from just after its `(`, tracks nested brackets, and skips quoted strings whole, including backslash-escaped quotes.
- `countsWithoutPlural(file, text)`: finds each `t(` call. It returns `<file>:<line>` when the second argument is an object literal with a `count` key and the call has no more than two arguments.
- Tests:
  - Every `{count}` message has a plural form.
  - Every `t()` call that passes `count` also passes the plural number.
  - Sanity check that the scans find at least one locale file and one source file, so an empty scan cannot pass.
  - Unit cases for the detector: a multi-line call with only `count` is flagged, and calls with a third argument, without `count`, or with a template-literal key are not.

## Relationships
Standalone: it has no graph neighbors and imports no project modules. It reads the repo directly through `node:fs`, relative to the working directory, which must be the repo root. It scans the locale JSON files under `src/locales/` and `src/modules/*/locales/`, and the `.ts`/`.vue` sources under `src/`.

## Notes
- Only the `en` and `it` locales are checked.
- Detection is textual (regex plus the bracket scanner), not AST-based. It matches `\bt\(` and checks for `count` only in an inline object literal as the second argument, so a `count` passed through a variable is not detected.
- Any message with `|` counts as plural. The check does not verify the number of forms.
- Failures are reported as lists of locations (`file key` or `file:line`) compared against `[]`.
