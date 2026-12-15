---
source: src/modules/account/views/AccountExportDownload.vue
source_sha256: 3a6a31c5a0bfda6c4a6d96aa0a0a2539813d238097139e68bc9ad2711e9f99ed
context_sha256: 3c5dcdd2a139c400fd509d85a1937ca7fd3c853821cecb8dfa4b3cb9e305cd3e
generated_at: 2026-12-14T10:32:57.322247+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/AccountExportDownload.vue

## Purpose
The page that the "your data export is ready" email links to. It reads the account export's status and lets a signed-in user download the finished file. The route is `auth`, and the download route asks for a fresh session, which the step-up interceptor prompts for. A forwarded email therefore doesn't give anyone the file.

## Key elements
- **Named script block**: a plain `<script>` block exports `name: 'AccountExportDownloadPage'`. This gives the component a stable name for devtools and `<KeepAlive>`, because `<script setup>` can't declare one.
- **`exportStatus` / `statusKnown`**: refs holding the `AccountExport` and a flag for whether the status read has answered. `statusKnown` stops the page from claiming "none" before the read returns.
- **`onMounted` fetch**: calls `fetchAccountExport()` and stores the result. A failed read goes to `useAmbientError()` and shows as a toast, since the page has no form to host an inline error.
- **`handleDownload`**: clears earlier error, `exportGone` and `saved` state, then calls `downloadAccountExport()`. On success with a file, it calls `saveDownload(file)` and sets `saved`. A success with no body does nothing. On failure it sets `exportGone` when `absentIs(error, 404)` is true and reports the error through `useBlockingError`. `downloading` is reset in `finally`.
- **`downloading`, `saved`, `exportGone`**: refs for the in-flight, saved and 404 states.
- **Template**: a message for each status (`ready` with an expiry date from `formatDate`, `building`, `failed`, and an unknown/none message once `statusKnown`). The download button is disabled unless the status is `ready` and no download is in flight. A success alert and an `InlineErrorAlert` follow it, and a "gone" hint shows when a download error was a 404. Elements carry `data-test` attributes for tests.

## Relationships
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` supplies `fetchAccountExport` (status read) and `downloadAccountExport` (file fetch).
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but this file doesn't import or call it.
- **`src/modules/account/tests/account-export-download-view.spec.ts`**: the view's spec. The `data-test` hooks (`account-export-building`, `-failed`, `-none`, `-download`, `-saved`, `-error`) are the visible selectors.
- **Other helpers**: the file also uses `saveDownload`, `useBlockingError`, `useAmbientError`, `absentIs`, `formatDate` and `InlineErrorAlert`.

## Notes
- The download is deliberately a button, not an automatic download on mount. A mail scanner that prefetches the link must not trigger it, and browsers are more willing to save a file the visitor asked for.
- The page reads the status first so that a link opened after the user asked for a new export reports the current state, not a generic "kept for a few days" message.
- The "gone" hint appears in two places. It shows when the status read finds no export, and below the error alert when the download fails with a 404, meaning the status said `ready` but the file had expired or been replaced.
- The saved filename comes from the server (`account-export-<date>.json`).
