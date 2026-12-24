---
source: orval.config.ts
generated_at: 2026-12-24T23:13:45.434869+00:00
model: claude-code:claude-sonnet-5-5
---

# orval.config.ts

## Purpose
Orval configuration that generates the project's API client from `openapi.yaml`. It produces two outputs: typed axios functions with TypeScript types, and Zod schemas for validating forms and API responses. Both stay in sync with the spec and are not meant to be hand-written.

## Key elements
- **`contentTypeOperationNames`** is a transformer applied to the `api` output. Eight operations accept either JSON or multipart (replace/update account, create/replace/update user, create/replace/update product). With `splitByContentType`, Orval generates one function per content type and names them with a `WithJson` or `WithFormData` suffix. The transformer strips the trailing `WithJson` suffix, so JSON call sites keep the plain name. It renames a trailing `WithFormData` to `WithMultipart`. Other operations are returned unchanged.
- **Default export (`defineConfig`)** defines two targets:
  - **`api`**
    - Input is `./openapi.yaml`. Output is `./contracts/rest.generated/index.ts` (a generated output path), with `mode: 'single'`.
    - `client` stays at Orval's default, `axios-functions`.
    - The mutator is `orvalMutator` from `./src/infrastructure/http/index.ts`. It routes calls through the shared HTTP instance, which handles auth headers and token refresh.
    - Every generated function gets an `options?` argument forwarded to axios. Image uploads use it to pass `onUploadProgress`.
    - `splitByContentType: true` is set, together with the `transformer`.
  - **`zodSchemas`**
    - Uses `client: 'zod'`. Output is `./contracts/rest.generated/schemas.zod.ts` (a generated output path), imported via `@api/schemas`.
    - `override.zod.strict` is `true` for response, body, query, param and header. This makes Orval emit `zod.strictObject`.

## Relationships
No graph neighbors. The file imports `defineConfig` from `orval` and the `GeneratorVerbOptions` type from `@orval/core`. Its configuration refers to paths outside the dependency graph: it reads `openapi.yaml`, writes generated output under `contracts/rest.generated/`, and names `orvalMutator` in `src/infrastructure/http/index.ts` as the mutator.

## Notes
- There is deliberately no `mocks` block. Dev and e2e run against the paired backend's demo profile, which is the real API with in-memory, seeded data. The comments say that backend-less rendering could be added with `mode: 'split'` and `mock: true`.
- Strict Zod objects match the spec, where every object schema has `additionalProperties: false` (92 of them). The two exceptions, `ErrorItem.details` and the audit `metadata` map, are free-form maps that generate as `zod.record` and are unaffected by the flag. The comments say not to turn `strict` off. A schema that needs unknown keys should be modeled as a free-form map in the spec.
- Without `splitByContentType`, Orval generates FormData encoding only for operations with a single request content type. Operations with two content types would pass the body straight to the mutator with no encoding.
