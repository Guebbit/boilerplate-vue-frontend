---
source: src/modules/locales/tests/confirm-once.spec.ts
source_sha256: 55d56adb763be97dbbfaf4aa3b9b3ca3c86f4c86523926bc98a6b9fb96bb91c4
context_sha256: 3d1999f6173dda749c4d6434d458fed6d833918f3d1dba3d2c07e99435b41929
generated_at: 2026-12-14T10:45:25.689114+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/confirm-once.spec.ts

## Purpose
A Vitest spec verifying that the locale admin delete buttons guard against double presses. When a delete button is clicked twice before the first confirmation resolves, the confirmation dialog must be shown only once and the deletion must run only once. It covers both the languages list and the entries list.

## Key elements
- `ENTRY`: fixture for one locale entry (`es`, app `demo-fe`, key `generic.search`).
- `SPANISH`: a `Language` fixture with `actions.delete: true`, used as the language to delete.
- `responses`: map of `METHOD /url` to canned payloads for the mocked transport. It includes entries, language, messages, and the `DELETE` entry endpoint.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a mock that returns `parseOrvalFixture(method, url, responses[...])`.
- `router`: a memory-history router whose `/:locale` route has the real module routes (`collectModuleRoutes(enabledModules)`) as children, so links in the views resolve.
- `beforeEach`: sets a fresh Pinia, clears the `orvalMutator` mock, and awaits `loadLocale('en')`.
- Test "deletes a language once": mounts `LocalesList`, with the store's `fetchLanguages`, `fetchApps` and `removeLanguage` and the dialog's `confirm` (resolving `true`) spied and mocked. It clicks `[data-test=row-delete]` twice at once and expects one `confirm` call and one `removeLanguage` call.
- Test "deletes an entry once": navigates to `/en/locales/es` and mounts `LocaleEntries`. It clicks `[data-test=entry-delete]` twice and expects one `confirm` call and exactly one `DELETE` call on `orvalMutator`.

## Relationships
- `src/modules/locales/store.ts`: `useLocalesStore` is seeded (`capabilities = [SPANISH]`) and has methods spied on.
- `src/modules/locales/views/LocalesList.vue` and `src/modules/locales/views/LocaleEntries.vue`: the components under test, located through the `row-delete` and `entry-delete` test ids.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time to register the modules.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates and shapes the mocked HTTP responses.
- Other imports: the dialog store, i18n, Vuetify and the module registry.

## Notes
- The language test mocks `removeLanguage` on the store. The entry test lets the real store call run and counts `DELETE` calls on the mocked transport.
- Both clicks are fired concurrently via `Promise.all`, which simulates a second press before the first confirmation answer.
