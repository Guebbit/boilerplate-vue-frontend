---
source: src/modules/account/views/AccountExportDownload.vue
source_sha256: 3a6a31c5a0bfda6c4a6d96aa0a0a2539813d238097139e68bc9ad2711e9f99ed
context_sha256: e8efebe9983aeeaee763769ce131664c9354adaeffb8aa43a341ccfd006dde97
generated_at: 2026-12-19T06:17:52.499223+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/AccountExportDownload.vue

## Purpose
The page that the "your data export is ready" email links to. It reads the current export's status and, when the export is ready, lets a signed-in user download it with a button. The route needs an authenticated session. The download route asks for a fresh one, and the step-up interceptor prompts for it transparently. A forwarded mail therefore gives nobody the file. The download is a button, not an on-mount action, so a mail scanner that prefetches the link can't trigger it.

## Key elements
- **Named component block** (`<script>`): sets `name: 'AccountExportDownloadPage'` for devtools and `<KeepAlive>`, because `<script setup>` can't declare a name.
- **`exportStatus` / `statusKnown`**: hold the `AccountExport` (or `undefined` when none) and whether the status read has answered. "None" is not shown before it has.
- **`onMounted` fetch**: calls `fetchAccountExport()` and stores the result. A failed read goes to `useAmbientError()`, which toasts it, since the page has no form to host an inline error.
- **`handleDownload`**: clears the previous state, sets `downloading`, and calls `downloadAccountExport()`. If a file comes back, it calls `saveDownload(file)` and sets `saved`. An empty success body saves nothing and claims nothing. On failure it sets `exportGone` from `absentIs(error, 404)` and passes the error to `reportDownloadError`.
- **`useBlockingError()`**: provides `downloadError`, `reportDownloadError` and `clearDownloadError`, which show an inline error next to the button.
- **Template**: shows a message by status (`ready` with an expiry date from `formatDate`, `building`, `failed`, or the "none" hint once the status is known). It also shows the download button, a success alert, an `InlineErrorAlert`, and an extra gone-hint after a 404. The button is disabled unless the status is `ready`, or while a download is running.

## Relationships
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` supplies `fetchAccountExport` and `downloadAccountExport`.
- **`src/infrastructure/utils/logger.ts`**: it is a graph neighbor, but this file doesn't import it.
- **`src/modules/account/tests/account-export-download-view.spec.ts`**: the view's spec. The `data-test` attributes (`account-export-building`, `-failed`, `-none`, `-download`, `-saved`, `-error`) are the hooks it can target.
- **`tests/unit/scripts/mutation/ci/waves.spec.ts`**: it is a graph neighbor, but this file shows no direct interaction with it.
- It also uses `saveDownload`, `absentIs`, `useBlockingError`, `useAmbientError`, `formatDate`, `InlineErrorAlert`, and vue-i18n keys under `account-export-page.*`.

## Notes
- The "kept for a few days" hint (`gone-hint`) appears in two cases. One is when the status read finds no export. The other is when a download fails with a 404, meaning the status said `ready` but the file had expired or been replaced.
- The server names the saved file (`account-export-<date>.json`).
