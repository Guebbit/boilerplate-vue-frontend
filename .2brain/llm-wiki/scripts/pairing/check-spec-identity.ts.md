---
source: scripts/pairing/check-spec-identity.ts
source_sha256: 8e0def8448603f28c9b62144bc2140948ae14498c36f8c24da43349574a5b330
context_sha256: de7e834f3c9f689051d070e4234bced31c94ddf37647729b13b31ec3b8746505
generated_at: 2026-12-14T09:46:13.570183+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/check-spec-identity.ts

## Purpose
CLI entry point for the cross-repo contract check (`npm run check`). It compares the shared contract files of this repo against its paired sibling backend checkout and fails if they have drifted. It runs in `ci.yml` (which checks out the sibling and passes `BACKEND_PATH`), in `npm run complete` (the pre-commit gate), and standalone.

## Key elements
This is a top-level script with no exports. It runs in this order:
- **`siblingRoot`**: from `resolveBackendPath()`, which tries the shell's `BACKEND_PATH`, then `.env`'s, then the default sibling-directory convention.
- **Missing-sibling branch**: if `siblingRoot` doesn't exist, it prints guidance (including the number of shared files and `DEFAULT_BACKEND_PATH`). With `CI` set it exits `2`. Otherwise it warns that the check was skipped and exits `0`.
- **Shared-file comparison**: `compareSharedFiles(siblingRoot)` feeds `formatSharedFileProblems`. Any problem is printed and the script exits `1`.
- **Audit-twin comparison**: `compareAuditTwin(siblingRoot)` feeds `formatAuditTwinProblems`. This covers the `RULES.md` and `check-clean.ts` twin files. Any problem exits `1`.
- **Success**: prints a line giving the shared-file count and the sibling path, labelled with `THIS_REPO`.

## Relationships
- `./spec-identity`: supplies `compareSharedFiles`, `formatSharedFileProblems`, `SHARED_FILES` and `THIS_REPO`, which together do the main comparison.
- `./audit-twin`: supplies `compareAuditTwin` and `formatAuditTwinProblems` for the second comparison.
- `./paired-backend-path`: supplies `resolveBackendPath` and `DEFAULT_BACKEND_PATH`, which locate the sibling checkout.

## Notes
- **Exit codes are the interface:**
  - `0`: identical, or the sibling is absent on a developer machine.
  - `1`: the contracts have forked, or a shared file is missing on one side.
  - `2`: the sibling checkout wasn't found when `CI` is set.
- Code `2` is kept separate from `1` because it is an environment problem, not contract drift.
- The leniency is deliberate. A hard failure locally would make the pre-commit gate unusable for anyone who cloned only one half of the pair. A silent skip in CI could hide a real fork, so there a missing sibling is fatal.
- `resolveBackendPath()` reads `.env` itself because `npm run` does not load it.
- Shared files are checked first. Audit-twin files are only compared if the shared files pass, so a shared-file failure exits before the twin check runs.
