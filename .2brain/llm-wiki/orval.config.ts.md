---
source: orval.config.ts
generated_at: 2026-12-19T05:57:57.764716+00:00
model: claude-code:claude-sonnet-5-5
---

# orval.config.ts

## Purpose
Orval configuration that generates the project's API client from the OpenAPI spec. It defines two generation targets: typed axios functions plus TS types, and Zod schemas that mirror the OpenAPI models. Both outputs are generated, never hand-written.

## Key elements
- **`contentTypeOperationNames`**: an Orval `transformer` applied to the `api` output.
  - Eight operations accept the same payload as JSON or multipart. Orval only emits FormData encoding for operations with a single content type.
  - `splitByContentType` fixes that by generating one function per content type, with the suffixes `WithJson` and `WithFormData` appended to the operation name.
  - The transformer strips a trailing `WithJson` (via the `/WithJson$/` regex), so JSON call sites keep the plain name. It renames a trailing `WithFormData` (via `/WithFormData$/`) to `WithMultipart`. Any other content type passes through unchanged.
- **Default export (`defineConfig`)** with two targets:
  - **`api`**
    - Reads `./openapi.yaml`.
    - Writes a single file, `./contracts/rest.generated/index.ts`.
    - Uses orval's default `axios-functions` client: plain exported functions, no factory.
    - Routes every call through the `orvalMutator` mutator from `./src/infrastructure/http/index.ts`. The mutator takes a second `options` argument, so each generated function has an `options?` parameter forwarded to axios. Image uploads use this to pass `onUploadProgress`.
    - Enables `splitByContentType` and the transformer above.
  - **`zodSchemas`**
    - Reads the same spec.
    - Writes `./contracts/rest.generated/schemas.zod.ts` with `client: 'zod'`.
    - Sets `override.zod.strict` to `true` for response, body, query, param and header, so Orval emits `zod.strictObject`.

## Relationships
No dependency-graph neighbors. The config only refers to other files by path and does not import them. Its comments say the Zod schemas are imported via `@api/schemas`.

## Notes
- Strict mode rejects undeclared keys instead of silently stripping them. This matches the spec, where every object schema has `additionalProperties: false` (92 of them). The two free-form maps (`ErrorItem.details` and the audit `metadata`) generate as `zod.record` and are unaffected. The file says not to turn strict off. A schema that needs unknown keys should be modeled as a free-form map in the spec.
- There is deliberately no `mocks` block. Dev and e2e run against the paired backend's demo profile (the real API, in-memory and seeded). If a backend-less mode is ever wanted, the file's comment suggests `mode: 'split'` plus `mock: true`. That emits MSW handlers into a separate `index.msw` file, to be pulled in only through a flag-guarded dynamic import.
- Inline comments list the other output `mode` options (`single`, `split`, `tags`, `tags-split`). The current choice is `single`.
