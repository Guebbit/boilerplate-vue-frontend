---
source: src/infrastructure/http/validate.ts
source_sha256: 3673cef45828bd8cccf591080bbb6b684f9b312392d33798e0cecb96d904fa36
context_sha256: a3644d816e938df607a86609eb3095c641b14d487504485003b5cfd4e3a662b0
generated_at: 2026-12-29T05:08:10.875228+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/validate.ts

## Purpose
Contract validation for `orvalMutator`. It decides, through env-driven feature flags, whether outgoing request bodies and incoming response bodies are parsed through Zod schemas generated from the OpenAPI spec. It also decides what a mismatch does: throw in dev, unit and e2e, or only report in production. The aim is to make the generated types' promise true, namely that a 2xx response carries the documented body. Stores rely on that promise and don't guard each read.

## Key elements
- `shouldValidateResponses()` / `shouldValidateRequests()` read `VITE_VALIDATE_RESPONSES` / `VITE_VALIDATE_REQUESTS` (`'true'`/`'false'`). When the variable is unset, they default to ON unless `MODE === 'test'`.
- `isReportOnly()` is true when `import.meta.env.PROD` is set and `VITE_CONTRACT_THROW !== 'true'`. In that mode a mismatch is reported but never thrown.
- `formatContractIssues(issues)` turns Zod issues into `  - <path>: <message>` lines, using `(root)` for an empty path.
- `validateResponseAgainstContract(config, data)` validates a response body:
  - It skips `responseType === 'blob'`.
  - It resolves the schema with `resolveResponseSchema`.
  - For an unmapped route it logs a `[contract]` warning and returns. The warning is suppressed while the schema table is still loading.
  - In report-only mode it calls `.strip()` on object schemas, so unknown keys are dropped rather than rejected.
  - On a failed `safeParse` it sends the full diagnostic to Faro via `useObservabilityStore().captureException`.
  - Outside report-only mode it also logs the diagnostic with `logger.error`. It then throws a `syntheticProblem(0, 'Contract Mismatch', 'CONTRACT_MISMATCH', translate('api-errors.unknown'))` envelope, typed as `AxiosResponseErrorData`.
- `validateRequestAgainstContract(config)` validates an outgoing JSON body:
  - It skips bodies that aren't plain JSON, such as `FormData`, `Blob` or no body.
  - It skips unmapped routes (resolved with `resolveRequestSchema`).
  - On a mismatch it reports to Faro. Outside report-only mode it also logs and throws a plain `Error` carrying the diagnostic.
  - In production the request is sent anyway, and the backend answers 422.

## Relationships
- `response-schema-lookup.ts` supplies `resolveResponseSchema`, `resolveRequestSchema` and `isResponseSchemaTableLoading`.
- `problem.ts` supplies `syntheticProblem`, which builds the rejection envelope.
- `contract-mismatch-text.ts` supplies `CONTRACT_MISMATCH_TEXT`, which is embedded in the diagnostics.
- `types.ts` supplies the `AxiosResponseErrorData` type that the thrown envelope must satisfy.
- `index.ts` is a graph neighbor, but this file shows no interaction with it.
- Outside the HTTP folder it uses `logger`, `useObservabilityStore` (Faro), and `translate` from i18n. The doc comments name `orvalMutator` as the consumer.

## Notes
- The `MODE !== 'test'` default matters because Vitest also sets `DEV: true`, and many unit tests use deliberately partial fixtures.
- The e2e bundle is a production build, so `VITE_CONTRACT_THROW=true` (set only by `build:e2e`) is needed for it to throw. Any other build is report-only.
- The response thrown on a mismatch is deliberately generic. The field-level detail goes only to Faro and the console. The Cypress `[contract]` hook relies on the `logger.error` line to fail tests.
- The schema is type-checked with `mappedSchema.type === 'object'` and a cast, not `instanceof`. A value import of zod would pull all of it into the entry chunk. `oneOf` schemas such as login are never stripped.
- Validation only checks bodies. It never rewrites them, since turning `''` into `null` is `toRequestBody`'s job.
