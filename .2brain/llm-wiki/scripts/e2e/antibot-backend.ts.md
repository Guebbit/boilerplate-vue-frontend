---
source: scripts/e2e/antibot-backend.ts
source_sha256: 99246f86ea2b9812338edb2c31b2ea5ee45f98e92f378b7870a3bb7631e09aa2
context_sha256: 3bb7526cd2ae2b2f250c0fa1df3514ff39636bac141d36215a9ab90bfc12c5cb
generated_at: 2026-12-14T09:34:11.497656+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/antibot-backend.ts

## Purpose
Defines the environment and CLI flag for booting the demo backend with its human-challenge (antibot) provider switched on. It uses the self-hosted `altcha` proof-of-work provider, so no vendor or network is needed. It exists so the demo shard, the single-process demo backend, and the live workflow's antibot matrix entry all boot the same configuration.

## Key elements
- `ANTIBOT_BACKEND_ENV` — read-only record of environment variables that enable the provider:
  - `NODE_ANTIBOT_PROVIDER: 'altcha'`
  - `NODE_ANTIBOT_ALTCHA_SECRET` — a fixed secret. `altcha` requires one, and this one guards nothing (throwaway loopback backend).
  - `NODE_ANTIBOT_ALTCHA_COST: '1000'` — PBKDF2 iterations, far below the 100000 default, so a solve takes milliseconds.
  - `NODE_AUTH_RATE_LIMIT_MAX: '6'` — not a provider setting. It is the per-account failed-login budget per window. The login check engages once half is spent (the fourth try after three failures), which lets a journey reach it in a few wrong passwords. The comment names `AC18` as leaving the account at that point.
- `ANTIBOT_FLAG` — the string `'--antibot'`, the argument `run-backend.ts` accepts to boot with the env above.
- `wantsAntibotBackend(argv)` — returns whether `argv` (arguments after the script name) includes `ANTIBOT_FLAG`.

## Relationships
- `scripts/demo/run-backend.ts` — per the header comment, the single-process `backend:demo --antibot` entry point; `ANTIBOT_FLAG` is the argument it takes.
- `scripts/e2e/run-shards.ts` — the demo shard named in the header as a consumer of this configuration.
- `tests/unit/scripts/e2e/antibot-backend.spec.ts` — the unit spec for this module.
- The live workflow's antibot matrix entry also uses it, according to the header comment.

## Notes
- The other e2e runs raise `NODE_AUTH_RATE_LIMIT_MAX` far past reach, so the live workflow falls back to its own value for them. The value `6` applies only to antibot runs.
- The `NODE_ANTIBOT_*` variables are documented in `.env-example` under "Anti-automation — rung 4".
