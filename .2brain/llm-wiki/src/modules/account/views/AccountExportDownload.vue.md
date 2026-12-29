---
source: src/modules/account/views/AccountExportDownload.vue
source_sha256: 3a6a31c5a0bfda6c4a6d96aa0a0a2539813d238097139e68bc9ad2711e9f99ed
context_sha256: 9bd51ded8f6cb5c8aa75e77739b8bbe668216867042c039e533ad1cd5a61422c
generated_at: 2026-12-29T06:00:28.003653+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/AccountExportDownload.vue

## Purpose
The page the "your data export is ready" email links to. It reads the account export's status and, when the export is `ready`, lets a signed-in user download it with a button. The route requires authentication, and the download route asks for a fresh session. The comments say the step-up interceptor prompts for that transparently, so a forwarded email doesn't give anyone the file. The download is a button click, not an on-mount action, so a mail scanner that prefetches the link can't trigger it.

## Key elements
- **Named component block**: a plain `<script>` block sets `name: 'AccountExportDownloadPage'`, because `<script setup>` can't declare a name. The name is for devtools and `<KeepAlive>`.
- **`exportStatus` / `statusKnown`**: `exportStatus` holds the `AccountExport` from `fetchAccountExport()`. `statusKnown` becomes true once that read answers, so "none" isn't shown early. If the read fails, `useAmbientError` toasts the error, because the page has no form to host an inline error.
- **`handleDownload`**:
  - It clears the previous error, `exportGone` and `saved`, and sets `downloading`.
  - It calls `downloadAccountExport()`, then `saveDownload(file)` and sets `saved`. A success with no body does nothing.
  - On failure it sets `exportGone` from `absentIs(error, 404)` and calls `reportDownloadError`.
  - `downloading` is reset in `finally`.
- **`useBlockingError`**: provides `downloadError`, `reportDownloadError` and `clearDownloadError` for this page's own blocked state.
- **Template**:
  - A status paragraph is chosen by status: `ready` (intro plus `formatDate(expiresAt)`), `building`, `failed`, or the "none" hint once the status is known.
  - The download button is disabled unless the status is `ready` or a download is in flight.
  - Below it are a success alert, an `InlineErrorAlert`, and an extra "gone" hint shown only after a 404.
  - `data-test` attributes: `account-export-building`, `account-export-failed`, `account-export-none`, `account-export-download`, `account-export-saved`, `account-export-error`.
  - All text comes from `account-export-page.*` i18n keys.

## Relationships
- **`../stores/profile.ts`**: `useAccountProfileStore` supplies `fetchAccountExport` and `downloadAccountExport`.
- **`src/infrastructure/utils/logger.ts`**: it is a graph neighbor, but this file doesn't import it directly.
- **`tests/account-export-download-view.spec.ts`**: the view's spec, which presumably relies on the `data-test` hooks.
- **`Profile.vue`, `NoteEdit.vue`, `UserEdit.vue`, `WebhookEdit.vue`**: neighbors in the graph. This file shows no direct interaction with them.
- **`tests/unit/scripts/mutation/ci/waves.spec.ts`**: a neighbor in the graph, with no interaction visible in this file.
- **Infrastructure helpers it imports**: `saveDownload`, `useBlockingError`, `useAmbientError`, `absentIs`, `formatDate`, and the `InlineErrorAlert` molecule.

## Notes
- The "kept for a few days" hint (`gone-hint`) is used in two places: as the "no export" message, and after a download 404, where the status said `ready` but the file had expired or been replaced.
- The saved filename is whatever the server names it (`account-export-<date>.json`).
