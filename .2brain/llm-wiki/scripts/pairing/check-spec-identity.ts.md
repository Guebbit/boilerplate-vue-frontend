---
source: scripts/pairing/check-spec-identity.ts
source_sha256: 8e0def8448603f28c9b62144bc2140948ae14498c36f8c24da43349574a5b330
context_sha256: de7e834f3c9f689051d070e4234bced31c94ddf37647729b13b31ec3b8746505
generated_at: 2026-12-14T07:58:18.910499+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/check-spec-identity.ts

## Purpose
CLI entry point for the cross-repo contract check (`npm run check`). It verifies that a set of shared files in this repo are identical to those in the paired sibling backend repo, and that the "audit twin" files (`RULES.md`, `check-clean.ts`) match as well. It is wired into `ci.yml`, into `npm run complete` (the pre-commit gate), and can be run standalone.

## Key elements
- **`siblingRoot`**: the backend checkout path, from `resolveBackendPath()` (shell `BACKEND_PATH`, then `.env`, then the default sibling-directory convention). The script reads `.env` itself because `npm run` does not.
- **Missing-sibling branch**: if `siblingRoot` does not exist, it prints guidance. Under `CI` it exits 2; otherwise it warns "SKIPPED" and exits 0.
- **`comparisons` / `problems`**: `compareSharedFiles(siblingRoot)` results, formatted by `formatSharedFileProblems`. Any problem prints to stderr and exits 1.
- **`twinProblems`**: `compareAuditTwin` results, formatted by `formatAuditTwinProblems`. Any problem exits 1.
- **Success output**: logs the count of shared files (`SHARED_FILES.length`) and the repo name (`THIS_REPO`).

## Relationships
- `./spec-identity`: supplies `compareSharedFiles`, `formatSharedFileProblems`, `SHARED_FILES` and `THIS_REPO`, which are the main comparison logic and data.
- `./audit-twin`: supplies `compareAuditTwin` and `formatAuditTwinProblems` for the second comparison pass.
- `./paired-backend-path`: supplies `resolveBackendPath` and `DEFAULT_BACKEND_PATH`, which locate the sibling checkout and are used in the help message.

## Notes
- Exit codes are the interface: `0` means identical, or sibling absent on a dev machine. `1` means the contracts have forked or a shared file is missing on one side. `2` means the sibling checkout was not found under CI.
- Code `2` is distinct from `1` because it is an environment problem, not contract drift.
- Locally, a missing sibling is non-fatal so the pre-commit gate stays usable for people who cloned only one half of the pair. In CI, where `CI` is set, it is fatal so a misconfigured workflow cannot silently skip the check.
- The shared-file check runs first and exits before the audit twin check, so twin problems are only reported once the shared files match.
- The script runs at module top level with no exported API.
