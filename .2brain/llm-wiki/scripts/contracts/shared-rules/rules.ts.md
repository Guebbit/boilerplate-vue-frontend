---
source: scripts/contracts/shared-rules/rules.ts
source_sha256: 660173dbf9b6625fb77f3571113a64a930429ffb0c01f2a233a96c4448da5533
context_sha256: 02d309ad2402ab29ffe553bccc37f0f86cf7816d058056f47af231519ea0561a
generated_at: 2026-12-14T09:32:05.475201+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/shared-rules/rules.ts

## Purpose

Defines the Zod schema for every frontend-owned rules file under `shared/rules/`, plus a registry (`SHARED_RULES`) saying what each file generates. Adding a rule means adding one schema and one row to that registry. The schemas are also exported as JSON Schema by `generate-shared-rules.ts`, so other frontends can validate the same files without Zod.

## Key elements

- `browserStorageSchema` / `BrowserStorageRules`: shape of `browser-storage.yaml`, both the shared one and each module's own. It holds `items` keyed by a camelCase id. Each item has `name`, `setter` (`frontend` or `library`), `kind` (`cookie`, `localStorage` or `sessionStorage`), `necessity` (`necessary` or `consent`), `group` (from `STORAGE_GROUPS`) and an optional `when` (`analytics` or `faro`).
- `syncedCookiesSchema` / `SyncedCookies`: the slice of the backend's synced cookies contract that this repo reads. Rows are loose objects, so new backend fields don't break the build. `setter`, `kind` and `necessity` are literals (`backend`, `cookie`, `necessary`), so a backend `preference` row fails the build on purpose.
- `staticPagesSchema`: a non-empty array of lowercase-letter page names with no duplicates.
- `buildStaticPages(load, modulesWith)`: merges the shared `static-pages.yaml` with each module's fragment, shell first and then modules by folder name. It throws if a page is declared twice.
- `copyTermsSchema`: per two-letter locale, a map from an avoided word to the word used instead. Words are lowercase with single spaces. A locale must list at least one term, and no term may map to itself.
- `buildCopyTerms(load, modulesWith)`: merges the shared `copy-terms.yaml` with module fragments per locale. It throws if a word is declared twice in the same locale.
- `LoadRules` and `ModulesWith`: the injected types for reading a YAML by repo-relative path and for listing the module folders that carry a given file.
- `SharedRule`: the registry row interface. Its fields are `source`, `schema`, an optional `derive`, `inputs` and `generate` (a `GenerateSpec`).
- `SHARED_RULES`: the registry, with three entries. Each names its generated output file in its `generate.out` field:
  - `browser-storage` exports `BROWSER_STORAGE_DATA` and `BROWSER_STORAGE_NAMES`.
  - `static-pages` exports `STATIC_PAGE_NAMES`.
  - `copy-terms` exports `COPY_TERMS`.

## Relationships

- `browser-storage.ts` supplies `STORAGE_GROUPS`, which backs the `group` enum, and `buildBrowserStorage`. The `browser-storage` row's `derive` calls it with the shared file, the per-module files and the synced cookies file.
- `generate-spec.ts` supplies the `GenerateSpec` type used for each row's `generate` field.
- `generate-shared-rules.ts` is the generator that consumes `SHARED_RULES`. It also exports each schema as JSON Schema.
- `tests/unit/scripts/contracts/shared-rules.spec.ts` is the unit test for this area.

## Notes

- `derive` is optional. It exists for rules whose generated document needs more than the YAML, such as the backend files that `sync:frontend` copies in. The `static-pages` and `copy-terms` rows use the merge builders as `derive`.
- Loaders and module listing are injected (`LoadRules`, `ModulesWith`), so the build functions do no file I/O themselves.
- Module fragments are located at `src/modules/<module>/<file>.yaml`. The `inputs` lists use the literal `<module>` placeholder and name every source file in the generated header.
- `SHARED_RULES` uses `as const satisfies Record<string, SharedRule>`, which keeps the literal keys and still type-checks each row.
- Schemas use `z.strictObject`, so unknown keys are rejected. The exception is the synced cookie rows, which are `looseObject` on purpose.
