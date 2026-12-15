---
source: tests/cross-cutting/mutation-safe-imports.spec.ts
source_sha256: 9e4f1317963300834016e2aae3b5bf360252951d1e71677303a15a080989d482
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:39:44.582588+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/mutation-safe-imports.spec.ts

## Purpose
A static guard test that makes sure every risky import specifier in Stryker's `mutate` scope carries a `Stryker disable` directive. Stryker's template-literal `StringLiteral` mutation can rewrite `` import(`...${x}`) `` to ``import(``)``. It can also mangle `import.meta.glob('...')` arguments. Vite then can't transform the instrumented build, so `npm run test:mutation` fails in the dry run. The error is `ERR_LOAD_URL` or a parse error that names a file that plainly exists, and it is easy to misread. This test catches the problem cheaply and names the exact line to fix.

## Key elements
- `PROJECT_ROOT`: `process.cwd()`. It is used instead of `import.meta.url` because Vite serves the module under vitest, so that URL isn't a `file:` URL.
- `readMutateScope()`: reads `stryker.config.json`, splits `mutate` into include globs and `!`-prefixed excludes, and returns the sorted matching files via `globSync`.
- `withoutLineComments(source)`: blanks out `//` comments but keeps line counts and columns. Comments that merely describe these shapes aren't matched.
- `UNSAFE_SPECIFIERS`: two regexes.
  - `import.meta.glob(`.
  - `import(` followed by a template literal. It allows leading block-comment hints and line wrapping. The comment body uses a per-character negative lookahead instead of a lazy match to avoid ReDoS (CodeQL js/redos).
- `Specifier`: an interface with `{file, line, kind, guarded}`.
- `isGuarded(lines, line)`: walks upward through the contiguous comment lines (`//`, `*`, `/*`) directly above the line. It returns true if any contains `Stryker disable`, and false at the first non-comment line.
- `findSpecifiers(file)`: finds all unsafe specifiers in one file and records their line, kind and guard state.
- `mutateScope` / `specifiers`: computed once at module load across the whole scope.
- Tests, in `describe('import specifiers inside the mutate scope')`:
  - A sanity test that at least one specifier exists, with both kinds present. A broken matcher therefore can't pass silently.
  - An assertion that the list of unguarded `file:line (kind)` entries is empty.

## Relationships
This file has no graph neighbors and imports no project modules. It depends only on `node:fs`, `node:path` and `vitest`.

## Notes
- The scope comes from the config, not a hardcoded list, so widening `mutate` widens this sweep automatically.
- Plain `import('./x')` strings need no guard, because Stryker's string-literal mutator skips strings whose parent is an `import()` call.
- Unguarded entries are listed rather than counted, so a failure message gives a fixable `file:line`.
- A directive's comment block must be contiguous and end on the line directly before the code, which matches how Babel attaches leading comments.
