---
source: tests/cross-cutting/mutation-safe-imports.spec.ts
source_sha256: 9e4f1317963300834016e2aae3b5bf360252951d1e71677303a15a080989d482
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:41:12.047086+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/mutation-safe-imports.spec.ts

## Purpose
A static guard for the Stryker mutation setup. Stryker's template-literal `StringLiteral` mutation (and its handling of `import.meta.glob` arguments) turns import specifiers like `` import(`@/locales/${locale}.json`) `` into `` import(``) `` or `import.meta.glob('')`. Vite cannot transform the result, so `npm run test:mutation` fails in the dry run with a misleading sandbox error (`ERR_LOAD_URL` or a parse error) before any mutant is tested. This test catches the problem cheaply by requiring a `Stryker disable` directive above every such specifier in the mutate scope, and it names the file and line to fix.

## Key elements
- `PROJECT_ROOT`: `process.cwd()`. It is used instead of `import.meta.url` because Vite serves the module under vitest, so that URL is not a `file:` URL.
- `readMutateScope()`: reads `mutate` from `stryker.config.json`. It splits the entries into includes and `!`-prefixed excludes, then returns the sorted `globSync` result. The scope is read from the config, so widening `mutate` widens this sweep automatically.
- `withoutLineComments(source)`: blanks out `//` comments while preserving line and column positions. Comments that merely mention these shapes are therefore not matched.
- `UNSAFE_SPECIFIERS`: two regexes.
  - `import.meta.glob(`.
  - `import(` followed by a template literal. It allows block-comment hints before the backtick and a call wrapped onto the next line. The comment-skipping part uses a per-character negative lookahead instead of a lazy match, to avoid ReDoS (CodeQL js/redos).
- `Specifier`: interface with `file`, `line`, `kind` and `guarded`.
- `isGuarded(lines, line)`: walks upward from the line above the match through contiguous comment lines (`//`, `*`, `/*`). It returns true if any contains `Stryker disable`, and false at the first non-comment line.
- `findSpecifiers(file)`: returns every match in a file with its line, kind and guard state.
- Tests, in the `import specifiers inside the mutate scope` describe block:
  - A sanity test that at least one specifier of each kind is found, so a broken matcher cannot pass silently.
  - A test that asserts the list of unguarded `file:line (kind)` strings is empty. The strings are listed rather than counted so the failure names the line.

## Relationships
No graph neighbors. It is self-contained and imports only `node:fs`, `node:path` and `vitest`.

## Notes
- A plain `import('./register')` with a string literal is not mutated by Stryker and needs no guard.
- A directive counts only if the comment block is contiguous and ends on the line directly above the code. A blank or code line breaks the walk upward.
- Detection is regex-based and line-oriented. Only `//` comments are stripped, so block-comment text that mentions these shapes could still be matched.
- The sanity test requires the mutate scope to contain at least one `import.meta.glob` and one template-literal dynamic import. If the codebase no longer has either, that test fails.
