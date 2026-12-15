---
source: scripts/contracts/shared-rules/rules.ts
generated_at: 2026-12-15T05:14:13.494604+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/shared-rules/rules.ts

## Purpose
Declares the Zod schema for every frontend-owned rules file under `shared/rules/`, plus what each one generates. Adding a rule means one schema and one row in `SHARED_RULES`. `generate-shared-rules.ts` also exports each schema as JSON Schema, so other frontends can validate the same files without Zod.

## Key elements
- `browserStorageSchema` / `BrowserStorageRules`: strict schema for `browser-storage.yaml`, both the shared one and each module's own. `items` is a record keyed by a camelCase id. Each item has `name`, `setter` (`frontend` or `library`), `kind` (`cookie`, `localStorage` or `sessionStorage`), `necessity` (`necessary` or `consent`) and `group` (from `STORAGE_GROUPS`). It also has an optional `when` (`analytics` or `faro`).
- `syncedCookiesSchema` / `SyncedCookies`: the slice of the backend's synced `contracts/cookies.yaml` this repo reads. Rows are loose objects, so new backend fields don't break the build. `setter` must be `backend`, `kind` must be `cookie`, and `necessity` must be `necessary`.
- `staticPagesSchema`: a non-empty array of lowercase page names with no duplicates.
- `buildStaticPages(load, modulesWith)`: concatenates the shell's pages with each module's `static-pages.yaml` pages, in folder-name order. Throws if a page is declared twice.
- `copyTermsSchema`: per two-letter locale, a map from an avoided word to the word used instead. A locale must list at least one term, and no term may map to itself.
- `buildCopyTerms(load, modulesWith)`: merges the shared `copy-terms.yaml` with module fragments, per locale. Throws if a word is declared twice in the same locale.
- `LoadRules` and `ModulesWith`: function types for reading and validating one YAML by repo-relative path, and for listing the module folders that carry a given file.
- `SharedRule`: the shape of a registry row. Its fields are `source`, `schema`, an optional `derive`, `inputs` (listed in the generated file's header) and `generate` (a `GenerateSpec`).
- `SHARED_RULES`: the registry, with three entries: `browser-storage`, `static-pages` and `copy-terms`. It is declared `as const satisfies Record<string, SharedRule>`.

## Relationships
- `generate-shared-rules.ts` consumes `SHARED_RULES`. It generates the output files and exports each schema as JSON Schema.
- `browser-storage.ts` provides `buildBrowserStorage` and `STORAGE_GROUPS`. The `browser-storage` entry's `derive` calls the former with the shared file, the per-module files and the synced cookies. The latter drives the `group` enum.
- `generate-spec.ts` provides the `GenerateSpec` type for each entry's `generate` field.
- `tests/unit/scripts/contracts/shared-rules.spec.ts` is a test neighbor in the graph. The file doesn't show what it covers.

## Notes
- Generated output paths declared in the registry:
  - `browser-storage` declares `src/infrastructure/browser-storage.generated.ts`, exporting `BROWSER_STORAGE_DATA` (field `items`) and `BROWSER_STORAGE_NAMES` (field `names`).
  - `static-pages` declares `src/infrastructure/static-pages.generated.ts`, exporting `STATIC_PAGE_NAMES`.
  - `copy-terms` declares `tests/support/copy-terms.generated.ts`, exporting `COPY_TERMS`.
- Module fragments are read from `src/modules/<module>/<file>.yaml`.
- Strict schemas reject unknown keys. Only the synced cookies schema is loose.
- `syncedCookiesSchema` uses a `necessity` literal on purpose. The frontend table has no word for the backend's `preference`, so a build that fails is how that gets noticed.
- `derive` is optional. Without it, the YAML stands alone. When present, it builds the generated constants' document from more than the YAML.
