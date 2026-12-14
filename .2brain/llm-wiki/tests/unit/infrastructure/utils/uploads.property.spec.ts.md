---
source: tests/unit/infrastructure/utils/uploads.property.spec.ts
source_sha256: 1f300be7bd8b77703c5a52ad06f9182beb7a610651fa86e06ec64578c46b0357
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T09:10:37.046643+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/uploads.property.spec.ts

## Purpose
Property-based tests (vitest + fast-check) for the upload predicates in `src/infrastructure/utils/uploads.ts`. It was split out of `formatters.property.spec.ts` because the accepted MIME types come from the generated `@api/upload-types` contract, which only exists in builds that include modules that upload files (hence the `// requires-module: notes` header).

## Key elements
- `RUN` — shared fast-check options: fixed seed `20_260_808` and `endOnFailure: true`, so failures reproduce.
- `makeFile(type, size)` — builds a `File` stub via `asStub<File>`; only `type` and `size` are populated, since those are the only fields the predicates read.
- Property: `isAcceptedImageType` returns true exactly when the arbitrary string is in `ACCEPTED_UPLOAD_TYPES`.
- Property: `isAcceptedImageType` is case-sensitive. The upper-cased version of every accepted type is rejected, matching the backend's verbatim `fileFilter` comparison. A client-side lowercase would accept files the server rejects.
- Property: `isWithinUploadSizeLimit` is inclusive. For any natural-number size, the result equals `size <= MAX_UPLOAD_BYTES`.

## Relationships
- `tests/support/stub.ts` — supplies `asStub`, used to fake `File` objects.
- Also imports `MAX_UPLOAD_BYTES`, `isAcceptedImageType`, and `isWithinUploadSizeLimit` from `@/infrastructure/utils/uploads` (the code under test) and `ACCEPTED_UPLOAD_TYPES` from `@api/upload-types`.

## Notes
- The exact boundary (`MAX_UPLOAD_BYTES` and one byte over) is deliberately not asserted here. It is already an example in `uploads.spec.ts`, and `fc.nat()` would only hit it by luck.
- Convention (shared with `formatters.property.spec.ts`): a fixed seed, and a counterexample found by a property becomes an ordinary example case.
- The module-gated header means the file depends on the generated `@api/upload-types`. It cannot run in builds without that contract.
