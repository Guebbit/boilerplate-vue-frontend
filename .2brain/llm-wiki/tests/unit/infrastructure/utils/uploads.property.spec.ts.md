---
source: tests/unit/infrastructure/utils/uploads.property.spec.ts
source_sha256: 1f300be7bd8b77703c5a52ad06f9182beb7a610651fa86e06ec64578c46b0357
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T12:26:01.930458+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/uploads.property.spec.ts

## Purpose
Property-based tests (vitest + fast-check) for the upload predicates in `src/infrastructure/utils/uploads.ts`. It was split out of `formatters.property.spec.ts` because the accepted MIME types come from the generated contract `@api/upload-types`, which exists only in builds that include modules uploading files (hence the `// requires-module: notes` marker). It follows the same two rules as the formatters spec: a fixed seed, and any counterexample becomes an ordinary example case.

## Key elements
- `RUN`: shared fast-check options (`seed: 20_260_808`, `endOnFailure: true`), so failures reproduce.
- `makeFile(type, size)`: builds a `File` stub through `asStub<File>`. Only `type` and `size` are set, since those are the only fields the predicates read.
- Property "accepts a type if and only if it is on the shared list": for arbitrary strings and naturals, `isAcceptedImageType` matches `ACCEPTED_UPLOAD_TYPES.includes(type)`.
- Property "is case-sensitive about the mime type": the upper-cased form of every accepted type is rejected. This matches the backend's verbatim `fileFilter` comparison, so the client doesn't accept files the server would reject.
- Property "treats the size limit as inclusive": for any natural `size`, `isWithinUploadSizeLimit` equals `size <= MAX_UPLOAD_BYTES`.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, used to fake `File` objects.

## Notes
- The code under test comes from `@/infrastructure/utils/uploads` (`isAcceptedImageType`, `isWithinUploadSizeLimit`, `MAX_UPLOAD_BYTES`), and `ACCEPTED_UPLOAD_TYPES` comes from `@api/upload-types`.
- The exact boundary (`MAX_UPLOAD_BYTES` and one byte over) is deliberately not asserted here. A comment says `uploads.spec.ts` already has it as an example, and `fc.nat()` would only hit that value by chance.
- The `requires-module: notes` marker means the file only applies to builds that generate `@api/upload-types`.
