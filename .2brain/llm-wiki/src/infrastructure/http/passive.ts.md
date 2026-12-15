---
source: src/infrastructure/http/passive.ts
source_sha256: 3e1888099269b98171d6174311d91c150216f5ecb020836c7bdcae2504f2e37f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:57:53.068966+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/passive.ts

## Purpose
Provides the per-call axios config that marks a request as passive, meaning the app made it on its own and the person did not. The server counts every other request as activity for the staff idle clock. Background reads such as token refresh, abilities re-read and notifications sync must therefore carry this header. Otherwise an unattended staff tab would never idle out.

## Key elements
- `SESSION_PASSIVE_HEADER` — constant for the header name, `'Session-Passive'`. The paired backend's session guard reads it (`src/app/guards/authentications.ts` in that backend).
- `asPassive(options?)` — takes optional `AxiosRequestConfig` overrides. It returns a shallow copy that adds `Session-Passive: 'true'` to `headers`, keeping any headers already set.

## Relationships
No graph neighbors. The module has no imports except the `AxiosRequestConfig` type from `axios`.

## Notes
- Headers are merged with an object spread. An `AxiosHeaders` instance is therefore flattened to its own enumerable entries. The inline eslint-disable on `no-misused-spread` says `orvalMutator` merges headers the same way.
- Passing no options is fine. The result then contains only the passive header.
- The header's value is always the string `'true'`.
