---
source: tests/unit/scripts/document-facts.spec.ts
source_sha256: 3516ad74599e61aa70363080b6f0a255cc25e5950538edd846f438cbeba3d88b
context_sha256: a3929aa8d90eb8aa55ae4ea6843c561dadde93fc4272276dbb3fffec7b46ec21
generated_at: 2026-12-14T09:16:33.466626+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/document-facts.spec.ts

## Purpose
Vitest unit tests for `scripts/docs/document-facts.ts`, the pure half of the docs-reference check. Each rule is exercised with a small fixture page, so a rule that stops recognizing what it targets fails here instead of silently passing a real docs tree.

## Key elements
- **`npmScriptsCited` / `missingScripts`**: Tests that `npm run <script>` is read from prose, inline code spans and fences, with the argument list dropped. They also test that only scripts absent from the known set are flagged, as `{ page, problem }` findings.
- **`listedPackages` / `staleListings`**: Tests that only the `Packages` column of a markdown table is read, and only package-shaped spans (including scoped names). A listed package that is not installed is flagged.
- **`fencedContractImports` / `unknownContractImports`**: Tests that imports are read only from code fences, not from inline prose. The `type` marker and `as` aliases are dropped. A name that the contract module (`@api`, `@api/schemas`) does not export is flagged.
- **`exportedNames`**: Tests that it returns top-level `export interface`, `type`, and `const` names, in order. An indented (nested) export is ignored.
- **`missingFrontMatter`**: Tests with a local `page(text, path)` helper that builds a fixture page with a default path under `docs/build`. It accepts a known `type` with a non-empty known `audience`. It reports a missing block, an unknown type, and a missing, empty or unknown audience. It leaves `docs/index.md` (home page, `layout: home`) alone.

## Relationships
Imports every function it tests from `scripts/docs/document-facts.ts`. It has no other dependencies beyond `vitest`. The functions are pure, so the tests need no filesystem access.

## Notes
- Findings have the shape `{ page, problem }`. Tests assert the exact problem strings for the script, package and import rules. The front-matter tests match only on substrings such as `` `type` must be one of`` and `` `audience` must be a non-empty list``.
- `exportedNames` returns a set, which the test spreads into an array to compare order.
