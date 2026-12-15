---
source: src/modules/account/components/ProfileExportData.vue
source_sha256: d1980dccf760d1075e9faf1c501b0c482a79625feb6932c0b8ecbee247165d5f
context_sha256: 8fe03cbccb84ec707fa4342257912e115a0d4821cc3ebe414b3c0a8f0db67444
generated_at: 2026-12-14T10:09:03.161459+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileExportData.vue

## Purpose
A card on the profile page that lets a user request a GDPR export of their own data. The component does not receive the data. The API builds it in the background and emails a link to a download page (`src/modules/account/views/AccountExportDownload.vue`). The card shows the export's current status: building, ready until a date, or failed. It reads the status on load, so a reload or another device shows the same state.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'ProfileExportData'`. This gives the SFC a stable name for devtools and `<KeepAlive>`, which `<script setup>` cannot declare.
- **`exportStatus`**: a ref holding the `AccountExport`, or `undefined` when there is none.
- **`handleExport`**: clears any previous error and calls `requestAccountExport()`. On success it bumps `epoch` and adopts the returned status. On failure it reports the error through `reportExportError`.
- **`refresh`**: calls `fetchAccountExport()` and adopts the result only if `epoch` is unchanged since the read started. Otherwise the read is stale and is dropped.
- **`adopt`**: stores the status, clears the pending timer, and schedules another `refresh` after `POLL_MS` (15 s) while the status is `building`.
- **`epoch` and `poller`**: `epoch` guards against stale reads overwriting a newer request answer. `poller` is the pending timeout handle.
- **Lifecycle**: `onMounted` runs an initial `refresh`. `onBeforeUnmount` clears the poll timer.
- **Template**: a `data-test="profile-export-data"` card with an export button. Below it:
  - an info alert for `building`
  - a success alert for `ready`, which formats `expiresAt` with `formatDate`
  - a warning alert for `failed`
  - an `InlineErrorAlert` for request errors

  Text comes from the `profile-page.*` i18n keys.

## Relationships
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` supplies `requestAccountExport` and `fetchAccountExport`.
- **`src/infrastructure/utils/logger.ts`**: it is a graph neighbor, but this file does not import it. Errors go through `useBlockingError` and `useAmbientError`.
- **`src/modules/account/views/Profile.vue`**: the profile page hosts this card.
- **`src/modules/account/index.ts`**: the account module entry is a graph neighbor. This file does not import it.
- **`src/modules/account/tests/profile-export-data.spec.ts`**: the spec covers this component, and the `data-test` attributes serve as its selectors.
- **Other imports**:
  - `use-blocking-error` and `use-ambient-error` for error display
  - `formatDate` from `formatters`
  - `InlineErrorAlert` from `@/ui/molecules`
  - `AccountExport` from `@types`
  - `vue-i18n`

## Notes
- Failures from `handleExport` appear inline next to the button through `useBlockingError`, not as a toast. Failed background polls are toasted through `useAmbientError`, since there is no form to host an inline error. A failed poll is not fatal, because the next one may succeed.
- There is no confirm dialog, because the action is non-destructive. This differs from the `ProfileDeleteAccount` sibling.
- There is no reauth handling in this component. The server demands a fresh session and the step-up interceptor prompts for it transparently.
- The `epoch` counter is incremented only in `handleExport`. A status read that began before the request's answer arrived cannot overwrite it.
