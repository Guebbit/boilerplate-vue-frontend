---
source: orval.config.ts
source_sha256: eb3b21ae427137d65b7740e1d3f3f4411ba0b59cd96925f7bbe7ca2700c25e27
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:23:46.579947+00:00
model: claude-code:claude-sonnet-5-5
---

# orval.config.ts

## Purpose
Orval configuration that generates the project's API client from `openapi.yaml`. It produces two outputs under `contracts/rest.generated/`: typed axios functions with TS types, and Zod schemas for validation. The generated files are meant to stay in sync with the spec and are not hand-written.

## Key elements
- **`contentTypeOperationNames`** is a transformer applied to the `api` output. Eight operations accept the same payload as JSON or multipart. For these, Orval's `splitByContentType` generates functions with a JSON suffix and a FormData suffix. The transformer strips the trailing JSON suffix, so JSON call sites keep their plain names. It renames the trailing FormData suffix to `WithMultipart`. Operations with a single content type pass through unchanged.
- **Default export (`defineConfig`)** has two targets:
  - **`api`**
    - Reads `./openapi.yaml` and writes its output to the `index.ts` file in the generated directory, in `mode: 'single'`.
    - `client` is left at Orval's default, `axios-functions`.
    - Calls go through the mutator `orvalMutator` from `./src/infrastructure/http/index.ts`. The mutator takes a second `options` argument, so every generated function exposes an `options?` parameter that is forwarded to axios. Image uploads use it to pass `onUploadProgress`.
    - `splitByContentType: true` is set, together with the `contentTypeOperationNames` transformer.
  - **`zodSchemas`**
    - Reads the same spec and writes the `schemas.zod.ts` file in the generated directory, with `client: 'zod'`.
    - Sets `zod.strict` to `true` for `response`, `body`, `query`, `param` and `header`, so schemas are emitted as `zod.strictObject`.

## Relationships
The dependency graph lists no neighbors, so this file has no tracked interactions with other files. It only refers to paths by string in its configuration: the OpenAPI spec as input, the shared HTTP module that supplies `orvalMutator`, and the generated output files. Per the comments, the Zod output is imported via `@api/schemas`.

## Notes
- `strict` is enabled across the board because every object schema in the spec has `additionalProperties: false`. The free-form maps (`ErrorItem.details` and the audit `metadata`) generate as `zod.record` and are unaffected. Without strict mode, extra keys in a response would validate and pass into the app. The comments say not to turn it off. If a schema needs to accept unknown keys, model it as a free-form map in the spec instead.
- There is deliberately no `mocks` block. Dev and e2e run against the paired backend's demo profile instead of generated MSW stubs. The comments say that if a render-only mode is ever wanted, the wiring is `mode: 'split'` plus `mock: true`.
- Orval only emits FormData encoding for operations with a single request content type. This is why `splitByContentType` and the renaming transformer are needed.
