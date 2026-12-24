---
source: scripts/pairing/spec-identity.ts
source_sha256: 26389c2e108400a1085cc7101812e3ea8744c5420dc1344eb0c5a87704160522
context_sha256: 7b9d39cc7af97735993255d27fb952d133529ad1673d54c2da0d13cf6ae22863
generated_at: 2026-12-24T23:17:02.516469+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/spec-identity.ts

## Purpose
Implements the cross-repo contract check. A fixed set of files must be identical in this frontend repo and the paired backend, because codegen on both sides reads them. A one-line fork would stay a valid spec and pass both CIs. This file holds the shared-file list, a content "fingerprint" that tolerates YAML serialisation differences, and the comparison and reporting logic. The backend carries the same list and comparison, but not `fingerprint`, which exists because this repo can pair with either the Node or the PHP backend.

## Key elements
- `RepoRole` (`'backend' | 'frontend'`), `THIS_REPO` (`'frontend'`, the one value that differs from the backend's copy), and `siblingRole(role)`, which returns the other side.
- `SharedFile`: `{ backend, frontend }` paths, kept separate because names can differ between repos.
- `SHARED_FILES`: the membership list:
  - `openapi.yaml`
  - the backend's shared async-contract subset, which arrives here as `asyncapi.yaml`
  - authorization keys, used for `actions:` by `gen:permission-vocabulary`
  - frontend-links
  - cookies
  - the three webhook-sink TLS PEM files (CA, cert, key)
- `SpecComparisonStatus` (`match | drift | missing-here | missing-there`) and `SpecComparison` (`file`, `siblingFile`, `ours`, `theirs`, `status`).
- `hashFile(path)`: sha256 of the raw bytes.
- `fingerprint(path)`: for `.yaml`/`.yml`, parses the file, normalises it, and hashes the JSON. Every other extension falls back to `hashFile`.
- `normalise` (internal): sorts map keys, leaves list order alone, and strips trailing newlines from strings.
- `compareSharedFiles(siblingRoot, here = cwd, role = THIS_REPO)`: returns one `SpecComparison` per shared file. It never throws on a missing file.
- `sharedFileProblems(comparisons)`: filters out `match` entries.
- `describe` (internal): names a pair as one path, or `a ↔ b` when the names differ.
- A message-rendering function follows these, which turns problems into human-readable text and returns an empty string when nothing is wrong. The excerpt cuts off before its details.

## Relationships
- `docs/reference/contracts.md` is the documented rationale; the header `@see`s its "keeping-the-pair-in-step" section.
- `scripts/pairing/check-spec-identity.ts` is the evident consumer or CLI entry point for these comparison functions.
- `tests/unit/scripts/pairing/spec-identity.spec.ts` is the unit test for this module.
- `docs/reference/scripts.md` documents the script.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor, but the visible content shows no interaction with it.

## Notes
- Every entry is produced in the backend and copied here. This repo's copy is an output, so the backend side is always the correct one, and `sync:frontend` applies it. Editing the copy by hand gets reverted on the next regeneration.
- Membership is limited to files where a fork causes a silent bug. These are deliberately excluded:
  - files that are identical only by convention: favicons, `.prettierrc`, `.dockerignore`, `.husky/*`, `docker/nginx.docs.conf`, `docs/.vitepress/theme/*`
  - hand-maintained shared scripts
  - anything this repo can regenerate from a file already in the list, such as the generated realtime types and the API client collections
- The list should match the Node backend's list, so the two copies don't drift.
- YAML identity ignores map key order and trailing newlines on strings, but not list order or trailing spaces. This mirrors the backend's `SharedContract::normalise()`.
- Because a missing file gets its own status, a caller can tell a wrong sibling path (everything `missing-there`) from a single deleted file.
