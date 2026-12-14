---
source: tests/unit/infrastructure/http/orval-mutator.spec.ts
generated_at: 2026-12-14T09:05:15.463823+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/orval-mutator.spec.ts

## Purpose
Unit tests for the header and option merge inside `orvalMutator` (`src/infrastructure/http/index.ts`), which merges `{ ...options?.headers, ...config.headers }`. No other spec exercises this directly: they either mock `orvalMutator` or drive it through MSW without supplying overlapping header keys from both a generated `config` and a caller `options`. The tests pin down that `config` takes precedence over `options`, which the antibot token and the upload progress path depend on.

## Key elements
- `okResponse(data)`: builds a minimal `AxiosResponse` (status 200, empty headers, stubbed config). `orvalMutator` reads only `.data`.
- Test: keeps the caller option headers alongside the generated config headers (`X-Generated` plus `X-Caller-Option` both present).
- Test: on the same key (`Content-Type`), the generated config header (`application/json`) wins over the caller option header (`multipart/form-data`).
- Test: non-header options and config are merged. `url` comes from config and `timeout` from options, with config winning on conflict.
- Test: `orvalMutator` resolves with the unwrapped response body (`{ id: 'p1' }`), not the full axios response.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which is used to build the stub `InternalAxiosRequestConfig` inside `okResponse`.

## Notes
- The tests spy on the axios `instance.request` (imported from `@/infrastructure/http/client.ts`) rather than using MSW. They assert on the config object `orvalMutator` builds before axios sends it, not on the network call.
- Each test reads the sent config from `request.mock.calls[0]?.[0]`.
- The spies are created in each test with no `restoreAllMocks` visible in this file, so any cleanup depends on external Vitest config.
