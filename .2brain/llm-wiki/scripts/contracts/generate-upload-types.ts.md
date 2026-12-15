---
source: scripts/contracts/generate-upload-types.ts
source_sha256: a4351576a8fb9424b9629883d5cebbeefafe68644deee95896b519c5a57a72e1
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-14T09:30:59.809938+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-upload-types.ts

## Purpose
A `tsx` script that reads the bundled `openapi.yaml` at the repo root and generates a TypeScript file listing the accepted upload media types. The types come from `encoding.imageUpload.contentType` on multipart `imageUpload` parts, which the bundler stamps from the root's `x-image-upload-types`. The backend's `fileFilter` and the frontend's file picker both consume the output, so the contract is the single place the list is written.

## Key elements
- `MediaType` / `OpenApiDocument`: minimal interfaces covering only the parts of the OpenAPI document the script reads.
- `ROOT`: repo root, derived from `import.meta.url` because the script runs as ESM.
- `INPUT`: absolute path to `<ROOT>/openapi.yaml`.
- `OUTPUT`: absolute path from the required `--out` argument, resolved via `requiredPath('out', ROOT)`.
- `declared`: a `Map` from each distinct contentType string to the `METHOD route` operations that declare it.
- Main loop: walks every path and method, reads `requestBody.content['multipart/form-data'].encoding.imageUpload.contentType`, and records it in `declared`.
- `types`: the first declared value split on commas and trimmed, or `[]` if none was declared.
- Output file: contains a "generated, do not edit" header, `export const ACCEPTED_UPLOAD_TYPES = [...] as const`, and `export type AcceptedUploadType = (typeof ACCEPTED_UPLOAD_TYPES)[number]`.

## Relationships
- `scripts/cli.ts`: supplies `requiredPath`, which parses `--out` and resolves it against `ROOT`.

## Notes
- If upload bodies declare more than one distinct contentType, the script prints the conflicting types and operations to stderr and exits with code 1. The whole API must use one list.
- A contract with no upload route yields an empty list, not an error. The header comment says there is no file picker to feed in that case.
- Order follows the contract's comma-separated list.
- The header comment says the backend keeps its own copy of this script, which reads the same `openapi.yaml` (shared with the frontend as a file) and writes its own generated output.
- The generated header names `npm run gen:api` as the regeneration command.
- Usage: `tsx scripts/contracts/generate-upload-types.ts --out <path>`.
