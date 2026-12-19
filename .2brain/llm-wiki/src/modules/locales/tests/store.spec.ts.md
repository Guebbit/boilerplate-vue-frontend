---
source: src/modules/locales/tests/store.spec.ts
source_sha256: 009d982c664a8fbad0449514bbf5896f00ea91f7b450098ef4d6567d738e7886
context_sha256: a05f0eec3aaa19d9e03746ed01958e63df98ed78e631dd1470e31cea0d451949
generated_at: 2026-12-19T06:19:22.070251+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/store.spec.ts

## Purpose
Vitest unit tests for the locales Pinia store (`useLocalesStore`). They mock the HTTP transport (`orvalMutator`) with canned responses keyed by `METHOD path`, then assert on the store's state and on which requests were made. This is the same transport-mock pattern as the inventory spec.

The header says the tests pin two behaviours:
- A language has one shape everywhere, so a write folds its answer into the list without refetching the manifest.
- Entry writes keep the toolkit's search cache honest. Create resets it, and edit patches the record in place.

## Key elements
- `LANGUAGE` and `ENTRY` are fixture objects (Spanish language, `locale-entry-1`) that the mocked endpoints return.
- `responses` is a per-test table of canned replies, rebuilt in `beforeEach`. It covers the `/locales` endpoints, the per-app entry endpoints, and the all-apps `GET /locales/es/entries` page. The DELETE endpoints have no body (`undefined`).
- `vi.mock('@/infrastructure/http')` replaces `orvalMutator`. It looks up `responses[METHOD url]` and passes the result through `parseOrvalFixture`.
- `requestedUrls()` returns the ordered list of `METHOD path` strings the mock received.
- `readAllAppsList(tag)` simulates a read of the all-apps list by feeding an ETag to `onEtagResponse`.
- `describe` blocks:
  - `fetchLanguages`: replaces the manifest and sets `defaultLocale` and `fallbackLocale`.
  - `fetchLanguage`: reads one language into the list with no manifest call.
  - `language writes`:
    - Create adds the answer to the list with a single POST.
    - Edit never sends `tag` in the body (checked with `contractRequest` against `schemas.UpdateLocaleBody`).
    - Edit replaces the row of the same tag instead of adding a second.
    - Remove drops the language from the list.
  - `entry writes`:
    - `addEntry` does a POST, then re-reads `GET /locales/es/entries`.
    - `editEntry` sends only `value` (checked against `ReplaceLocaleEntryBody`).
    - `importEntries` sends a merge as PATCH and a replace as PUT.
    - The app id goes in the path, and the body is `{ entries: { key: text } }` (checked against `UpdateLocaleEntriesBody`).
  - `importEntries and If-Match`:
    - Neither merge nor replace sends an `If-Match` header, even when an ETag is held.
    - The ETag held for the target app's entries URL is dropped after an import.
    - `addEntry` and `editEntry` still resolve when the refresh read rejects with a 500.
    - A further test, "sends no refresh read when the write itself failed", is cut off in the source provided, so its body is not described here.

## Relationships
- `src/modules/locales/store.ts`: the unit under test (`useLocalesStore`).
- `src/infrastructure/http/index.ts`: its `orvalMutator` is mocked.
- `tests/support/stub.ts`: `asStub` builds partial `AxiosResponse` objects for `onEtagResponse`.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called once at module load, before the tests.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates the canned responses. `contractRequest` validates request bodies against the `@api/schemas` Zod schemas.

## Notes
- `beforeEach` uses `vi.resetAllMocks()` rather than `clear`. The 500 test swaps the mock implementation, and a reset restores the table-driven one for later tests.
- The `DELETE` endpoints deliberately return no `data`, matching the real contract.
- Test names are in `describe`/`it` form, and the tests return promises (`.then` chains) instead of using `async`/`await`.
