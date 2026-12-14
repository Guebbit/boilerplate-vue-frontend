---
source: tests/unit/scripts/audit/shallow-candidates.spec.ts
source_sha256: 658316b0d62e04cd42b47ae9fe5bcb012e53bad545e58a1d449c7f95c0f4622f
context_sha256: a3a4d3d5765914fcb5107142d8357165272454da1d94ad0db90eef6a00e25779
generated_at: 2026-12-14T09:14:35.260342+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/shallow-candidates.spec.ts

## Purpose
Unit tests for `findShallowCandidates`, the analysis behind the `code-shape` audit. Each case builds a tiny in-memory TypeScript program, so the expected counts can be verified by eye. The tests pin down what gets listed as a "shallow" candidate and what is deliberately left out.

## Key elements
- `ROOT` — the virtual repo root (`/repo`) that every in-memory file lives under.
- `analyse(files, scope = ['src'])` — builds a program from a repo-relative path → source map using a custom `ts.CompilerHost`, then returns `findShallowCandidates(program, ROOT, scope)` as a `ShallowReport`.
  - The host uses `noLib: true`, ESNext modules and Bundler resolution.
  - Source files are created with parent pointers set, because the analysis walks up the tree.
- `namesOf(entries)` — maps a candidate list to names, or to file paths for file entries.
- Test groups, one per report field:
  - `smallAndRare`:
    - Lists a short function (body of at most three lines) with one or two users, along with `referencedFrom`.
    - Counts a renamed import as a use of the same function.
    - Counts a test file as a user but never lists anything inside it.
    - Leaves out functions with more than two users, with no users (dead code is knip's job), or with bodies longer than three lines.
    - Never lists functions inside a module's own `tests` folder.
  - `passThroughs`:
    - Reports a body that only forwards its own parameters and records `forwardsTo` (e.g. `repo.find`, `Math.max`).
    - Excludes partial applications, reorderings and block bodies that do more than one thing.
  - `optionalNeverPassed`:
    - Lists optional or defaulted parameters that no call site supplies.
    - Excludes a parameter once any caller passes it, or when the function is also passed as a callback.
  - `lazyFiles`:
    - Lists a file with one export and one importer, with the shape `{ file, exports, importedBy, published }`.
    - Excludes files with more than two exports and the files the module layout requires (e.g. `routes.ts` in a module).
  - `published`:
    - A module barrel's re-exports mark functions and files as published, including through an intermediate `index`.
    - A named re-export publishes only that name, not the whole file.
    - An aliased re-export (`export { listed as shown }`) resolves back to the source name.
    - The remaining cases in this group are not covered here.

## Relationships
- Imports `findShallowCandidates` and the `ShallowReport` type from `scripts/audit/code-shape/scripts/shallow-candidates.ts`, the only module under test.
- Uses the `typescript` compiler API directly to build the programs it feeds to that module.

## Notes
- Source text is passed as single-line strings with `\n` escapes, so line numbers and `bodyLines` in assertions depend on those exact strings.
- The report's `smallAndRare` items carry `name`, `file`, `line`, `bodyLines`, `references`, `referencedFrom` and `published`.
