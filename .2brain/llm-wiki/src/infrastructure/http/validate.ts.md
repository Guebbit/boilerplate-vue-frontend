---
source: src/infrastructure/http/validate.ts
source_sha256: 70f77f08efda83948a4d84aa443bd9c42d2ff02e0e16797d593ff2f04215a706
context_sha256: 759a9aeb9c201611a68218061aea8556a9b6843a1996f17884c52d5541e94bcf
generated_at: 2026-12-14T09:59:17.628115+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/validate.ts

## Purpose
Contract validation for `orvalMutator`. It uses feature flags to decide whether to parse outgoing request bodies and incoming response bodies through Zod schemas resolved for the request. A real mismatch is reported to observability and, depending on profile, thrown. An unmapped route is only logged. It exists so the generated API types' promise (a body on every 2xx) holds at runtime, including in production.

## Key elements
- `shouldValidateResponses()`: reads `VITE_VALIDATE_RESPONSES` (`'true'`/`'false'`). If unset, it returns true unless `MODE === 'test'`.
- `shouldValidateRequests()`: the request twin, driven by `VITE_VALIDATE_REQUESTS` with the same default.
- `isReportOnly()`: true when `import.meta.env.PROD` is set and `VITE_CONTRACT_THROW !== 'true'`. In this mode a mismatch is reported but never blocks the call.
- `formatContractIssues(issues)`: formats every Zod issue as `  - <path>: <message>` lines, using `(root)` for an issue on the value itself.
- `validateResponseAgainstContract(config, data)`:
  - Skips `responseType === 'blob'`.
  - Resolves the schema via `resolveResponseSchema`.
  - On an unmapped route, logs a `[contract]` warning unless the schema table is still loading (`isResponseSchemaTableLoading`).
  - In report-only mode, calls `.strip()` on object schemas so unknown keys are dropped before parsing.
  - On failure, sends the diagnostic to `useObservabilityStore().captureException`.
  - If not report-only, it also logs the diagnostic with `logger.error` and throws a `syntheticProblem(0, 'Contract Mismatch', 'CONTRACT_MISMATCH', translate('api-errors.unknown'))` envelope.
- `validateRequestAgainstContract(config)`:
  - Only checks plain JSON payloads. It skips `FormData`, `Blob` and non-objects.
  - Resolves the schema via `resolveRequestSchema` and does nothing if the route is unmapped.
  - On failure, reports to observability.
  - If not report-only, it logs and throws a plain `Error` carrying the full diagnostic.
- `isJsonPayload` (internal): the guard used by the request validator.

## Relationships
- `response-schema-map.ts`: supplies `resolveResponseSchema`, `resolveRequestSchema` and `isResponseSchemaTableLoading`.
- `problem.ts`: supplies `syntheticProblem`, which builds the thrown response-side rejection.
- `contract-mismatch-text.ts`: supplies `CONTRACT_MISMATCH_TEXT`, embedded in every diagnostic message.
- `types.ts`: supplies `AxiosResponseErrorData`, which the thrown envelope must satisfy.
- `index.ts`: a graph neighbor, but its interaction is not visible from this file.
- Outside the http folder it uses the logger, the observability store and `translate` from `@/i18n`. Its documented caller is `orvalMutator`.

## Notes
- The `MODE !== 'test'` default matters. Vitest also sets `DEV`, and many unit tests use deliberately partial fixtures.
- Production is report-only by design, so an additive backend field cannot cause an outage. Only `build:e2e` sets `VITE_CONTRACT_THROW=true`, which makes the e2e bundle throw despite `PROD` being true.
- The two throw types differ. The response side throws a generic envelope (the issue details go only to Faro and the console), while the request side throws an `Error` containing the issue list.
- `.strip()` is applied by checking `schema.type === 'object'`, not `instanceof`. Importing zod as a value would pull it into the entry chunk. Non-object schemas, such as a `oneOf` login answer, are never stripped.
- The validators only check. They never rewrite a body, so converting `''` to `null` stays with `toRequestBody`.
- The Cypress `[contract]` hook relies on the `logger.error` line to fail a test.
