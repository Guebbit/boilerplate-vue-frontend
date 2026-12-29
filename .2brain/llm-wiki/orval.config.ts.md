---
source: orval.config.ts
generated_at: 2026-12-29T05:35:54.560333+00:00
model: claude-code:claude-sonnet-5-5
---

# orval.config.ts

## Purpose
Orval configuration that generates the project's API client from `openapi.yaml`. It defines two generation targets, `api` (typed axios functions and TS types) and `zodSchemas` (Zod schemas), and includes a transformer that fixes operation naming for endpoints that accept both JSON and multipart bodies.

## Key elements
- **`contentTypeOperationNames`**: an Orval `transformer` that post-processes each `GeneratorVerbOptions`.
  - For `application/json` bodies, it strips a trailing `WithJson` from the operation name (the `/WithJson$/` regex), so JSON call sites keep their plain names. For example, `createProductWithJson` becomes `createProduct`.
  - For `multipart/form-data` bodies, it renames a trailing `WithFormData` (the `/WithFormData$/` regex) to `WithMultipart`.
  - Any other verb is returned unchanged.
- **Default export (`defineConfig`)**: contains two outputs.
  - **`api`**
    - Writes to `./contracts/rest.generated/index.ts` in `mode: 'single'`.
    - Uses the default `axios-functions` client.
    - Routes every call through the `orvalMutator` mutator from `./src/infrastructure/http/index.ts`. The mutator's `options?` parameter lets callers pass axios options such as `onUploadProgress`.
    - Sets `splitByContentType: true` and applies `contentTypeOperationNames` as the transformer.
  - **`zodSchemas`**
    - Writes to `./contracts/rest.generated/schemas.zod.ts` using `client: 'zod'`.
    - Sets `zod.strict` to `true` for response, body, query, param and header, so schemas emit `zod.strictObject`.

## Relationships
No dependency-graph neighbors. The file reads these external paths:
- Input: `./openapi.yaml`.
- Mutator: `orvalMutator` in `./src/infrastructure/http/index.ts`.
- Outputs: `./contracts/rest.generated/index.ts` and `./contracts/rest.generated/schemas.zod.ts`.

It imports `defineConfig` from `orval` and the `GeneratorVerbOptions` type from `@orval/core`.

## Notes
- **Why `splitByContentType` is needed:** Orval only emits FormData encoding for operations with a single request content type. With two content types it passes the body straight to the mutator and generates no encoding. The comments say this affects eight operations: replace/update account, create/replace/update user, and create/replace/update product.
- **Strict Zod schemas:** the comments say all object schemas in the spec set `additionalProperties: false`, so strict mode matches the contract. The two free-form maps (`ErrorItem.details` and the audit `metadata`) generate as `zod.record` and are unaffected. The comments say not to turn strict mode off. If a schema needs to accept unknown keys, model it as a free-form map in the spec.
- **No `mocks` block:** this is deliberate. Dev and e2e run against the paired backend's demo profile instead. The file comments describe `mode: 'split'` plus `mock: true` as the way to add MSW handlers later.
- The generated files under `contracts/rest.generated/` should not be hand-edited.
