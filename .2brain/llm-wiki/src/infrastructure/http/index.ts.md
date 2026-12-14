---
source: src/infrastructure/http/index.ts
source_sha256: 186f3c2b895b7f1d207557650b3003efd781ad85d9fe7d2e646d969b30397204
context_sha256: 1815903660e30cef260325b1d98029c095fa16e6be4af8f815645da85a6ae119
generated_at: 2026-12-14T08:09:17.460011+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/index.ts

## Purpose
The public surface of the HTTP tier. It exports `orvalMutator`, the single function through which every orval-generated API client call passes (`orval.config.ts` points every generated client at it). It centralises request merging, optional contract validation and response unwrapping.

## Key elements
- **`orvalMutator<T>(config, options?)`**: the exported custom orval mutator, and the only function allowed to call the shared axios instance directly.
  - Merges `options` (per-call axios config such as `onUploadProgress` or `signal`) with `config` from codegen. `config` wins on conflict.
  - Merges `headers` one level deeper than the rest of the config, so the caller's headers survive alongside the `Content-Type` that generated calls with a body set (including the multipart boundary).
  - If `shouldValidateRequests()` is true, validates the request with `validateRequestAgainstContract` inside a promise, so a dev-mode throw reaches `.catch`. Then it sends the request.
  - Returns a promise of `response.data`.
- **`send<T>(request)`** (internal): calls `instance.request<T>`, unwraps the response and validates it when `shouldValidateResponses()` is true.
  - Returns `undefined as T` for a 204. It does the same for an empty-string body on a JSON read (`responseType` defaults to `'json'`), because the generated `zod.void()` schema rejects `''`.
  - Text and blob downloads that are legitimately empty are not converted.

## Relationships
- **`src/infrastructure/http/client.ts`**: supplies the shared axios `instance` that `send` calls.
- **`src/infrastructure/http/validate.ts`**: supplies `shouldValidateRequests`, `shouldValidateResponses`, `validateRequestAgainstContract` and `validateResponseAgainstContract`.
- **`src/ui/composables/use-axios-upload-progress.ts`**: the file's own docs name upload progress as a per-call option (`onUploadProgress`) passed through the mutator's `options` argument.
- **`src/modules/notes/tests/store.spec.ts`, `tests/support/unit/keyed-write-cases.ts`, `tests/unit/app/forget-viewer-queries.spec.ts`**: test files in the dependency graph. Their specific interactions are not visible in this file.

## Notes
- This file deliberately registers **no interceptors**. They read the session store, which reads the generated client, which imports this file, so registering them here would create an import cycle. `install.ts` registers them and `src/main.ts` calls it, which puts the wiring at the composition root.
- Everything else in the tier is imported from its own leaf file. This file re-exports nothing besides `orvalMutator`.
- The `''` and 204 handling is a cast: it is only sound for operations whose contract declares no body.
