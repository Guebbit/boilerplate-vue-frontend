---
source: scripts/contracts/shared-rules/rules.ts
source_sha256: 660173dbf9b6625fb77f3571113a64a930429ffb0c01f2a233a96c4448da5533
context_sha256: 02d309ad2402ab29ffe553bccc37f0f86cf7816d058056f47af231519ea0561a
generated_at: 2026-12-24T23:15:04.859907+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/shared-rules/rules.ts

## Purpose
Single registry of every frontend-owned rules file under `shared/rules/`. For each file it defines the Zod schema that validates the YAML, an optional step that merges in other sources, and a spec for the TypeScript constants generated from it. Adding a rule means adding one schema and one row in `SHARED_RULES`. `generate-shared-rules.ts` also exports each schema as JSON Schema so other frontends can validate the same files without Zod.

## Key elements
- `browserStorageSchema` / `BrowserStorageRules`: shape of `browser-storage.yaml`, for the shared file and for each module's own copy. It holds an `items` record keyed by a camelCase id. Each item has `name`, `setter` (`frontend` or `library`), `kind` (`cookie`, `localStorage` or `sessionStorage`), `necessity` (`necessary` or `consent`), `group` (from `STORAGE_GROUPS`) and an optional `when` (`analytics` or `faro`).
- `syncedCookiesSchema` / `SyncedCookies`: the slice of the backend's synced cookies contract that this repo reads. Rows use `z.looseObject`, so new backend fields don't break the build. `setter` must be `backend`, `kind` must be `cookie`, and `necessity` must be `necessary`.
- `staticPagesSchema`: a non-empty array of lowercase `[a-z]+` page names. A refinement rejects duplicates.
- `buildStaticPages(load, modulesWith)`: concatenates the shell's pages and then each module's `static-pages.yaml` pages, in module-folder order. It throws if a page is declared twice.
- `copyTermsSchema`: per two-letter locale, a map from an avoided word to the word the copy uses instead. Each locale must list at least one term, and no term may be replaced by itself.
- `buildCopyTerms(load, modulesWith)`: merges the shared and per-module `copy-terms.yaml` files per locale, with shared terms first. It throws if a word is declared twice in one locale.
- `LoadRules` and `ModulesWith`: function types for reading and validating a YAML by repo-relative path, and for listing the module folders that carry a given file.
- `SharedRule`: the row interface. Its fields are `source`, `schema`, optional `derive`, `inputs` and `generate` (a `GenerateSpec`).
- `SHARED_RULES`: the registry, with entries `browser-storage`, `static-pages` and `copy-terms`. It is declared `as const satisfies Record<string, SharedRule>`.

## Relationships
- `browser-storage.ts`: supplies `STORAGE_GROUPS`, which the schema uses as its `group` enum, and `buildBrowserStorage`. The `browser-storage` entry's `derive` calls `buildBrowserStorage` with the shared file, the per-module files keyed by module name, and the synced cookies file.
- `generate-spec.ts`: provides the `GenerateSpec` type for each entry's `generate` field (output path plus exports).
- `generate-shared-rules.ts`: consumes `SHARED_RULES`, and also exports each schema as JSON Schema.
- `tests/unit/scripts/contracts/shared-rules.spec.ts`: the unit test for these rules.

## Notes
- Each entry's `generate.out` names the file it writes: the `browser-storage` entry exports `BROWSER_STORAGE_DATA` (field `items`) and `BROWSER_STORAGE_NAMES` (field `names`), `static-pages` exports `STATIC_PAGE_NAMES`, and `copy-terms` exports `COPY_TERMS`.
- The backend's `preference` necessity is deliberately not accepted. The frontend table has no word for it, and the schema is meant to fail the build so the gap gets noticed.
- `derive` is how a rule reads more than its own YAML. `static-pages` and `copy-terms` use it to merge in per-module fragments from `src/modules/<module>/`.
- `inputs` lists every file a generated file is built from, and the generated file's header names them.
- The `browser-storage` YAML schema is strict, so unknown keys fail validation.
