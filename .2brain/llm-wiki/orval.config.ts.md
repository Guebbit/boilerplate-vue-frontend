---
source: orval.config.ts
generated_at: 2026-12-14T07:36:55.762778+00:00
model: claude-code:claude-sonnet-5-5
---

# orval.config.ts

## Purpose
Orval configuration that generates the project's API client from `openapi.yaml`. It defines two outputs: typed axios functions plus TS types, and Zod schemas mirroring the OpenAPI models. Both land under `contracts/rest.generated/`.

## Key elements
- **`contentTypeOperationNames`**: Orval transformer applied to the `api` output. It handles operations that accept the same payload as JSON or multipart. With `splitByContentType`, Orval names the split functions with a `WithJson` or `WithFormData` suffix. This transformer strips the `WithJson` suffix, so JSON call sites keep the plain name, and renames the `WithFormData` suffix to `WithMultipart`. Operations with a single content type are returned unchanged.
- **Default export (`defineConfig`)** with two targets:
  - **`api`**: input `./openapi.yaml`, `mode: 'single'`, single-file output in `contracts/rest.generated` (`index.ts`). `client` is left at Orval's default (`axios-functions`). The mutator is `orvalMutator` from `./src/infrastructure/http/index.ts`. `splitByContentType: true` is set, with `contentTypeOperationNames` as the transformer.
  - **`zodSchemas`**: input `./openapi.yaml`, `mode: 'single'`, single-file output in `contracts/rest.generated` (`schemas.zod.ts`), `client: 'zod'`. All `strict` flags are on (`response`, `body`, `query`, `param`, `header`).

## Relationships
No graph neighbors; this file has no tracked dependencies on other files. It refers to some paths only as configuration strings, and Orval reads them when it runs:
- `./openapi.yaml`: the input spec for both outputs.
- `./src/infrastructure/http/index.ts`: supplies `orvalMutator`, which handles HTTP for every generated function, including auth headers and token refresh.
- `contracts/rest.generated/`: the output directory. Zod schemas are imported via `@api/schemas`.

## Notes
- The generated files are never hand-edited. The Zod schemas must stay in sync with the spec.
- `orvalMutator` takes a second `options` parameter. Every generated function therefore exposes an `options?` argument forwarded to axios, which is how image uploads pass `onUploadProgress`.
- Orval generates FormData encoding only for operations with a single request content type. With two content types it passes the body straight to the mutator. `splitByContentType` works around this for the eight operations that accept JSON or multipart, such as the account, user and product create, replace and update operations.
- `strict` makes Orval emit `zod.strictObject`, so undeclared keys are rejected instead of stripped. This is deliberate. Every object schema in the spec is `additionalProperties: false`, and the free-form maps (`ErrorItem.details` and the audit `metadata` map) generate as `zod.record` and are unaffected. If a schema needs to accept unknown keys, model it as a free-form map in the spec. Do not turn `strict` off.
- There is deliberately no `mocks` block. Dev and e2e run against the paired backend's demo profile instead of MSW stubs. If a render-only mode is ever needed, the comment suggests `mode: 'split'` plus `mock: true`.
