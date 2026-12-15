---
source: tests/unit/infrastructure/http/orval-mutator.spec.ts
generated_at: 2026-12-14T12:20:26.277244+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/orval-mutator.spec.ts

## Purpose
Unit spec that directly tests `orvalMutator`'s own request-building logic in `src/infrastructure/http/index.ts`, specifically the `{ ...options?.headers, ...config.headers }` header merge. Other specs either mock `orvalMutator` or drive it through MSW without passing both a generated `config` and a caller `options` with overlapping headers. This file is therefore the only one that proves `config` wins over `options`. That precedence matters for antibot's token and for the upload progress path, where a top-level merge would drop the caller's headers, including the multipart boundary.

## Key elements
- `okResponse(data)`: helper that builds a minimal `AxiosResponse`, with `config` created via `asStub<InternalAxiosRequestConfig>({})`. `orvalMutator` reads only `.data`.
- `describe('orvalMutator')` with four tests:
  - **Header union:** headers from the generated config (`X-Generated`) and from the caller options (`X-Caller-Option`) are both present in the request sent.
  - **Header precedence:** for the same key (`Content-Type`), the config value (`application/json`) beats the option value (`multipart/form-data`).
  - **Non-header merge:** `url` and `timeout` from options and config end up on the sent request, with config winning on conflict. The test checks `url` and `timeout`.
  - **Unwrapping:** the mutator resolves with the response body (`{ id: 'p1' }`), not the whole axios response.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, used to build the stub `InternalAxiosRequestConfig` inside `okResponse`.

## Notes
- `instance.request` (from `@/infrastructure/http/client.ts`) is spied rather than driven through MSW. The tests check the object `orvalMutator` builds before axios sends it, not the network call.
- Each test inspects `request.mock.calls[0]?.[0]`. The spies are created per test and not restored in this file, so any mock reset or restore depends on the Vitest config.
- Tests return promises (`.then(...)` or `expect(...).resolves`) rather than using `async`/`await`.
