---
source: tests/unit/infrastructure/utils/uploads.spec.ts
generated_at: 2026-12-14T09:10:51.866440+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/uploads.spec.ts

## Purpose
Vitest unit tests for the client-side upload limits in `src/infrastructure/utils/uploads.ts`. The limits are a hand-maintained copy of the paired backend's storage rules, so nothing generated would flag a drift. These tests pin the rule's shape: which types pass and where the size boundary sits. They deliberately do not assert that rejected files are unsafe, because the backend gates every upload itself.

## Key elements
- `setLocale(locale)`: helper that calls `loadLocale` and waits for `nextTick`.
- `fileOfSize(bytes, type = 'image/png')`: helper that builds a `File` of an exact byte length without a real image, since the rules only read `type` and `size`.
- `messagesOf(value)`: helper that runs `imageUploadSchema.safeParse` and returns the issue messages, or `[]` if the parse succeeds.
- `describe('accepted types')`:
  - Every entry of `ACCEPTED_UPLOAD_TYPES` is accepted by `isAcceptedImageType`.
  - `image/gif`, `image/svg+xml`, `application/pdf`, `text/plain` and `''` are rejected.
  - `image/jpg` is rejected while `image/jpeg` is accepted. The backend merely tolerates the non-canonical `image/jpg`.
  - `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE` split on `,` equals `ACCEPTED_UPLOAD_TYPES`.
- `describe('size limit')`:
  - A file of exactly `MAX_UPLOAD_BYTES` is accepted and one byte more is rejected, matching multer's `limits.fileSize` (only exceeding the limit is rejected).
  - An empty file is accepted.
- `describe('imageUploadSchema')`:
  - A valid image passes.
  - `undefined` passes, because the field is optional on all four forms.
  - A wrong type fails with `image-upload-form.wrong-type`.
  - An oversized file fails with `image-upload-form.size-exceeded`, with `{size}` replaced by `MAX_UPLOAD_SIZE_LABEL`.
  - A non-file value (a string path) fails.
  - The same schema object yields English, then Italian, messages after the locale switches.

## Relationships
- The graph lists no dependency neighbors, so this page records no tracked interactions.
- Imports are described under Notes for orientation only.

## Notes
- The file is tagged `// requires-module: notes`.
- Under test: `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE`, `MAX_UPLOAD_BYTES`, `MAX_UPLOAD_SIZE_LABEL`, `imageUploadSchema`, `isAcceptedImageType` and `isWithinUploadSizeLimit` from `src/infrastructure/utils/uploads.ts`.
- `ACCEPTED_UPLOAD_TYPES` comes from `@api/upload-types` and is used as the source of truth for accepted types.
- `loadLocale` from `@/i18n` and the `en.json` and `it.json` locale catalogs supply the localized messages checked in the schema tests.
- The schema is parsed at module scope and must pick up locale changes without being rebuilt (the thunk contract all schemas in the app follow).
- `beforeAll` and `afterEach` reset the locale to `en`, so the Italian test does not leak into others.
- Expected messages come from the locale JSON files rather than hard-coded strings, so the tests follow copy changes.
