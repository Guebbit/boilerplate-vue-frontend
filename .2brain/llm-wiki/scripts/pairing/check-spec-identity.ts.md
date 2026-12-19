---
source: scripts/pairing/check-spec-identity.ts
source_sha256: 40d629feb2588125c3727886c729247f9e1688e7560a3dbab0a089b09a7bf40e
context_sha256: de7e834f3c9f689051d070e4234bced31c94ddf37647729b13b31ec3b8746505
generated_at: 2026-12-19T06:06:17.447367+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/check-spec-identity.ts

## Purpose
CLI entry point for the cross-repo contract check (`npm run check:pairing`). It confirms that a set of shared files in this repo is identical to the copies in the paired sibling backend repo, and it fails if they have drifted. It runs in `ci.yml` (which checks out the sibling and passes `BACKEND_PATH`) and in `npm run complete`, and it can also be run alone.

## Key elements
- **`siblingRoot`**: the backend checkout path from `resolveBackendPath()`. It uses the shell's `BACKEND_PATH` first, then `.env`'s, then the default sibling-directory convention. The script reads `.env` itself because `npm run` does not.
- **Missing-sibling guard**: if `siblingRoot` does not exist, it prints instructions to clone the sibling as `DEFAULT_BACKEND_PATH` or set `BACKEND_PATH`.
  - With `CI` set, it exits `2`.
  - Otherwise it prints a "SKIPPED" warning and exits `0`.
- **Shared-file comparison**: `compareSharedFiles(siblingRoot)` feeds `formatSharedFileProblems`. Any reported problem prints to stderr and exits `1`.
- **Audit twin comparison**: `compareAuditTwin` and `formatAuditTwinProblems` check the audit twin files (`RULES.md`, `check-clean.ts`) in the same run. Any problem exits `1`.
- **Success output**: logs how many shared files (`SHARED_FILES.length`) and the audit twin files match, labelled with `THIS_REPO`.

## Relationships
- `./spec-identity`: supplies `compareSharedFiles`, `formatSharedFileProblems`, `SHARED_FILES` and `THIS_REPO`.
- `./paired-backend-path`: supplies `resolveBackendPath` and `DEFAULT_BACKEND_PATH`.
- `./audit-twin`: supplies `compareAuditTwin` and `formatAuditTwinProblems`.

## Notes
- **Exit codes are the interface:**
  - `0`: identical, or sibling absent on a developer machine.
  - `1`: contracts forked, or a shared file is missing on one side.
  - `2`: sibling checkout not found while `CI` is set.
- Code `2` is separate from `1` because it signals an environment problem, not contract drift.
- A missing sibling is non-fatal locally so the pre-commit gate (`npm run complete`) stays usable for anyone who cloned only one half of the pair. Under CI it is fatal, so a misconfigured workflow cannot hide a real fork.
- The checks run in order, and shared-file mismatches exit before the audit twin comparison runs.
- The script runs at import time and has no exports.
