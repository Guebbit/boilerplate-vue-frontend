---
source: scripts/pairing/check-spec-identity.ts
source_sha256: 40d629feb2588125c3727886c729247f9e1688e7560a3dbab0a089b09a7bf40e
context_sha256: de7e834f3c9f689051d070e4234bced31c94ddf37647729b13b31ec3b8746505
generated_at: 2026-12-19T04:28:43.787899+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/check-spec-identity.ts

## Purpose
CLI entry point for the cross-repo contract check (`npm run check:pairing`). It compares the files this repo shares with its paired backend checkout, plus the "audit twin" files, and exits with a code that tells the caller what happened. It is wired into `ci.yml` (which checks out the sibling and passes `BACKEND_PATH`) and into `npm run complete`, and it can also run on its own.

## Key elements
- `siblingRoot`: the backend checkout path, from `resolveBackendPath()`. The order is the shell's `BACKEND_PATH`, then `.env`'s, then the default sibling-directory convention.
- Missing-sibling branch: if `siblingRoot` doesn't exist, it prints guidance that includes `DEFAULT_BACKEND_PATH` and the number of `SHARED_FILES`. With `CI` set it exits 2. Otherwise it warns that the check was skipped and exits 0.
- `comparisons` and `problems`: `compareSharedFiles(siblingRoot)` is formatted by `formatSharedFileProblems`. Any problem is printed to stderr and the script exits 1.
- `twinProblems`: `compareAuditTwin` and `formatAuditTwinProblems` check `RULES.md` and `check-clean.ts`. Any problem exits 1.
- Success: logs how many shared files, plus the audit twin files, are identical to the sibling, along with `THIS_REPO`.

## Relationships
- `paired-backend-path.ts`: supplies `resolveBackendPath` and `DEFAULT_BACKEND_PATH`.
- `spec-identity.ts`: supplies `compareSharedFiles`, `formatSharedFileProblems`, `SHARED_FILES` and `THIS_REPO`.
- `audit-twin.ts`: supplies `compareAuditTwin` and `formatAuditTwinProblems` for the second comparison pass.

## Notes
- Exit codes are the interface:
  - `0`: contracts are identical, or the sibling is absent on a developer machine.
  - `1`: the contracts have forked, or a shared file is missing on one side.
  - `2`: the sibling is missing in a `CI` environment. This is an environment problem, not a contract problem.
- A missing sibling is non-fatal locally so the pre-commit gate (`npm run complete`) still works for someone who cloned only one repo. It is fatal in CI so the check can't silently stop running.
- Checks run in order, and the script exits at the first failing stage. If the shared files mismatch, the audit twin comparison never runs.
- The script resolves `.env` itself because `npm run` does not load it.
- It runs at module top level, so importing it executes the check and may call `process.exit`.
