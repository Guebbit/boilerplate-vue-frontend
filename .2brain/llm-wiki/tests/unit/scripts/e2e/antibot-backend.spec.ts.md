---
source: tests/unit/scripts/e2e/antibot-backend.spec.ts
source_sha256: d431b25450f9cdafd245ffb75dcb96b39d89ad6b95d448a146f56ce323cec722
context_sha256: 1d607bb184f65fdc09fbfbfd3c7dea4dae1beb55d7d964755979cfe3991f17e3
generated_at: 2026-12-14T09:16:44.884155+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/antibot-backend.spec.ts

## Purpose
Vitest unit spec for `scripts/e2e/antibot-backend.ts`, which defines the single backend configuration an antibot e2e run boots. That configuration is used in three places: the demo shard, `backend:demo --antibot`, and the live workflow's matrix entry. The live workflow is YAML and cannot import the constant, so this spec reads the workflow file as text and checks it matches the constant.

## Key elements
- **`REPO_ROOT`**: the repo root, resolved four directory levels above the spec file. It is used to locate the live workflow YAML file (`e2e-live.yml` under the workflows directory).
- **`describe('ANTIBOT_BACKEND_ENV')`**: three tests.
  - Altcha settings: `NODE_ANTIBOT_PROVIDER` is `'altcha'`, `NODE_ANTIBOT_ALTCHA_SECRET` is non-empty, and `NODE_ANTIBOT_ALTCHA_COST` is below the default of 100000, so a spec can solve the challenge.
  - Login budget: `NODE_AUTH_RATE_LIMIT_MAX` is at most 10, so the per-account login check, which engages at half the budget, is reachable with a handful of wrong passwords.
  - Workflow sync: every `NAME: ${{ matrix.shard == 'antibot' && 'value' || ` fragment built from the constant must appear in the live workflow YAML. The test asserts that the list of missing fragments is empty.
- **`describe('wantsAntibotBackend')`**: checks that `ANTIBOT_FLAG` is detected alone or among other arguments, and that empty or unrelated argument lists return `false`.

## Relationships
- Imports `ANTIBOT_BACKEND_ENV`, `ANTIBOT_FLAG`, and `wantsAntibotBackend` from `scripts/e2e/antibot-backend.ts`, the only module under test.

## Notes
- The workflow check matches literal text, so it depends on the exact expression format `matrix.shard == 'antibot' && '<value>' || `. Reformatting the YAML, or a value that needs different quoting, will fail the test even if the behavior is unchanged.
- Only the left side of the `||` is compared. The right side is what all other matrix entries boot with, and it is not checked.
- The workflow file is read directly from disk and is not imported, so it is not part of the module graph.
