---
source: src/infrastructure/http/validate.ts
source_sha256: 70f77f08efda83948a4d84aa443bd9c42d2ff02e0e16797d593ff2f04215a706
context_sha256: 759a9aeb9c201611a68218061aea8556a9b6843a1996f17884c52d5541e94bcf
generated_at: 2026-12-14T08:11:19.717450+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/validate.ts

## Purpose
Contract validation for `orvalMutator`. It gates and runs Zod parses of outgoing request bodies and incoming response bodies against the schemas resolved from the generated OpenAPI contract. A real mismatch is always reported to observability. Whether it also throws depends on the build profile (see `isReportOnly`).

## Key elements
- `shouldValidateResponses()` — feature flag. `VITE_VALIDATE_RESPONSES` `'true'`/`'false'` decides. Unset defaults to ON unless `MODE === 'test'`, which is also ON in production.
- `shouldValidateRequests()` — the request-side twin, controlled by `VITE_VALIDATE_REQUESTS` with the same defaults.
- `isReportOnly()` — true when `import.meta.env.PROD` is set and `VITE_CONTRACT_THROW !== 'true'`. In that mode a mismatch is reported but never thrown.
- `formatContractIssues(issues)` — formats every Zod issue as a `  - <path>: <message>` line. An empty path is shown as `(root)`.
- `validateResponseAgainstContract(config, data)`:
  - Skips `responseType === 'blob'`.
  - Resolves the schema via `resolveResponseSchema`.
  - For an unmapped route, it logs `logger.warn` and returns. It stays silent while `isResponseSchemaTableLoading()` is true.
  - In report-only mode, it applies `.strip()` to object schemas before `safeParse`, so unknown keys are dropped rather than rejected.
  - On a mismatch, it calls `useObservabilityStore().captureException`. Outside report-only mode it also calls `logger.error` and throws a `syntheticProblem(0, 'Contract Mismatch', 'CONTRACT_MISMATCH', translate('api-errors.unknown'))`, typed as `AxiosResponseErrorData`.
- `validateRequestAgainstContract(config)`:
  - Only validates plain JSON payloads. `FormData`, `Blob` and non-objects are skipped.
  - Unmapped routes are skipped silently.
  - On a mismatch, it reports to observability. Outside report-only mode it also logs and throws a plain `Error` carrying the full diagnostic.

## Relationships
- `response-schema-map.ts` — supplies `resolveResponseSchema`, `resolveRequestSchema` and `isResponseSchemaTableLoading`, which this file uses to find the schema for a method and URL.
- `problem.ts` — `syntheticProblem` builds the rejection envelope thrown on a response mismatch.
- `contract-mismatch-text.ts` — `CONTRACT_MISMATCH_TEXT` is embedded in every `[contract]` diagnostic string.
- `types.ts` — `AxiosResponseErrorData` is the type the thrown envelope must satisfy.
- `index.ts` — a graph neighbor of this file. Nothing in the file's content shows how the two interact.
- Outside the neighbor list, it uses the observability store (`captureException`), `logger`, and i18n `translate`. It is called by `orvalMutator`.

## Notes
- The response rejection is deliberately generic (`api-errors.unknown`). The field-level issue list goes only to Faro and the console, because a mismatch is a deployment defect that a visitor cannot act on.
- The request side throws a plain `Error` with the full diagnostic, not the generic envelope.
- The `MODE !== 'test'` default exists because Vitest also sets `DEV: true`, and many unit tests use deliberately partial fixtures.
- Production is report-only by default so that an additive backend field does not cause an outage. Only `build:e2e` sets `VITE_CONTRACT_THROW=true`, so the e2e bundle throws like dev.
- `.strip()` is applied only when `mappedSchema.type === 'object'`, and a `oneOf` schema such as login is never stripped. It checks `type` rather than using an `instanceof` check on zod, so zod is imported only as a type and stays out of the entry chunk.
- The error-level `logger.error` line exists because Faro is a no-op in e2e. The Cypress `[contract]` hook fails the running test on that line.
- Request validation only validates. It never rewrites a body, and converting `''` to `null` is `toRequestBody`'s job.
