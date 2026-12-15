---
source: scripts/pairing/spec-identity.ts
source_sha256: 26389c2e108400a1085cc7101812e3ea8744c5420dc1344eb0c5a87704160522
context_sha256: abcf721d3e392f0c588c3a5d37c35f4880c265a90e98b6a16167aed71d55d124
generated_at: 2026-12-15T05:17:43.229941+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/spec-identity.ts

## Purpose
Implements the cross-repo contract check. A fixed set of files exists identically in this (frontend) repo and the paired backend. Codegen on both sides reads the specs among them, so a silent edit in one checkout would fork what both sides believe they share, and neither CI would notice. This module lists those files and compares them against a sibling checkout. The backend carries the same list and comparison. The only part it doesn't need is `fingerprint`, because this repo can pair with either the Node or the PHP backend, and the two serialise YAML differently.

## Key elements
- `RepoRole` (`'backend' | 'frontend'`), `THIS_REPO` (set to `'frontend'`, the one value that differs from the backend's copy), and `siblingRole(role)`, which returns the other side.
- `SharedFile`: `{ backend, frontend }` paths, kept separate because a shared file can have a different name in each repo.
- `SHARED_FILES`: the membership list:
  - `openapi.yaml`.
  - the backend's public async contract, which lands here as `asyncapi.yaml`.
  - the authorization keys.
  - the frontend-links file.
  - the cookies file.
  - three webhook-sink TLS PEM files (CA, cert, key).
- `SpecComparisonStatus` (`match | drift | missing-here | missing-there`) and `SpecComparison` (`file`, `siblingFile`, optional `ours`/`theirs` fingerprints, `status`).
- `hashFile(path)`: sha256 of the raw bytes.
- `fingerprint(path)`: for `.yaml`/`.yml`, parses the file, normalises it, and hashes the JSON. For any other extension it falls back to `hashFile`.
- `normalise` (internal): sorts map keys, leaves list order alone, and strips trailing newlines from strings. It mirrors the backend's `SharedContract::normalise()`.
- `compareSharedFiles(siblingRoot, here = cwd, role = THIS_REPO)`: maps every shared file to a `SpecComparison`.
- `sharedFileProblems(comparisons)`: filters out `match` results.
- `describe` (internal): formats a pair as `file` or `file ↔ siblingFile`. The file's own text continues past what was provided here, with a function that renders the problems as a human-readable message.

## Relationships
- `scripts/pairing/check-spec-identity.ts` is the evident entry point for this module. Its name matches, and it is the consumer of the comparison and problem-reporting functions.
- `tests/unit/scripts/pairing/spec-identity.spec.ts` is the unit test for this module.
- `github/workflows/ci.yml` is linked in the dependency graph, most likely because CI runs the check.

## Notes
- Every shared file is produced in the backend and copied here. This repo's copy is an output, so editing it is the failure the check exists to catch: the next regeneration reverts the edit, and `sync:frontend` applies the backend's version.
- Membership rule: include a file only if a fork causes a silent bug. Files identical for convenience are excluded (shared scripts, favicons, `.prettierrc`, `.husky/*` and similar). Files this repo can regenerate from one already listed are also excluded (generated realtime types, API client collections).
- The list is meant to match the Node backend's rather than be re-derived, to avoid the two drifting.
- YAML identity is semantic: map key order and trailing newlines are ignored, but sequence order and trailing spaces are significant. This prevents false drift from the PHP backend's `symfony/yaml` formatting.
- `compareSharedFiles` never throws on absent files. Every file missing from the sibling reports `missing-there`, which signals a wrong sibling path. A single file missing signals a deletion.
- The `.pem` and `.ts` files use raw byte hashing. A malformed YAML file would make `parseYaml` throw inside `fingerprint`, and nothing in the visible code catches it.
