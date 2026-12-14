---
source: scripts/pairing/spec-identity.ts
generated_at: 2026-12-14T07:58:52.024917+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/spec-identity.ts

## Purpose
Implements the cross-repo contract check. A fixed set of files exists identically in both this (frontend) repo and the paired backend, and codegen on both sides reads the specs among them. A one-line edit in one checkout would silently fork what both sides believe they share, and neither CI would notice. This file holds the list of shared files and the logic to compare them against a sibling checkout. The backend carries the same list and comparison. The exception is `fingerprint`, which this repo needs because it can pair with either backend (chosen via `.env`'s `BACKEND_PATH`), and the two backends do not serialise YAML identically.

## Key elements
- `RepoRole` (`'backend' | 'frontend'`): which side a checkout is.
- `SharedFile`: one shared file with a `backend` path and a `frontend` path, since the two repos do not always spell a file the same way.
- `THIS_REPO`: set to `'frontend'`. This is the one value that differs from the backend's copy.
- `siblingRole(role)`: returns the opposite role.
- `SHARED_FILES`: the list of files that must match. It currently covers:
  - `openapi.yaml`
  - the async contract: the backend's `asyncapi.public.yaml` (the shared subset of its `asyncapi.yaml`) is paired with this repo's `asyncapi.yaml`
  - the authorization keys YAML
  - the frontend-links YAML
  - the cookies YAML
  - three webhook-sink TLS PEM files: CA, cert and key
- `SpecComparisonStatus`: `'match' | 'drift' | 'missing-here' | 'missing-there'`.
- `SpecComparison`: the per-file result. It holds `file`, `siblingFile`, optional `ours` and `theirs` fingerprints, and `status`.
- `hashFile(filePath)`: sha256 hex digest of the raw bytes.
- `fingerprint(filePath)`: for `.yaml` and `.yml`, parses the file, normalises it, and hashes the JSON of the result. Every other file type is hashed as raw bytes via `hashFile`.
- `compareSharedFiles(siblingRoot, here = process.cwd(), role = THIS_REPO)`: compares every entry in `SHARED_FILES` and returns a `SpecComparison[]`.
- `sharedFileProblems(comparisons)`: filters out `match` results, leaving what is worth printing.
- A non-exported `describe` helper names a pair as one path, or `a ↔ b` when the paths differ. The file continues past this point with a message-rendering function, whose body is not shown here.

## Relationships
- `scripts/pairing/check-spec-identity.ts` is the neighbor that consumes this module. It is presumably the entry point that runs the comparison and reports problems, but its contents are not shown here.
- `tests/unit/scripts/pairing/spec-identity.spec.ts` is the unit test for this module.

## Notes
- Every entry in `SHARED_FILES` is produced in the backend and copied here. The copy here is an output. Editing it by hand is the failure the check exists to catch, because the next regeneration reverts the edit. `sync:frontend` applies the backend's version.
- Membership rule: include a file only if a fork would cause a silent bug. These are deliberately excluded:
  - files that are identical by convention only, such as favicons, `.prettierrc`, `.husky/*` and the shared scripts
  - anything this repo can regenerate from a file already in the list
- When editing the list, keep it matching the Node backend's list. The two drifting apart is the failure this file exists to prevent.
- YAML normalisation:
  - Map keys are sorted, so key order is ignored.
  - List order is preserved, because order is meaningful in places such as `security`, `enum` and `parameters`.
  - Trailing newlines on strings are stripped, so a block scalar's chomping style does not matter. Trailing spaces are still significant.
  - This mirrors the backend's `SharedContract::normalise()`.
- `compareSharedFiles` never throws on missing files. If the sibling checkout is in the wrong place, every entry comes back `missing-there`. If one file was deleted, only that entry does.
- If a file is missing on both sides, the result is `missing-here`, because this repo's copy is checked first.
- See `docs/reference/contracts.md#keeping-the-pair-in-step` for the wider process.
