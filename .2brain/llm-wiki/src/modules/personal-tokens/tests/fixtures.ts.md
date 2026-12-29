---
source: src/modules/personal-tokens/tests/fixtures.ts
source_sha256: 5d45d2b80c43723849afc7a6fe02604d77293c2316fba87e4135e172cbf3389d
context_sha256: a169c820433a6e9cc45a49dc6392b17aa254d2014aacd5e1e18afee1bea8c0e0
generated_at: 2026-12-29T06:09:12.339753+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/tests/fixtures.ts

## Purpose
Shared test fixtures for the personal-tokens module's specs. It provides builders for a `PersonalToken` row and for a paginated list response, so each spec doesn't have to define its own.

## Key elements
- `aToken(overrides = {})` returns a `PersonalToken` with default values:
  - `id: 't1'`, `name: 'My script'`, `publicPrefix: 'a1b2c3d4'`
  - `status: 'active'`
  - `permissions: ['read:Account']`
  - fixed `expiresAt` (2027-01-01), `createdAt` and `updatedAt` (2026-01-01)
  - `actions: { revoke: true }`

  The doc comment describes it as an active token of the signed-in viewer that was never used. Any field can be replaced through `overrides`, which is a `Partial<PersonalToken>`.
- `aTokenPage(items, totalItems = items.length)` returns `{ items, meta }`. `meta` is `{ page: 1, pageSize: 10, totalItems, totalPages: Math.ceil(totalItems / 10) }`. Pass `totalItems` larger than `items.length` to simulate more rows behind the page.

## Relationships
- `PersonalToken` comes from `@types`, imported as a type only.
- The neighbor specs `all-view.spec.ts`, `create-view.spec.ts`, `list-view.spec.ts` and `store.spec.ts` are the module's specs. The file's module doc says it holds "the rows and answers this module's specs share".

## Notes
- The page `meta` is hardcoded to `page: 1` and `pageSize: 10`. `totalPages` is derived from `totalItems` using that page size of 10. Tests needing another page or page size must build `meta` themselves.
- The defaults are fixed literals, with no generated IDs or current dates. Specs that need several distinct tokens must override `id` and any other fields that must differ.
