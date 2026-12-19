---
source: orval.config.ts
generated_at: 2026-12-19T04:19:56.855742+00:00
model: claude-code:claude-sonnet-5-5
---

# orval.config.ts

## Purpose

Orval configuration that generates the project's API client from `openapi.yaml`. It produces two outputs from the same spec: typed axios functions with TS types, and Zod schemas. Generated code goes under `contracts/rest.generated/`.

## Key elements

- **`contentTypeOperationNames`** is a transformer applied to the `api` output.
  - Some operations accept the same payload as JSON or multipart. Orval only emits FormData encoding for operations with a single request content type.
  - `splitByContentType` generates one function per content type, with the suffixes `WithJson` and `WithFormData` appended to the operation name.
  - The transformer strips a trailing `WithJson` (regex `/WithJson$/`) so JSON call sites keep the plain name. It renames a trailing `WithFormData` (regex `/WithFormData$/`) to `WithMultipart`. Other content types pass through unchanged.
- **Default export (`defineConfig`)** has two targets:
  - **`api`**
    - Reads `./openapi.yaml` and writes the generated client to the `index.ts` file under `contracts/rest.generated/` in `single` mode.
    - Uses orval's default client, `axios-functions`.
    - Routes every call through the `orvalMutator` export of `./src/infrastructure/http/index.ts`. The mutator's second `options` parameter makes each generated function accept an `options?` argument forwarded to axios, which is how image uploads pass `onUploadProgress`.
    - Sets `splitByContentType: true` and `transformer: contentTypeOperationNames`.
  - **`zodSchemas`**
    - Reads `./openapi.yaml` and writes the Zod schemas to `schemas.zod.ts` under `contracts/rest.generated/`, with `client: 'zod'`.
    - Sets `override.zod.strict` to `true` for response, body, query, param and header, so objects are emitted as `zod.strictObject`.

## Relationships

No graph neighbors. The file only refers to other files by path in its configuration: `./openapi.yaml` as the input spec, `./src/infrastructure/http/index.ts` for the mutator, and the generated outputs under `contracts/rest.generated/`. The comments say the Zod schemas are imported via `@api/schemas`.

## Notes

- There is deliberately no `mocks` block. Dev and e2e run against the paired backend's demo profile (the real API, in-memory and seeded). The file notes that `mode: 'split'` plus `mock: true` would be the wiring if a backend-less mode is ever wanted.
- The strict Zod setting is intentional. Every object schema in the spec is `additionalProperties: false` (92 of them). The free-form maps (`ErrorItem.details` and the audit `metadata`) generate as `zod.record` and are unaffected. The file says not to turn this off. If a schema needs unknown keys, model it as a free-form map in the spec.
- The eight dual-content-type operations are replace/update account, create/replace/update user, and create/replace/update product.
- The Zod schemas should never be hand-written, since they are always in sync with the spec.
