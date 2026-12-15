---
source: src/modules/observability/components/ProfileConsultations.vue
source_sha256: 193ad806a71722ba28e26820209ed4b7254fd582c1b5627860cc0d9ac1cd7457
context_sha256: f2769f41535f0c37cbee3b1d328f21150a4d848d11a70cdf670e144a9dfb1394
generated_at: 2026-12-14T11:03:24.835468+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/components/ProfileConsultations.vue

## Purpose
A "who opened my data" panel for the signed-in person. It lists each time staff opened a record about them: when, which kind of record, and why. The staff member is never shown, because the server does not send it. It fills the profile page's `profile-sections` slot and reads no store.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'ProfileConsultations'`. This gives the component a stable name for devtools and `<KeepAlive>`, since `<script setup>` cannot declare one.
- **`useConsultations()`**: supplies `items`, `windowDays`, `pages`, `loading`, `error` and `fetchPage`.
- **`page`**: a `ref(1)` holding the current page. `fetchPage` runs on mount and again whenever `page` changes.
- **`purposeOf(entry)`**: returns the translation `consultation.<targetType>` if `i18n.te` says this build has it. Otherwise it returns the server's `entry.purpose`, so an unknown kind never renders blank.
- **Template**:
  - A `v-card` (`data-test="profile-consultations"`) with a title.
  - An optional "window in days" line, shown when `windowDays` is set.
  - An `InlineErrorAlert` (`consultations-error`).
  - An empty-state paragraph (`consultations-empty`), shown only when there is no error, loading has finished and there are no items.
  - A list of rows (`consultation-row`), each showing `formatDateTime(entry.timestamp)` and the purpose.
  - A `ListPagination` bound to `page` with `pages` as its length.

## Relationships
- `src/modules/observability/composables/use-consultations.ts`: the only data source. It provides the reactive rows, window, page count, loading and error state, and the `fetchPage` call.
- `src/modules/observability/tests/profile-consultations.spec.ts`: the component's spec. It presumably targets the `data-test` hooks above.
- Other imports (not graph neighbors): `formatDateTime`, `InlineErrorAlert` and `ListPagination` from shared infrastructure and UI modules, the `AuditConsultation` type from `@types`, and `useI18n` from `vue-i18n`.

## Notes
- The purpose text is keyed by record kind (`consultation.<targetType>`). Each module that declares a staff read supplies one line. The server's sentence is the fallback for later modules or the PHP twin.
- Row keys are `${timestamp}-${targetId}`.
- The page title, window text, empty text and pagination label use `profile-consultations.*` i18n keys.
