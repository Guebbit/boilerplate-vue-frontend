---
source: orval.config.ts
generated_at: 2026-12-15T05:13:05.946076+00:00
model: claude-code:claude-sonnet-5-5
---

# orval.config.ts

## Purpose
Orval configuration that generates the project's API client from `openapi.yaml`. It defines two generation targets: typed axios functions with TypeScript types (`api`), and Zod schemas for each OpenAPI model (`zodSchemas`). It also holds a small transformer that fixes up the names of generated functions for operations that accept both JSON and multipart bodies.

## Key elements
- **Default export (`defineConfig`)** with two outputs:
  - **`api`**: `mode: 'single'`, written to the `contracts/rest.generated` directory as `index.ts`. It uses orval's default `axios-functions` client (plain top-level functions, no factory). Every call goes through the `orvalMutator` mutator from `src/infrastructure/http/index.ts`. The mutator's second `options` parameter means each generated function accepts an `options?` argument that is forwarded to axios. The image uploads use this to pass `onUploadProgress`. It also sets `splitByContentType: true` and `transformer: contentTypeOperationNames`.
  - **`zodSchemas`**: `client: 'zod'`, written to the `contracts/rest.generated` directory as `schemas.zod.ts`. It sets `override.zod.strict` to `true` for response, body, query, param and header, so Zod emits `zod.strictObject` and rejects undeclared keys instead of stripping them.
- **`contentTypeOperationNames(verb)`**: an orval transformer applied to the `api` output.
  - `splitByContentType` generates one function per content type, with a suffix on the operation name for each type.
  - For `application/json` bodies, the transformer strips a trailing `WithJson` suffix, so existing JSON call sites keep their plain names.
  - For `multipart/form-data` bodies, it renames a trailing `WithFormData` to `WithMultipart`.
  - Any other verb is returned unchanged.

## Relationships
- No dependency-graph neighbors are listed, so this file has no tracked links to other files in the graph.
- It imports `defineConfig` from the `orval` package and the `GeneratorVerbOptions` type from `@orval/core`.
- By configuration only, it reads `openapi.yaml` as input for both outputs, writes generated code under `contracts/rest.generated`, and points the `api` output at `orvalMutator` in `src/infrastructure/http/index.ts`.

## Notes
- **Why the split exists:** orval only emits FormData encoding for operations with a single request content type. With two content types, it passes the body straight to the mutator and generates no encoding. The comments say this affects eight operations that take an optional image: replace/update account, create/replace/update user, and create/replace/update product.
- **No mocks:** there is deliberately no `mocks` block. Dev and e2e run against the paired backend's demo profile instead. The file comments suggest `mode: 'split'` plus `mock: true` if a backend-less mode is ever needed.
- **Zod strictness is intentional:** the comments say all 92 object schemas in the spec are `additionalProperties: false`. The free-form maps (`ErrorItem.details` and the audit `metadata`) generate as `zod.record` and are not affected. If a schema needs to accept unknown keys, model it as a free-form map in the spec, and do not turn `strict` off.
- The generated files are meant to stay in sync with the spec, so they should not be hand-written. Schemas are imported via `@api/schemas`.
