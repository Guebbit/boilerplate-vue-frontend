---
source: tests/unit/scripts/contracts/shared-rules.spec.ts
source_sha256: c0b6ceb7dae31181344b1ef939f829a4cc45c4193263ecd0d94e286b8a46c41a
context_sha256: feb79e3ba8bc44ed8d0fb9170e877195fa79d365083eb41019a62774b6cc6e9c
generated_at: 2026-12-14T09:15:53.126702+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/contracts/shared-rules.spec.ts

## Purpose
Vitest unit spec for the frontend's shared-rules registry under `scripts/contracts/shared-rules/*`. It checks that every committed YAML under `shared/rules/` obeys its schema, and that the merge logic for static pages, copy terms and browser storage rejects each way the sources can conflict or disagree.

## Key elements
- **`load`**: a real `LoadRules` that reads a repo file from disk, parses it with `yaml` and validates it with the given schema, as `generate-shared-rules.ts` does.
- **`reading(files)`**: builds a fake `LoadRules` from an in-memory map of repo-relative path to parsed YAML. It still runs the real schema.
- **`shared` / `withFragment`**: fixtures for the shell's static-pages list plus one module fragment.
- **`sharedTerms` / `withTerms`**: the same fixtures for the copy-terms glossary.
- **`cookie(name)` / `stored(name, group)`**: factories for a backend cookie row and a frontend `localStorage` row.
- **`describe('the registry')`**:
  - Each `SHARED_RULES` entry's committed YAML parses against its schema.
  - The registry has exactly `browser-storage`, `copy-terms` and `static-pages`.
  - Each rule writes to a distinct `generate.out`.
- **`describe('the copy-terms schema')`**:
  - Rejects an empty locale, a term replaced by itself, a non-plain (capitalised) word, and a long locale name such as `english`.
  - Accepts a multi-word term such as `'log in'`.
- **`describe('buildStaticPages')`**:
  - Output is the shell's pages followed by each module's, in the order `modulesWith` returns them.
  - `SHARED_RULES['static-pages'].derive` delegates to it.
  - With no module fragments, the result is the shared file alone.
  - It asks `modulesWith` only for `static-pages.yaml`.
  - A page declared twice throws `static-pages: <page> is declared twice`, whether the duplicate is shell and module or two modules.
  - Fragments with an empty list, a capitalised page or extra keys are refused.
- **`describe('buildCopyTerms')`**:
  - Merges per locale, with shared terms first and then each module's, preserving key order.
  - `SHARED_RULES['copy-terms'].derive` delegates to it.
  - It asks only for `copy-terms.yaml`.
  - A duplicate word throws `copy-terms: <locale> "<word>" is declared twice`.
  - Refuses an empty locale, a capitalised word, a self-replacing term and extra keys.
- **`describe('buildBrowserStorage')`**:
  - Takes `(shell, modules, synced)` and returns `{ items, names }`.
  - Items are grouped in order, and within a group the backend rows come first, then the shell's, then each module's.
  - Each item has an `owner` (`backend`, `shell` or the module name).
  - Dropping a module drops its rows.
  - A backend cookie with no group is still placed.
  - An own row that reuses a backend id fails with `/session is also a backend cookie/`.
  - A module redeclaring a shell row fails, naming both.
  - The visible part of the file ends partway through these cases.

## Relationships
- `scripts/contracts/shared-rules/rules.ts`: supplies `SHARED_RULES`, the schemas (`browserStorageSchema`, `copyTermsSchema`, `syncedCookiesSchema`), `buildCopyTerms`, `buildStaticPages` and the `LoadRules` type. All of these are under test.
- `scripts/contracts/shared-rules/browser-storage.ts`: supplies `buildBrowserStorage`, which is exercised directly.
- `tests/unit/scripts/e2e/device-session.spec.ts`: no interaction is visible in this file.

## Notes
- The registry test reads the real YAML files by repo-relative path, so it depends on the working directory. The merge tests use only in-memory fixtures.
- Fixtures deliberately put a shell row and a module row in the same group (`sign-in`, `choices`) so ordering inside a group is tested.
- `browserStorageSchema` and `syncedCookiesSchema` are imported, but their use falls outside the visible part of the file.
