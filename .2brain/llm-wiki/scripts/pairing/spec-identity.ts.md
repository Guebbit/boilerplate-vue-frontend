---
source: scripts/pairing/spec-identity.ts
source_sha256: 26389c2e108400a1085cc7101812e3ea8744c5420dc1344eb0c5a87704160522
context_sha256: f8402e4d01315e7195a084f908c4b329308f0705810655f2af698e5ffdc48b86
generated_at: 2026-12-14T09:46:44.190791+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/spec-identity.ts

## Purpose
Implements the cross-repo contract check. A fixed set of files must be identical in this (frontend) repo and the paired backend, because codegen on both sides reads them. A one-line fork would otherwise go unnoticed, since a forked spec is still valid. This module holds the list of shared files and the logic to compare them against a sibling checkout. The backend keeps the same list and comparison. The one part it doesn't need is `fingerprint`, because this repo can pair with either backend (Node or PHP), and those serialise YAML differently.

## Key elements
- `RepoRole` (`'backend' | 'frontend'`), `THIS_REPO` (`'frontend'`, the one value that differs from the backend's copy) and `siblingRole(role)` for the opposite side.
- `SharedFile`: `{ backend, frontend }` paths, kept separate because a shared file may be named differently on each side.
- `SHARED_FILES`: the list of files that must match.
  - `openapi.yaml`
  - the async contract, which the backend keeps as its public subset and this repo keeps as `asyncapi.yaml`
  - authorization keys
  - frontend links
  - cookies
  - three webhook-sink TLS `.pem` files (CA, cert, key)
- `SpecComparisonStatus` (`'match' | 'drift' | 'missing-here' | 'missing-there'`) and `SpecComparison`, which holds `file`, `siblingFile`, `ours`, `theirs` and `status`.
- `hashFile(path)`: sha256 of the raw bytes.
- `fingerprint(path)`: for `.yaml`/`.yml`, parses the file, normalises it and hashes the JSON. Other files get a raw-byte hash.
- `normalise` (internal): sorts map keys and leaves list order alone. It strips trailing newlines from strings, but not trailing spaces. It mirrors the backend's `SharedContract::normalise()`.
- `compareSharedFiles(siblingRoot, here = cwd, role = THIS_REPO)`: returns one `SpecComparison` per shared file. It never throws on a missing file, and reports the absence as a status instead.
- `sharedFileProblems(comparisons)`: filters out `match` results.
- `describe` (internal): formats a pair as `file` or `file ↔ siblingFile`.
- The file continues past what was provided, with a function that renders problems into a human-readable message.

## Relationships
- `scripts/pairing/check-spec-identity.ts` is the neighbor that uses this module. It is presumably the runnable check built on these exports.
- `tests/unit/scripts/pairing/spec-identity.spec.ts` is the unit test for this module.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` is listed as a graph neighbor. The visible content shows no direct interaction with it.

## Notes
- Every entry in `SHARED_FILES` is produced in the backend and copied here. When a copy drifts, the backend's version is the right one, and `sync:frontend` applies it. Don't edit the copies here. The `gen:permission-vocabulary` command reads the authorization keys file.
- The membership rule is "a fork causes a silent bug". Files that are merely identical by convention (favicons, `.prettierrc`, `.husky/*`, the shared scripts) are deliberately excluded. So is anything this repo can regenerate from a file already in the list.
- The list must be kept in step with the Node backend's list.
- A missing file is a status, not an exception. If every entry is `missing-there`, the sibling checkout path is probably wrong. A single entry usually means one file was deleted.
- List order is significant in YAML comparison (`security`, `enum` and `parameters` depend on it). Map key order is ignored.
