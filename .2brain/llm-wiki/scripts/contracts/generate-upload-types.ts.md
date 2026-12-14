---
source: scripts/contracts/generate-upload-types.ts
source_sha256: a4351576a8fb9424b9629883d5cebbeefafe68644deee95896b519c5a57a72e1
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-14T07:43:14.809229+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-upload-types.ts

## Purpose
A standalone `tsx` script that reads the bundled `openapi.yaml` at the repo root and generates a TypeScript file listing the accepted upload media types. The contract is the single place the list is written. The backend's `fileFilter` and the frontend's file picker both consume the generated output. The backend keeps its own copy of this script, which writes to `<paired-backend>/api.generated/upload-types.ts` from the same `openapi.yaml`.

## Key elements
- **Input and output:** The input is `openapi.yaml`, resolved from the repo root via `import.meta.url` because the script runs as ESM. The output path comes from the required `--out` argument.
- **`MediaType` / `OpenApiDocument`:** Minimal interfaces covering only the parts of the OpenAPI document the script reads.
- **`declared` map:** Maps each distinct `encoding.imageUpload.contentType` value to the list of `METHOD route` operations that declare it. The script reads it from `requestBody.content['multipart/form-data']` for every operation under `paths`.
- **Disagreement check:** If more than one distinct contentType is declared, the script prints each value with the operations naming it and exits with code 1.
- **`types`:** The single declared string, split on `,` and trimmed. If no upload route exists, it is an empty array.
- **Generated output:**
  - `ACCEPTED_UPLOAD_TYPES`: a `const` array of the media types, serialized with `JSON.stringify`.
  - `AcceptedUploadType`: the union type derived from that array.
  - The file begins with "DO NOT EDIT" headers that point to `npm run gen:api`.

## Relationships
- Imports `requiredPath` from `scripts/cli.ts` to read the `--out` argument. The path is resolved against the repo root.

## Notes
- The contentType values are stamped into `openapi.yaml` by the bundler from the root's `x-image-upload-types`. This script does not read `x-image-upload-types` itself.
- Only the `multipart/form-data` `imageUpload` part is inspected.
- The script's work runs at module top level, so importing it executes it.
- An empty list is valid. It happens when a build has no upload route, and there is then no file picker to feed.
- The backend's mirrored copy of this script reads the same `openapi.yaml`, which reaches the frontend as a shared file.
