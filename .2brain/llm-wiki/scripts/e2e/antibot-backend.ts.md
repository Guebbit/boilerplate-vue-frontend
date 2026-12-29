---
source: scripts/e2e/antibot-backend.ts
source_sha256: ce357ed2e76150d5e2e141beb0d7b1332ed77fa68476d7a9c593e18128a27797
context_sha256: 3bb7526cd2ae2b2f250c0fa1df3514ff39636bac141d36215a9ab90bfc12c5cb
generated_at: 2026-12-29T05:47:32.672818+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/antibot-backend.ts

## Purpose
Defines the environment and CLI flag for booting the demo backend with its human-challenge (antibot) provider switched on. It uses `altcha`, a self-hosted proof-of-work provider that needs no vendor or network. It exists so the demo shard, the single-process `backend:demo --antibot`, and the live workflow's antibot matrix entry all boot the same backend.

## Key elements
- `ANTIBOT_BACKEND_ENV`: a read-only record of environment variables for the antibot backend.
  - `NODE_ANTIBOT_PROVIDER=altcha` turns the provider on.
  - `NODE_ANTIBOT_ALTCHA_SECRET` is a fixed 32-byte secret. The backend's boot requires at least that length when `altcha` is selected. It guards nothing, since the backend is a throwaway demo on loopback.
  - `NODE_ANTIBOT_ALTCHA_COST=1000` is the PBKDF2 iteration count, far below the 100000 default, so a solve takes milliseconds.
  - `NODE_AUTH_RATE_LIMIT_MAX=6` is the failed logins one account may spend per window. It is not a provider setting.
- `ANTIBOT_FLAG`: the string `--antibot`, the argument `run-backend.ts` takes to boot with the env above.
- `wantsAntibotBackend(argv)`: returns true if the argv array (the arguments after the script name) includes `ANTIBOT_FLAG`.

## Relationships
- `scripts/demo/run-backend.ts` is the single-process `backend:demo --antibot` entry. The file's comments name it as a consumer of the flag and env.
- `scripts/e2e/run-shards.ts` is the demo shard runner. The file's comments name it as a consumer.
- `tests/unit/scripts/e2e/antibot-backend.spec.ts` is the unit spec for this module.
- The live workflow's antibot matrix entry also uses it, per the header comment.
- The `NODE_ANTIBOT_*` variables come from the backend's set, documented in `.env-example` under "Anti-automation — rung 4".

## Notes
- The login check engages once half of `NODE_AUTH_RATE_LIMIT_MAX` is spent. With a limit of 6, that means three failures, so the fourth try carries the check. A journey can reach it in a few wrong passwords, and `AC18` leaves the account at that point.
- The run's other backends raise the rate limit far past reach, so the live workflow falls back to its own value for them.
