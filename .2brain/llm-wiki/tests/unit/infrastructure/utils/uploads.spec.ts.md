---
source: tests/unit/infrastructure/utils/uploads.spec.ts
source_sha256: 6eb8b34fa12aabee3c91511294a3c7ff5697a745a9c51600b9e027fd3fe146d0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:41:35.567144+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/uploads.spec.ts

## Purpose
Vitest unit tests for the client-side image upload rules in `src/infrastructure/utils/uploads.ts`. The limits there are a hand-maintained copy of the backend's (`<paired-backend>/storage.ts`), so nothing generated would flag drift. These tests pin the rule's shape: which MIME types pass and exactly where the size boundary sits. They deliberately do not assert that a rejected file is unsafe, because the backend gates every upload regardless and security does not live in the browser.

## Key elements
- **`setLocale(locale)`**: helper that calls `loadLocale` and then waits for `nextTick`.
- **`fileOfSize(bytes, type = 'image/png')`**: helper that builds a `File` of an exact byte length without a real image. The rules only read `type` and `size`.
- **`messagesOf(value)`**: helper that returns the issue messages from `imageUploadSchema.safeParse`, or `[]` on success.
- **`accepted types` suite**:
  - Every entry in `ACCEPTED_UPLOAD_TYPES` (from `@api/upload-types`) is accepted.
  - `image/gif`, `image/svg+xml`, `application/pdf`, `text/plain` and the empty string are rejected.
  - `image/jpg` is rejected, though the backend tolerates it. `image/jpeg` is accepted.
  - `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE` split on `,` equals `ACCEPTED_UPLOAD_TYPES`.
- **`size limit` suite**:
  - A file of exactly `MAX_UPLOAD_BYTES` passes, and one byte more fails. This matches multer's `limits.fileSize`, which rejects only files that exceed the limit.
  - An empty file passes. Rejecting it is left to the backend.
- **`imageUploadSchema` suite**:
  - A valid image passes, and `undefined` passes (the field is optional on all four forms).
  - A wrong-type file yields only the `image-upload-form.wrong-type` message.
  - An oversized file yields only `image-upload-form.size-exceeded`, with `{size}` replaced by `MAX_UPLOAD_SIZE_LABEL`.
  - A non-file value, such as a string path, fails.
  - The same schema object returns English, then Italian, messages after the locale switches.

## Relationships
- The dependency graph lists no neighbors for this file. It is a standalone spec whose imports resolve through path aliases (`@api/upload-types`, `@/i18n`) and the locale JSON files.

## Notes
- The first line is `// requires-module: notes`, which marks a module dependency for this spec.
- The schema suite sets the locale to `en` in `beforeAll` and resets it in `afterEach`, so the Italian test does not leak into others.
- The schema is a single module-scope object that is never rebuilt. The locale test checks that its messages follow the active locale lazily.
- Expected messages are read from the English and Italian locale JSON files, not hard-coded, so wording changes do not break the tests. Key renames will.
- The `undefined` argument in the "nothing picked" test is intentional.
