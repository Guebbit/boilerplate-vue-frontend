---
source: orval.config.ts
generated_at: 2026-12-14T09:24:43.295165+00:00
model: claude-code:claude-sonnet-5-5
---

# orval.config.ts

## Purpose

Orval configuration that generates the project's API client from `./openapi.yaml`. It defines two outputs: typed axios functions plus TypeScript types (`api`), and Zod schemas (`zodSchemas`). Both are written under `contracts/rest.generated/` and are meant to stay in sync with the spec rather than be hand-written.

## Key elements

- **`contentTypeOperationNames`** is a `transformer` for the `api` output. Eight operations accept the same payload as JSON or multipart. The `splitByContentType` option generates one function per content type, with a `WithJson` or `WithFormData` name suffix. The transformer strips the `WithJson` suffix from JSON operations, so existing call sites keep the plain name. It renames the `WithFormData` suffix to `WithMultipart`. Any other content type passes through unchanged.
- **`api` output**
  - Reads `./openapi.yaml`.
  - Uses `mode: 'single'` and writes to a single generated `index.ts` under `contracts/rest.generated/`.
  - Leaves `client` at orval's default, `axios-functions` (plain exported functions).
  - Sets `override.mutator` to `orvalMutator` from `./src/infrastructure/http/index.ts`.
  - Enables `splitByContentType` and the transformer above.
- **`zodSchemas` output**
  - Reads the same spec.
  - Uses `client: 'zod'` and writes a `schemas.zod.ts` file under `contracts/rest.generated/`.
  - Sets `override.zod.strict` to `true` for response, body, query, param and header. This emits `zod.strictObject`, so undeclared keys are rejected rather than stripped.
- **Default export** is `defineConfig({ api, zodSchemas })`.

## Relationships

No graph neighbors, so this file has no tracked dependencies on other files. It only refers to paths by string in its configuration:
- `./openapi.yaml` is the input for both outputs.
- `./src/infrastructure/http/index.ts` is named as the source of the `orvalMutator` function. The comments say it handles HTTP, auth headers and token refresh.
- `contracts/rest.generated/` is the output location for generated code. The comments say the Zod schemas are imported through `@api/schemas`.

## Notes

- The mutator takes a second `options` parameter. Every generated function therefore accepts an optional `options?` argument forwarded to axios, which lets image uploads pass `onUploadProgress` through the generated client.
- Orval only emits FormData encoding for operations with a single request content type. With two, it passes the body to the mutator unencoded, which is why `splitByContentType` is used.
- Strict Zod mode is deliberate. The comments say all 92 object schemas in the spec are `additionalProperties: false`. The two free-form maps, `ErrorItem.details` and the audit `metadata`, generate as `zod.record` and are unaffected. The comments say not to turn it off. A schema that needs to accept unknown keys should be modelled as a free-form map in the spec.
- There is intentionally no `mocks` block. Dev and e2e run against the backend's demo profile instead. The comment says that if a render-only mode is ever needed, the wiring would be `mode: 'split'` plus `mock: true`.
