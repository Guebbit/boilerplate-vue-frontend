---
source: src/infrastructure/http/validate.ts
source_sha256: 3673cef45828bd8cccf591080bbb6b684f9b312392d33798e0cecb96d904fa36
context_sha256: a3644d816e938df607a86609eb3095c641b14d487504485003b5cfd4e3a662b0
generated_at: 2026-12-29T05:52:42.937026+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/validate.ts

## Purpose
Contract validation for `orvalMutator`. It decides, through env-driven feature flags, whether outgoing request bodies and incoming response bodies are parsed through Zod schemas generated from the OpenAPI spec. It also decides what happens on a mismatch: throw (dev, unit and e2e) or report only (production). It is the frontend counterpart of the backend's `toSatisfyApiSpec()` contract tests. It exists so stores can trust the generated types without guarding every read.

## Key elements
- `shouldValidateResponses()`: reads `VITE_VALIDATE_RESPONSES` (`'true'`/`'false'`). If unset, it is on unless `MODE === 'test'`, so it is on in production too.
- `shouldValidateRequests()`: the request-side twin. It reads `VITE_VALIDATE_REQUESTS` and uses the same default. It only validates and never rewrites a body.
- `isReportOnly()`: true when `PROD` is set and `VITE_CONTRACT_THROW !== 'true'`. Mismatches are reported but never thrown.
- `formatContractIssues(issues)`: formats every Zod issue as `  - <path>: <message>` lines, using `(root)` for an empty path.
- `validateResponseAgainstContract(config, data)`:
  - Skips `responseType === 'blob'`.
  - Resolves the schema with `resolveResponseSchema`. An unmapped route is logged with `logger.warn` and skipped, unless the schema table is still loading, in which case it stays silent.
  - In report-only mode it calls `.strip()` on object schemas, so unknown keys are dropped.
  - On failure it sends the diagnostic to `useObservabilityStore().captureException`.
  - Outside report-only mode it logs the error and throws a `syntheticProblem(0, 'Contract Mismatch', 'CONTRACT_MISMATCH', translate('api-errors.unknown'))`. This is an `AxiosResponseErrorData`.
- `validateRequestAgainstContract(config)`:
  - Only checks plain JSON payloads. It skips `FormData`, `Blob` and non-objects, and it fails open on an unmapped route.
  - On failure it reports to the observability store.
  - Outside report-only mode it logs and throws a plain `Error` carrying the full diagnostic.
- `isJsonPayload` (private): guards against asking a JSON schema to parse multipart bodies.

## Relationships
- `response-schema-lookup.ts`: supplies `resolveResponseSchema`, `resolveRequestSchema` and `isResponseSchemaTableLoading`, which map a method and URL to a schema.
- `problem.ts`: `syntheticProblem` builds the rejection envelope.
- `contract-mismatch-text.ts`: `CONTRACT_MISMATCH_TEXT` is the shared wording in both diagnostics.
- `types.ts`: provides the `AxiosResponseErrorData` type that the thrown value satisfies.
- `index.ts`: the neighbor in the dependency graph. Judging by the `orvalMutator` references in the doc comments, it is the call site for these functions, but that is not shown in this file.
- Outside the folder it uses the logger, the observability store (`captureException`) and `translate` from i18n.

## Notes
- The `MODE !== 'test'` default is deliberate. Vitest also sets `DEV`, and many unit tests use partial fixtures.
- Report-only mode strips unknown keys but still reports missing or mistyped fields. Schemas that are not objects (such as the `oneOf` login answer) are never stripped.
- The object check uses `schema.type === 'object'` plus a cast, not `instanceof`. A value import of zod would pull all of it into the entry chunk.
- The response rejection is deliberately generic, because a contract mismatch is a deployment defect and not something the user can act on. The full field list goes only to Faro (observability) and the console. The Cypress `[contract]` hook fails tests on the `logger.error` line.
- `VITE_CONTRACT_THROW=true` makes a production-built bundle throw. Only `build:e2e` sets it.
