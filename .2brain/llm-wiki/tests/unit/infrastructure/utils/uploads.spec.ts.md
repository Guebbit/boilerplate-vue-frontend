---
source: tests/unit/infrastructure/utils/uploads.spec.ts
source_sha256: 6eb8b34fa12aabee3c91511294a3c7ff5697a745a9c51600b9e027fd3fe146d0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:36:42.966657+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/uploads.spec.ts

## Purpose
Vitest unit tests for the client-side image upload rules in `src/infrastructure/utils/uploads.ts`. The limits are a hand-maintained copy of the backend's (`<paired-backend>/storage.ts`), so nothing generated would flag a drift. These tests pin the shape of the rule: which types pass and exactly where the size boundary sits. They deliberately do not assert that a rejected file is unsafe, because the backend gates every upload regardless.

## Key elements
- **`setLocale(locale)`** – helper that calls `loadLocale` and waits for `nextTick`.
- **`fileOfSize(bytes, type)`** – helper that builds a `File` of an exact byte length (default `image/png`) without a real image. The rules only read `type` and `size`.
- **`messagesOf(value)`** – helper that returns the issue messages from `imageUploadSchema.safeParse`, or `[]` if there is no error.
- **`accepted types`** suite
  - Every entry in `ACCEPTED_UPLOAD_TYPES` is accepted.
  - `image/gif`, `image/svg+xml`, `application/pdf`, `text/plain` and `''` are rejected.
  - `image/jpg` is rejected and `image/jpeg` is accepted.
  - `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE` split on `,` equals the accepted type list.
- **`size limit`** suite
  - A file of exactly `MAX_UPLOAD_BYTES` is within the limit, and `MAX_UPLOAD_BYTES + 1` is not.
  - An empty file is within the limit.
- **`imageUploadSchema`** suite
  - A valid image passes, and so does `undefined` (an untouched picker).
  - A wrong-type file fails with the `image-upload-form.wrong-type` message.
  - An oversized file fails with `size-exceeded`, with `{size}` replaced by `MAX_UPLOAD_SIZE_LABEL`.
  - A non-file value (a string path) fails.
  - The same schema object yields English, then Italian, messages after the locale switches.

## Relationships
The dependency graph lists no neighbors for this file. It imports the module under test (`isAcceptedImageType`, `isWithinUploadSizeLimit`, `imageUploadSchema`, `MAX_UPLOAD_BYTES`, `MAX_UPLOAD_SIZE_LABEL`, `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE`), the shared `ACCEPTED_UPLOAD_TYPES` list from `@api/upload-types`, `loadLocale` from `@/i18n`, and the English and Italian locale JSON files for the expected validation messages.

## Notes
- The first-line `// requires-module: notes` marker declares a dependency on the notes module.
- A comment in the schema test says every schema in the app follows the same thunk contract, and points to the notes module's schemas file.
- The `imageUploadSchema` suite resets the locale to `en` in `beforeAll` and `afterEach`, so the Italian test does not leak into others.
- The size boundary is inclusive because the backend (multer `limits.fileSize`) rejects only files that exceed the limit. An off-by-one would reject a file the API accepts.
- `image/jpg` is not an IANA type, and browsers report `image/jpeg` for `.jpg` files. The backend tolerates `image/jpg`, but the client does not accept it.
- Empty files are accepted client-side on purpose. The test comment leaves them to the backend.
- The schema is optional because the field is optional on all four forms that use it.
