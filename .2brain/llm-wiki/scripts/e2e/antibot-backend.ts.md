---
source: scripts/e2e/antibot-backend.ts
source_sha256: ce357ed2e76150d5e2e141beb0d7b1332ed77fa68476d7a9c593e18128a27797
context_sha256: 3bb7526cd2ae2b2f250c0fa1df3514ff39636bac141d36215a9ab90bfc12c5cb
generated_at: 2026-12-29T05:03:17.841437+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/antibot-backend.ts

## Purpose
Defines the environment and CLI flag that make the demo backend boot with its human-challenge (antibot) provider enabled. It keeps one definition of the "antibot backend" so every place that boots it gets the same configuration. The provider is `altcha`, a self-hosted proof-of-work check that needs no vendor or network access.

## Key elements
- `ANTIBOT_BACKEND_ENV`: a read-only record of environment variables for the backend.
  - `NODE_ANTIBOT_PROVIDER: 'altcha'` selects the provider.
  - `NODE_ANTIBOT_ALTCHA_SECRET` is a fixed 32-byte secret. The backend refuses to boot with `altcha` and a shorter one. It guards nothing, because the backend is a throwaway demo on loopback.
  - `NODE_ANTIBOT_ALTCHA_COST: '1000'` sets the PBKDF2 iteration count, far below the 100000 default, so a solve takes milliseconds.
  - `NODE_AUTH_RATE_LIMIT_MAX: '6'` is the per-account failed-login budget per window. It is not a provider setting.
- `ANTIBOT_FLAG` (`'--antibot'`): the argument `run-backend.ts` accepts to boot with `ANTIBOT_BACKEND_ENV`.
- `wantsAntibotBackend(argv)`: returns whether `argv` (the arguments after the script name) includes `ANTIBOT_FLAG`.

## Relationships
- `scripts/demo/run-backend.ts`: the single-process `backend:demo --antibot` entry point. It uses the flag and env from this file.
- `scripts/e2e/run-shards.ts`: the demo shard boots its backend with this configuration.
- The live workflow's antibot matrix entry also uses this file, according to the header comment.
- `tests/unit/scripts/e2e/antibot-backend.spec.ts`: the unit spec for this module.

## Notes
- The login check engages once half of `NODE_AUTH_RATE_LIMIT_MAX` is spent. With a limit of 6, the fourth attempt carries the check after three failures, and the `AC18` journey leaves the account in that state.
- The run's other backends raise the rate limit far past reach, so the live workflow falls back to its own value for non-antibot runs.
- The `NODE_ANTIBOT_*` variables are documented in `.env-example` under "Anti-automation — rung 4".
