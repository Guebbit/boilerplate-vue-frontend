---
source: src/infrastructure/utils/uploads.ts
source_sha256: f9c6550d8b776b8f2a3fd4d52e176a7d562d13d0933b168adfc83eaae1117ecf
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:15:14.053191+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/uploads.ts

## Purpose
Client-side mirror of the backend's image-upload limits, plus a reusable Zod rule built from them. It is a UX affordance only: it lets users learn early that a file is too large or the wrong type. The backend independently re-checks Content-Type and magic bytes.

## Key elements
- `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE`: `ACCEPTED_UPLOAD_TYPES` joined with commas, for a file input's `accept` attribute. Because it comes from the same source as the validation, the picker filter and the rule agree.
- `MAX_UPLOAD_BYTES`: the maximum upload size in bytes. It reads `runtimeValue('MAX_UPLOAD_BYTES')`, then `import.meta.env.VITE_MAX_UPLOAD_BYTES`. A non-numeric or zero value falls back to 5 MB.
- `MAX_UPLOAD_SIZE_LABEL`: `formatFileSize(MAX_UPLOAD_BYTES)`, computed once, for hints and error messages.
- `isAcceptedImageType(file)`: checks the file's declared type against `ACCEPTED_UPLOAD_TYPES` using `isAcceptedFileType` with `caseSensitive: true`.
- `isWithinUploadSizeLimit(file)`: checks the file size against `MAX_UPLOAD_BYTES` using `isWithinFileSize`.
- `imageUploadSchema`: an optional Zod schema, `z.instanceof(File)` refined with the type check and then the size check. It is meant to be `.extend()`ed into form schemas.

## Relationships
- `@api/upload-types`: supplies `ACCEPTED_UPLOAD_TYPES`, so the accepted types are not restated here.
- `@guebbit/js-toolkit`: supplies `formatFileSize`, `isAcceptedFileType` and `isWithinFileSize`.
- `@/i18n`: `translate` supplies the error messages.
- `@/infrastructure/runtime-config`: `runtimeValue` supplies a per-deployment override of the size limit.
- `zod`: builds the schema.
- The file's docs say four forms across two domains share `imageUploadSchema`. No graph neighbors are listed.

## Notes
- The size limit is a restated number because the contract cannot carry it. Deployments must keep it in line with the backend's `NODE_MAX_UPLOAD_BYTES`.
- The type and size checks are separate predicates, so each failure produces its own message.
- The type check is deliberately case-sensitive. The backend's fileFilter compares verbatim, so lowercasing first would accept files the server rejects.
- Error messages are thunks, resolved at parse time against the active locale. The `instanceof` failure and the type failure both use `image-upload-form.wrong-type`. The size failure uses `image-upload-form.size-exceeded` with the formatted size.
- `MAX_UPLOAD_BYTES` and its label are evaluated once at module load.
