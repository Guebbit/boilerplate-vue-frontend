---
source: scripts/contracts/shared-rules/rules.ts
generated_at: 2026-12-14T07:44:23.445094+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/shared-rules/rules.ts

## Purpose
Central registry of every frontend-owned rules file under `shared/rules/`. For each file it defines the Zod schema that validates the YAML and a `SHARED_RULES` row saying what generated TypeScript it produces. Adding a rule means adding one schema and one row. The schemas are also exported as JSON Schema (by `generate-shared-rules.ts`) so other frontends can validate the same files without Zod.

## Key elements
- `browserStorageSchema` / `BrowserStorageRules`: shape of `shared/rules/browser-storage.yaml` and each module's own `browser-storage.yaml`. It is a map of camelCase ids to `{ name, setter (frontend|library), kind (cookie|localStorage|sessionStorage), necessity (necessary|consent), group (from STORAGE_GROUPS), when? (analytics|faro) }`.
- `syncedCookiesSchema` / `SyncedCookies`: the slice of the backend's synced `contracts/cookies.yaml` this repo reads. Rows are loose objects, so new backend fields don't break the build. `setter` is the literal `backend`, `kind` is `cookie` and `necessity` is `necessary`.
- `staticPagesSchema`: a non-empty array of lowercase page names with no duplicates.
- `buildStaticPages(load, modulesWith)`: concatenates the shell's pages with each module's `static-pages.yaml` (modules ordered by folder name). It throws if a page is declared twice.
- `copyTermsSchema`: per two-letter locale, a map from an avoided word to the word the copy uses. Each locale must list at least one term, and no term may be replaced by itself.
- `buildCopyTerms(load, modulesWith)`: merges the shared terms with each module's `copy-terms.yaml`, per locale. It throws if the same word is declared twice in one locale.
- `LoadRules` and `ModulesWith`: function types for reading and validating a YAML by repo-relative path, and for listing the module folders that carry a given file.
- `SharedRule`: the row interface, with `source`, `schema`, optional `derive`, `inputs` and `generate` (a `GenerateSpec`).
- `SHARED_RULES`: the registry, keyed by YAML base name. It is declared `as const satisfies Record<string, SharedRule>`. The entries are:
  - `browser-storage` generates the file `browser-storage.generated.ts` in `src/infrastructure/`, with `BROWSER_STORAGE_DATA` (from the `items` field) and `BROWSER_STORAGE_NAMES` (from the `names` field).
  - `static-pages` generates the file `static-pages.generated.ts` in `src/infrastructure/`, with `STATIC_PAGE_NAMES` (from the `pages` field).
  - `copy-terms` generates the file `copy-terms.generated.ts` in `tests/support/`, with `COPY_TERMS` (from the `terms` field).

## Relationships
- `browser-storage.ts`: supplies `buildBrowserStorage` and `STORAGE_GROUPS`. `STORAGE_GROUPS` constrains the schema's `group` enum, and `buildBrowserStorage` is called in the `browser-storage` row's `derive`. It receives the shared file, a per-module map of fragments, and the synced cookies.
- `generate-spec.ts`: provides the `GenerateSpec` type (type-only import) used for each row's `generate` field.
- `generate-shared-rules.ts`: the consumer. Per the module doc, it exports each schema as JSON Schema, and the `source`, `schema`, `derive`, `inputs` and `generate` fields drive the generation.
- `tests/unit/scripts/contracts/shared-rules.spec.ts`: tests this module.

## Notes
- `syncedCookiesSchema.necessity` is deliberately a literal. The frontend's table has no word for the backend's `preference`, so a cookie with that value fails the build, which is how the mismatch gets noticed.
- The `inputs` entries use a `src/modules/<module>/…` placeholder rather than concrete paths. They are listed in the generated file's header.
- `derive` is optional. A rule without it is generated from its YAML alone.
- Module folders are merged in alphabetical order, as `modulesWith` returns them. The shell's entries come first.
