---
source: tests/unit/scripts/document-facts.spec.ts
source_sha256: 3516ad74599e61aa70363080b6f0a255cc25e5950538edd846f438cbeba3d88b
context_sha256: a3929aa8d90eb8aa55ae4ea6843c561dadde93fc4272276dbb3fffec7b46ec21
generated_at: 2026-12-14T12:32:22.392215+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/document-facts.spec.ts

## Purpose
Vitest unit tests for `scripts/docs/document-facts.ts`, the pure (I/O-free) half of the docs-reference check. Each rule is driven with a small fixture page, so a rule that can no longer detect what it is meant to detect fails here instead of silently passing a real docs tree.

## Key elements
- **`npmScriptsCited` / `missingScripts`**: Tests that `npm run <script>` is read from prose, inline code spans and fenced blocks, with the `-- args` tail dropped. Also tests that only scripts absent from the known set are reported, as `{ page, problem }`.
- **`listedPackages` / `staleListings`**: Tests that only the "Packages" column of a markdown table is read, and only package-shaped backtick spans (including scoped names). A listed package that is not installed is flagged.
- **`fencedContractImports` / `unknownContractImports`**: Tests that imports are read only from code fences, not prose. The `type` marker and any `as` alias are dropped. A name that a contract module (`@api`, `@api/schemas`) does not export is flagged.
- **`exportedNames`**: Tests that top-level `export interface`, `type`, and `const` declarations are collected (including `as const` objects). Indented, nested exports are ignored.
- **`missingFrontMatter`**: Tests front-matter validation:
  - A valid `type` plus a non-empty, known `audience` list passes.
  - A missing block, an unknown `type`, or a missing, empty or unknown `audience` is reported.
  - A page at `docs/index.md` with `layout: home` front matter is skipped.
- **`page(text, path?)`**: Local helper that builds a fixture `{ path, text }` page. The default path is a fixture string under `docs/build/`, used only as test data.

## Relationships
Imports all eight functions under test from `scripts/docs/document-facts.ts` and exercises them only with in-memory fixtures, with no filesystem access. Findings are asserted as `{ page, problem }` objects.

## Notes
- Problem messages are asserted verbatim for the script, package and import rules. The front-matter tests only check substrings (`` `type` must be one of ``, `` `audience` must be a non-empty list ``).
- `exportedNames` returns an iterable (spread into an array in the test), and the test expects declaration order to be preserved.
