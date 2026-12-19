---
source: scripts/contracts/shared-rules/rules.ts
generated_at: 2026-12-19T04:22:53.713554+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/shared-rules/rules.ts

## Purpose
Defines the Zod schema for every frontend-owned rules YAML under `shared/rules/`, and declares what each one generates. Adding a rule takes one schema and one row in `SHARED_RULES`. `generate-shared-rules.ts` also exports each schema as JSON Schema, so other frontends can validate the same files without Zod.

## Key elements
- **`browserStorageSchema` / `BrowserStorageRules`**: shape of `shared/rules/browser-storage.yaml` and of each module's own `browser-storage.yaml`. It is a strict record of camelCase ids. Each item has:
  - `name`
  - `setter` (`frontend` or `library`)
  - `kind` (`cookie`, `localStorage` or `sessionStorage`)
  - `necessity` (`necessary` or `consent`)
  - `group` (one of `STORAGE_GROUPS`)
  - optional `when` (`analytics` or `faro`)
- **`syncedCookiesSchema` / `SyncedCookies`**: the slice of the backend's synced `contracts/cookies.yaml` that this repo reads. Rows are loose objects, so new backend fields don't break the build. `setter`, `kind` and `necessity` are literals (`backend`, `cookie`, `necessary`).
- **`staticPagesSchema`**: a non-empty array of lowercase page names. It rejects duplicates.
- **`buildStaticPages(load, modulesWith)`**: merges the shell's pages with each module's `static-pages.yaml` (shell first, then modules by folder name). It throws if a page is declared twice.
- **`copyTermsSchema`**: per two-letter locale, a map from an avoided word to the word the copy uses. It requires at least one term per locale and rejects a term replaced by itself.
- **`buildCopyTerms(load, modulesWith)`**: merges the shared terms with the modules' `copy-terms.yaml`. It throws if a word is declared twice in the same locale.
- **`LoadRules`, `ModulesWith`**: the injected reader types. `LoadRules` reads and validates one YAML by repo-relative path. `ModulesWith` lists the module folders carrying a given file, alphabetically.
- **`SharedRule`**: the row interface, with these fields:
  - `source`
  - `schema`
  - optional `derive`
  - `inputs`
  - `generate` (a `GenerateSpec`)
- **`SHARED_RULES`**: the registry, keyed by YAML name. It is declared `as const satisfies Record<string, SharedRule>`.

| Rule | Generated output path (`generate.out`) | Exports |
|---|---|---|
| `browser-storage` | `src/infrastructure/browser-storage.generated.ts` | `BROWSER_STORAGE_DATA`, `BROWSER_STORAGE_NAMES` |
| `static-pages` | `src/infrastructure/static-pages.generated.ts` | `STATIC_PAGE_NAMES` |
| `copy-terms` | `tests/support/copy-terms.generated.ts` | `COPY_TERMS` |

The output paths are the values written in the file's `generate.out` fields. They name files the generator writes, not files this file checks in.

## Relationships
- `generate-shared-rules.ts` consumes `SHARED_RULES` and the schemas. Per the module doc, it also exports each schema as JSON Schema.
- `browser-storage.ts` supplies `buildBrowserStorage` and `STORAGE_GROUPS`. The `browser-storage` rule's `derive` calls `buildBrowserStorage` with the shared file, the per-module files and the synced cookies file.
- `generate-spec.ts` supplies the `GenerateSpec` type used by the `generate` field of each row.
- `tests/unit/scripts/contracts/shared-rules.spec.ts` is the related unit spec.

## Notes
- The merge builders take `load` and `modulesWith` as parameters instead of reading the filesystem, so the caller controls I/O.
- `syncedCookiesSchema` sets `necessity` to the literal `necessary`. The frontend's table has no word for the backend's `preference`, so a backend change there makes the build fail on purpose.
- `inputs` lists the files named in the generated file's header. Its `src/modules/<module>/...` entries are placeholders, not real paths.
- The `browser-storage` rule's `derive` reads the backend file `contracts/cookies.yaml`, which `sync:frontend` copies in.
