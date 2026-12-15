---
source: tests/unit/scripts/contracts/shared-rules.spec.ts
source_sha256: 11f1b84d933320849433dbdbfbdef3282bfd2ed0b128125cd6b3e3fe868b03f4
context_sha256: feb79e3ba8bc44ed8d0fb9170e877195fa79d365083eb41019a62774b6cc6e9c
generated_at: 2026-12-14T12:31:38.730325+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/contracts/shared-rules.spec.ts

## Purpose
Vitest unit spec for the frontend's shared-rules registry (`scripts/contracts/shared-rules/*`). It checks that every committed YAML under `shared/rules/` obeys its schema. It also checks that the merge builders reject each way the backend's data and the frontend's own lists can disagree: duplicate declarations, malformed fragments, and id clashes.

## Key elements
- **`load`**: a `LoadRules` that reads and parses real repo YAML and validates it with the given schema, as `generate-shared-rules.ts` does.
- **`reading(files)`**: builds a fake `LoadRules` from a map of repo-relative path to parsed data. It still runs the real schema.
- **`shared`, `withFragment`, `sharedTerms`, `withTerms`**: fixtures that add one module's fragment to the shell's static-pages list or to the shared copy-terms glossary.
- **`cookie(name)` / `stored(name, group)`**: helpers that build a backend cookie row and a frontend `localStorage` row (default group `choices`).
- **`describe('the registry')`**:
  - Each `SHARED_RULES` entry's committed YAML parses against its schema.
  - The registry keys are exactly `browser-storage`, `copy-terms` and `static-pages`.
  - Each rule writes to a distinct `generate.out`.
- **`describe('the copy-terms schema')`**:
  - Refuses an empty locale, a term mapped to itself, a non-plain word (capitalised), and a non-2-letter locale key such as `english`.
  - Accepts a multi-word term.
- **`describe('buildStaticPages')`**:
  - Output order is the shell's pages, then each module's, in the order `modulesWith` returns them.
  - `SHARED_RULES['static-pages'].derive` delegates to it.
  - With no modules it returns the shared file alone.
  - It asks `modulesWith` only for `static-pages.yaml`.
  - It throws `static-pages: <page> is declared twice` for a duplicate between shell and module, or between two modules.
  - It rejects fragments with empty `pages`, a capitalised page, or extra keys.
- **`describe('buildCopyTerms')`**:
  - Merges per locale, with shared terms first and key order preserved.
  - `SHARED_RULES['copy-terms'].derive` delegates to it.
  - It asks `modulesWith` only for `copy-terms.yaml`.
  - It throws `copy-terms: <locale> "<word>" is declared twice`.
  - It rejects malformed fragments: empty locale, capitalised key, identity term, extra keys.
- **`describe('buildBrowserStorage')`**:
  - Orders items by group, and within a group as backend, then shell, then each module.
  - Returns `items` (with `id` and `owner`) and a `names` map from id to storage name.
  - Drops a module's rows when the module is absent.
  - Places a new backend cookie without being told where.
  - Throws when an own row reuses a backend id (`session is also a backend cookie`).
  - Fails when a module redeclares a shell row. This test is cut off in the visible content, so its remaining assertions are not shown.

## Relationships
- **`scripts/contracts/shared-rules/rules.ts`**: supplies `SHARED_RULES`, `buildCopyTerms`, `buildStaticPages`, the schemas (`copyTermsSchema`, `browserStorageSchema`, `syncedCookiesSchema`) and the `LoadRules` type. This is the main code under test.
- **`scripts/contracts/shared-rules/browser-storage.ts`**: supplies `buildBrowserStorage`, which the last `describe` exercises directly.
- **`tests/unit/scripts/e2e/device-session.spec.ts`**: a graph neighbour. The visible content shows no direct interaction.

## Notes
- The registry test is the only one that reads the real file system (`node:fs`, `yaml`). The builder tests use in-memory fakes via `reading`.
- The "lists the three rules" test makes an emptied registry fail instead of passing vacuously.
- The `modulesWith` callback is injected as `() => [...]`, so no module scan happens in tests.
