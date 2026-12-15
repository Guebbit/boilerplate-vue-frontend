---
source: tests/unit/infrastructure/utils/uploads.spec.ts
generated_at: 2026-12-14T12:26:17.709949+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/uploads.spec.ts

## Purpose
Vitest unit tests for the client-side upload limits in `src/infrastructure/utils/uploads.ts`. The limits are a hand-maintained copy of the backend's (`<paired-backend>/storage.ts`), so nothing generated would flag drift. These tests pin the rule's shape: which MIME types pass and exactly where the size boundary sits. They deliberately do not assert that rejected files are unsafe. The backend gates every upload regardless, and the browser is not where security lives.

## Key elements
- **`setLocale(locale)`**: helper that calls `loadLocale` and then waits for `nextTick`.
- **`fileOfSize(bytes, type)`**: builds a `File` of an exact byte length from a `Uint8Array`, with no real image needed. The client rules only read `type` and `size`.
- **`messagesOf(value)`**: returns the issue messages from `imageUploadSchema.safeParse`, or `[]` if there is no error.
- **`accepted types`** suite:
  - Every entry of `ACCEPTED_UPLOAD_TYPES` (imported from `@api/upload-types`) is accepted.
  - `image/gif`, `image/svg+xml`, `application/pdf`, `text/plain` and the empty string are rejected.
  - `image/jpg` is rejected and `image/jpeg` is accepted.
  - `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE` split on `,` equals `ACCEPTED_UPLOAD_TYPES`.
- **`size limit`** suite:
  - A file of exactly `MAX_UPLOAD_BYTES` passes and one byte more fails.
  - An empty file passes. That case is left to the backend.
- **`imageUploadSchema`** suite (locale reset to `en` before the suite and after each test):
  - A valid image passes.
  - `undefined` passes, because the field is optional on all four forms.
  - A wrong type produces the `image-upload-form.wrong-type` message.
  - An oversized file produces `size-exceeded` with `{size}` replaced by `MAX_UPLOAD_SIZE_LABEL`.
  - A non-file value such as a path string fails.
  - The same schema object yields English and then Italian messages after the locale switch.

## Relationships
The dependency graph lists no neighbors for this file. From its imports, it depends on the following modules:
- `src/infrastructure/utils/uploads.ts` is the module under test. The spec imports `isAcceptedImageType`, `isWithinUploadSizeLimit`, `imageUploadSchema`, `MAX_UPLOAD_BYTES`, `MAX_UPLOAD_SIZE_LABEL` and `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE` from it.
- `@api/upload-types` provides `ACCEPTED_UPLOAD_TYPES`, the shared type list.
- `@/i18n` (`loadLocale`) and the English and Italian locale message catalogs back the localized-message assertions.

## Notes
- The file starts with a `// requires-module: notes` marker.
- The size boundary is inclusive. This matches multer's `limits.fileSize`, which rejects only files that exceed the limit, so an off-by-one would reject a file the API accepts.
- `image/jpg` is not an IANA type and is not in the contract. The backend tolerates it, but the client does not accept it. Browsers report `image/jpeg` for `.jpg` files.
- The locale test checks the "one module-scope schema object, messages resolved at parse time" convention. The schema is parsed in two languages without being rebuilt. A comment in the spec points to the notes module's schemas for this thunk contract.
