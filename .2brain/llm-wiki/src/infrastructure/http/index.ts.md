---
source: src/infrastructure/http/index.ts
source_sha256: 186f3c2b895b7f1d207557650b3003efd781ad85d9fe7d2e646d969b30397204
context_sha256: eac6de74e3aa3b51a58228c1625ee51ba8cbcd7ac5be50391b0a6589cd2c2409
generated_at: 2026-12-29T05:51:29.788971+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/index.ts

## Purpose
The public surface of the HTTP tier. It exports `orvalMutator`, the single function that every orval-generated API client call goes through (`orval.config.ts` points each generated client at it). Centralizing here means there is one place that unwraps responses and one place where request behavior is configured.

## Key elements
- **`orvalMutator<T>(config, options?)`** is the only export. It is the only function allowed to call the shared axios instance directly.
  - It merges `options` (per-call axios overrides such as `onUploadProgress` or `signal`) with `config` (from codegen). On conflict, `config` wins.
  - `headers` are merged one level deeper, so caller headers survive. Generated calls with a body set `Content-Type`, and a top-level merge would drop the caller's headers there, including the multipart boundary.
  - If request validation is enabled, it runs `validateRequestAgainstContract` inside a promise, so a dev-mode throw reaches `.catch`. Then it sends the request.
- **`send<T>(request)`** is internal. It calls `instance.request<T>` and returns `response.data`.
  - It returns `undefined` for a 204. It does the same for an empty-string body on a JSON read (`responseType` defaults to `'json'`), because the generated `zod.void()` schema rejects `''`.
  - Otherwise, if response validation is enabled, it runs `validateResponseAgainstContract` on the data before returning it.

## Relationships
- **`./client.ts`** provides the shared axios `instance` used by `send`.
- **`./validate.ts`** provides the `shouldValidateRequests` and `shouldValidateResponses` toggles and the contract validators for requests and responses.
- **`src/modules/account/tests/*.spec.ts`** (auth login/MFA/restore/session/signup, OAuth links, password breach hint, profile, avatar, consent, stale record, sessions, signup anti-bot) are listed as graph neighbors. They exercise API calls that go through this mutator.
- **`install.ts` and `src/main.ts`** are named in the file's docs but are not in the neighbor list. `install.ts` registers the interceptors, and `main.ts` calls it.

## Notes
- This file deliberately registers no interceptors. They read the session store, which reads the generated client, which imports this file, so registering them here would create an import cycle. They are wired at the composition root instead.
- Everything else in the http tier is imported from its own leaf file, not re-exported here.
- A `''` body is treated as "no body" only for JSON reads. Text or blob downloads may legitimately be empty and are returned as-is.
- The `undefined as T` cast is sound only for operations that the contract declares as bodiless.
- The spread of `options?.headers` carries an eslint-disable for `no-misused-spread`, which the file justifies by saying axios documents this merge.
