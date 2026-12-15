---
source: src/modules/locales/tests/store.spec.ts
generated_at: 2026-12-14T10:48:56.087544+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/store.spec.ts

## Purpose
Vitest spec for `useLocalesStore`, imported from the locales module's `store.ts` (the sibling file one directory up). It mocks the HTTP transport `orvalMutator` and asserts on the `METHOD path` calls the store makes, using canned responses. It pins these behaviours:
- A language has one shape everywhere, so language writes fold their answer into the list without refetching the manifest.
- Entry writes keep the toolkit's search cache honest. Create resets it. Edit patches the record in place.

## Key elements
- `LANGUAGE` and `ENTRY`: fixtures for a Spanish language and a stored entry row.
- `responses`: a `Record<string, unknown>` keyed by `METHOD path`, rebuilt in `beforeEach`. It covers the language endpoints, `/locales/apps`, the per-app entry endpoints, and the all-apps `GET /locales/es/entries` page.
- `vi.mock('@/infrastructure/http', ...)`: replaces `orvalMutator` with a function that looks up `responses[key]` and passes it through `parseOrvalFixture`.
- `requestedUrls()`: returns every `METHOD path` the mock received, in order.
- `readAllAppsList(tag)`: simulates a read of the all-apps list by feeding an ETag to `onEtagResponse`.
- Test groups:
  - `fetchLanguages`: replaces the manifest and sets the default and fallback locales.
  - `fetchLanguage`: reads one language and folds it into the list, without the manifest.
  - `language writes`: create, edit, replace-by-tag and remove.
    - Create adds the answer with no refetch.
    - Edit never sends the tag in the body.
    - Edit replaces the row of the same tag rather than adding a second.
    - Remove drops the language from the list.
  - `entry writes`:
    - `addEntry` POSTs, then re-reads `GET /locales/es/entries`.
    - `editEntry` sends only `value`.
    - `importEntries` routes `merge` to PATCH and `replace` to PUT.
    - The app is named in the path, once per batch, and the body is `{ entries: { key: value } }`.
  - `importEntries and If-Match`:
    - An import sends no `If-Match` header, even when a tag is held.
    - An import drops the transport's held tag for the target app.
    - `addEntry` and `editEntry` still resolve when the refresh read fails with a 500.
    - A further test, cut off in the source shown, covers sending no refresh read when the write itself failed.

## Relationships
- `src/modules/locales/store.ts`: the unit under test, via `useLocalesStore`.
- `src/infrastructure/http/index.ts`: `orvalMutator` is mocked here. The spec also imports the real `clearEtags`, `knownEtag` and `onEtagResponse` from the transport's `etag.ts` to seed and inspect ETags.
- `tests/support/unit/orval-fixture-schema.ts`:
  - `parseOrvalFixture` validates the canned responses.
  - `contractRequest` checks request bodies against the generated schemas (`UpdateLocaleBody`, `ReplaceLocaleEntryBody`, `UpdateLocaleEntriesBody` from `@api/schemas`).
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called once at load.
- `tests/support/stub.ts`: `asStub` builds partial `AxiosResponse` objects for the ETag helpers.

## Notes
- `beforeEach` uses `vi.resetAllMocks()` rather than `clear`. The paging test swaps the mock implementation, and a reset restores the table-driven one for later tests.
- The `DELETE` endpoints answer `undefined`, matching a bodyless real contract, unlike the write endpoints.
- `GET /locales/es/entries` is the minimal all-apps page that an entry write re-reads. It holds the dictionary's new tag.
- A fresh Pinia is created per test.
- Tests return promises (`.then` chains) instead of using `async/await`.
