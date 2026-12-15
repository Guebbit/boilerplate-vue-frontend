---
source: src/modules/observability/composables/use-consultations.ts
source_sha256: a73604a77ecf784b485fe9d46dd835d477e409c4b6e1349c599b38cfe6901dba
context_sha256: a2b1d69660eb570bfb8e6461bb385b6dd3303ae85656f313b6fdb80ab17bb674
generated_at: 2026-12-14T11:03:51.920742+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/composables/use-consultations.ts

## Purpose
A Vue composable that backs the profile card showing when staff opened the signed-in person's data. It reads one page of consultations, newest first, from `GET /account/consultations`. It follows the shape of `use-audit-trail.ts`. A failed read is stored in `error` and the promise does not reject, so a dead endpoint shows a message on the card and the profile still renders.

## Key elements
- `useConsultations()`: the only export besides its return type. It wraps `listAccountConsultations({ page, pageSize })` in `useAsyncAction` from `@guebbit/vue-toolkit`.
- `UseConsultationsReturn`: the return interface.
  - `items`: computed rows of the current page, or `[]` before data arrives.
  - `windowDays`: computed number of days back the list reaches. It is `undefined` until the first read lands.
  - `pages`: computed `meta.totalPages`, or `0` if there is no data.
  - `loading`: ref that is true while a read is in flight.
  - `error`: ref holding the last failure message, or `undefined`.
  - `fetchPage(page = 1)`: runs the action for that page and resolves to `void`.
- `PAGE_SIZE = 5`: a short page, because the card sits among other profile panels.

## Relationships
- `src/infrastructure/utils/errors.ts`: `getErrorMessage` is passed as `resolveError`, so it turns a thrown error into the message stored in `error`.
- `src/modules/observability/components/ProfileConsultations.vue`: the card component that this composable supports. The composable's doc comment says it is "the profile card's read". The component file's contents aren't shown, so how it consumes the composable isn't described here.
- Other imports: `listAccountConsultations` from `@api`, the `AuditConsultation` type from `@types`, and `translate` from `@/i18n`.

## Notes
- The fallback error message is `translate('profile-consultations.error-load')`. It is evaluated once, when the composable is called, so it is not reactive to later locale changes.
- Page size is fixed. `fetchPage` accepts only a page number.
