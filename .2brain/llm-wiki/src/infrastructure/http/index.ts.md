---
source: src/infrastructure/http/index.ts
source_sha256: 186f3c2b895b7f1d207557650b3003efd781ad85d9fe7d2e646d969b30397204
context_sha256: 7e0af15a748fd38ddef8acf8c6f8db04244b7dbf8fbf200fb0352b5b07744acd
generated_at: 2026-12-14T09:57:15.486478+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/index.ts

## Purpose
The public surface of the HTTP tier. It exports `orvalMutator`, the single function that every orval-generated API client call goes through (`orval.config.ts` points all generated clients at it). Having one entry point means there is one place where responses are unwrapped and one place where request behaviour is configured.

## Key elements
- **`orvalMutator<T>(config, options?)`** is the exported custom orval mutator and the only function allowed to call the shared axios instance directly.
  - It merges `options` (per-call axios config such as `onUploadProgress` or `signal`) with `config` from codegen. `config` wins on conflict.
  - `headers` are merged one level deeper, so caller headers survive on body-carrying requests, where generated code always sets `Content-Type`. This includes the multipart boundary.
  - If `shouldValidateRequests()` is true, it runs `validateRequestAgainstContract` inside a promise, so a dev-mode throw reaches `.catch`. It then sends the request.
- **`send<T>(request)`** (internal) calls `instance.request<T>` and returns `response.data`.
  - It returns `undefined` for a 204. It also returns `undefined` for an empty-string body on a JSON read (`responseType` defaulting to `'json'`). The generated `zod.void()` schema would reject `''`.
  - Text and blob downloads are exempt from the empty-string rule, since they may legitimately be empty.
  - If `shouldValidateResponses()` is true, it calls `validateResponseAgainstContract(request, response.data)` before returning.

## Relationships
- **`src/infrastructure/http/client.ts`** and **`src/infrastructure/http/validate.ts`** are the file's graph neighbors in the HTTP tier. `client.ts` provides the shared axios `instance` that `send` calls. `validate.ts` provides the `shouldValidate*` flags and the request and response contract validators.
- **Account module specs** under `src/modules/account/tests/` (the `auth-*` specs, the `profile*` specs, `sessions.spec.ts`, `oauth-links-store.spec.ts` and `password-breach-hint.spec.ts`) are listed as graph neighbors of this file, so they exercise API calls that go through this mutator. The file itself shows no direct interaction with them.

## Notes
- This file deliberately registers **no interceptors**. They read the session store, which reads the generated client, which imports this file, so registering them here would create an import cycle. The file's comments say they are registered elsewhere, at the composition root.
- Other http-tier members are imported from their own leaf files rather than re-exported here.
- The `undefined as T` cast is only sound for operations whose contract declares no body.
- An `eslint-disable` for `no-misused-spread` is in place on the header spread. The comment says this is intentional and matches axios's documented merge behaviour.
