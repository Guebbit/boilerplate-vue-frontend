---
source: tests/unit/infrastructure/http/orval-mutator.spec.ts
generated_at: 2026-12-15T05:33:11.263361+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/orval-mutator.spec.ts

## Purpose
Unit spec for the header and option merge inside `orvalMutator` (`src/infrastructure/http/index.ts`), which does `{ ...options?.headers, ...config.headers }`. No other spec calls `orvalMutator` with both a generated `config` and a caller `options` that have overlapping headers. Without this spec, nothing proves that `config` wins over `options`. The antibot token and the upload progress path depend on that precedence, including the multipart boundary. The spec spies on `instance.request` instead of using MSW. It checks the request object `orvalMutator` builds, not the network call.

## Key elements
- `okResponse(data)`: helper that builds a minimal `AxiosResponse` (status 200, empty headers, stubbed `config`). `orvalMutator` reads only `.data`.
- `describe('orvalMutator')` has four tests. Each one spies `instance.request` with `vi.spyOn(...).mockResolvedValue(...)` and inspects `request.mock.calls[0][0]`:
  - **Header union**: a generated header (`X-Generated`) and a caller option header (`X-Caller-Option`) both reach the sent config.
  - **Header precedence**: when both set `Content-Type`, the generated config's `application/json` beats the option's `multipart/form-data`.
  - **Non-header merge**: `url` from config and `timeout` from options both appear on the sent config. The test title also says config wins on conflict, but the assertions only check these two values.
  - **Unwrapping**: the promise resolves with the response body (`{ id: 'p1' }`), not the whole axios response.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which the file uses to build the empty `InternalAxiosRequestConfig` in `okResponse`.

## Notes
- The file also imports `instance` (the spied axios instance) from `@/infrastructure/http/client.ts` and `orvalMutator` (the function under test) from `@/infrastructure/http/index.ts`.
- The tests return promises (`.then`) instead of using `async/await`.
- The spec never calls `mockRestore` or `vi.restoreAllMocks`. Spy cleanup, if any, depends on the Vitest config.
- Header checks use `toMatchObject`, so extra headers on the sent config would not fail them.
