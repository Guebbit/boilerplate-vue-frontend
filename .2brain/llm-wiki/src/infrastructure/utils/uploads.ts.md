---
source: src/infrastructure/utils/uploads.ts
generated_at: 2026-12-14T10:03:22.347342+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/uploads.ts

## Purpose
Client-side mirror of the backend's image-upload limits, plus a reusable Zod rule built from them. It is a UX affordance only: it lets users learn about a wrong type or oversized file before the upload, while the backend independently re-checks `Content-Type` and magic bytes.

## Key elements
- `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE` – `ACCEPTED_UPLOAD_TYPES` joined with commas, for a file input's `accept` attribute. Deriving it from the same list as validation keeps the picker filter and the rule consistent.
- `MAX_UPLOAD_BYTES` – maximum upload size in bytes. It reads `runtimeValue('MAX_UPLOAD_BYTES')`, then `import.meta.env.VITE_MAX_UPLOAD_BYTES`, and falls back to 5 MB if the result is non-numeric or zero.
- `MAX_UPLOAD_SIZE_LABEL` – `formatFileSize(MAX_UPLOAD_BYTES)`, computed once for hints and error messages.
- `isAcceptedImageType(file)` – checks the file's declared type against `ACCEPTED_UPLOAD_TYPES` using `isAcceptedFileType` with `caseSensitive: true`.
- `isWithinUploadSizeLimit(file)` – checks the file size against `MAX_UPLOAD_BYTES` using `isWithinFileSize`.
- `imageUploadSchema` – an optional Zod schema built from `z.instanceof(File)`, `.refine(isAcceptedImageType)` and `.refine(isWithinUploadSizeLimit)`. Forms are meant to `.extend()` it into their own schemas.

## Notes
- The accepted types come from the API contract, but the size cannot, so it is a restated number. A deployment must keep it in line with the backend's `NODE_MAX_UPLOAD_BYTES`.
- Matching is case-sensitive on purpose, because the backend's fileFilter compares verbatim. Lowercasing here would accept files the server then rejects.
- Type and size are separate predicates so each failure gets its own message.
- Error messages are thunks (`error: () => translate(...)`), so they resolve at parse time against the active locale.
- `MAX_UPLOAD_BYTES` and `MAX_UPLOAD_SIZE_LABEL` are computed once at module load, so they do not change if the locale or runtime config changes afterwards.
- The schema's non-`File` branch reuses the same "wrong-type" message as the type check.
- According to the source comments, four forms across two domains share `imageUploadSchema`.
