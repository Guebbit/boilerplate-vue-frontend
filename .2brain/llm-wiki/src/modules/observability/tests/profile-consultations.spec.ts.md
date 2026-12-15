---
source: src/modules/observability/tests/profile-consultations.spec.ts
source_sha256: a899c7c23d8bc46f279afe73aa94add2872e943057932c77e3e736d9d843b2d8
context_sha256: 0b5ea9be72ebae04e299bb0bd971d9bf285218f2d8acdfcb1f9163bae42f745f
generated_at: 2026-12-14T11:06:39.891567+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/profile-consultations.spec.ts

## Purpose
Vitest unit spec for the `ProfileConsultations` card on the profile page, which shows "who opened my data". It covers the card's states: localized wording for known record kinds, a fallback to the server's sentence for unknown kinds, an empty state, an error state, and pagination.

## Key elements
- **`consultation(targetType, purpose)`**: builds one consultation record with a fixed timestamp and `targetId` `'u1'`.
- **`pageOf(items, totalPages = 1)`**: returns a resolved promise shaped like the API response (`windowDays: 90`, `items`, and `meta` with `pageSize: 5`).
- **`mountCard()`**: mounts the component with the `vuetify` and `i18n` plugins, then awaits `flushPromises()` so the first read has finished.
- **`beforeEach`**: clears mocks, sets a fresh active Pinia, and loads the `en` locale.
- **Mocked `listAccountConsultations`**: `@api` is partially mocked, keeping the original exports and replacing only this function with `vi.fn()`.
- **Tests** (all in `describe('ProfileConsultations')`):
  - A known kind (`user`) renders "Your account, to handle it". The card text includes "90 days", and the call was `{ page: 1, pageSize: 5 }`.
  - An unknown kind (`parcel`) renders the server's `purpose` text.
  - An empty list shows `consultations-empty` and no rows.
  - A rejected call shows `consultations-error` and not `consultations-empty`.
  - Clicking the pagination "Next" button calls the API again with `{ page: 2, pageSize: 5 }`.

## Relationships
- `src/modules/observability/components/ProfileConsultations.vue`: the component under test. It is located through `data-test` hooks: `profile-consultations`, `consultation-row`, `consultations-empty`, `consultations-error` and `pagination`.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the mock is set up.
- `tests/support/unit/fixtures.ts`: `aProblem(500, [...])` builds the rejected error used in the failure test.
- Also depends on `@api` (mocked), `@/i18n` (`i18n`, `loadLocale`) and `@/ui/vuetify`.

## Notes
- The error test asserts that a failed read shows the error state and not the "nobody looked" empty state.
- The pager test finds the button with the selector `[data-test=pagination] button[aria-label*="Next"]`, so it depends on the English label. That is why `loadLocale('en')` runs in `beforeEach`.
