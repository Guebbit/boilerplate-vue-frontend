---
source: src/infrastructure/http/index.ts
source_sha256: 186f3c2b895b7f1d207557650b3003efd781ad85d9fe7d2e646d969b30397204
context_sha256: 165c4e276880cb64eeda16c1a6a1cfc30f0e7e7ffaa30c4095c84add0163d8cf
generated_at: 2026-12-29T05:07:03.027304+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/index.ts

## Purpose
This file is the public surface of the HTTP tier. It exports `orvalMutator`, the single function that every orval-generated API client call goes through (`orval.config.ts` points every generated client at it). It registers no interceptors. Interceptors read the session store, which reads the generated client, which imports this file, so registering them here would create a cycle.

## Key elements
- **`orvalMutator<T>(config, options?)`** (exported): the custom orval mutator. It is the only function allowed to call the shared axios instance directly.
  - It merges `options` (per-call axios overrides such as `onUploadProgress` or `signal`) with the generated `config`. `config` wins on conflict.
  - `headers` are merged one level deeper (`{ ...options?.headers, ...config.headers }`). Generated calls with a body always set `Content-Type`, so a top-level merge would drop the caller's headers, including the multipart boundary.
  - If request validation is enabled, it validates the request inside a promise chain, so a dev-mode throw reaches `.catch`. It then calls `send`.
  - It resolves with the unwrapped `response.data`.
- **`send<T>(request)`** (module-private): calls `instance.request<T>`, unwraps the response, and validates it if enabled.
  - It returns `undefined` for a 204. It also returns `undefined` for an empty-string body on a JSON read (`responseType` defaulting to `'json'`). This is because the generated `zod.void()` schema rejects `''`. Text and blob downloads may legitimately be empty, so they are left alone.
  - Otherwise it runs `validateResponseAgainstContract` when `shouldValidateResponses()` is true, and returns `response.data`.

## Relationships
- **`./client.ts`**: supplies the shared axios `instance` that `send` calls.
- **`./validate.ts`**: supplies `shouldValidateRequests`, `shouldValidateResponses`, `validateRequestAgainstContract` and `validateResponseAgainstContract`, which gate and perform contract validation.
- **`install.ts`** (mentioned in the module doc, not in the graph list): registers the interceptors. `src/main.ts` calls it.
- **`src/ui/composables/use-axios-upload-progress.ts`**: its upload progress presumably rides on the per-call `options` argument (`onUploadProgress`) that this mutator supports.
- **Tests** (`store.spec.ts`, `keyed-write-cases.ts`, `forget-viewer-queries.spec.ts`, `password-question.spec.ts`): consumers of this module in the dependency graph. Their specifics aren't visible from this file.

## Notes
- Anything that needs the API, generated or hand-written, should go through `orvalMutator`. Don't call the axios instance directly.
- Per-call axios config (cancellation `signal`, upload progress) should be passed through the generated function's `options?` argument. It exists because the mutator declares a second parameter.
- Everything else in the tier is imported from its own leaf file, not re-exported here.
- The `T` cast on the `undefined` return is sound only for operations whose contract declares no body.
- The `eslint-disable` on the header spread is deliberate. It copies `AxiosHeaders`' own enumerable entries, which axios documents.
