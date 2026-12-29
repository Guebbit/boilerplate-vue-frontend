---
source: scripts/pairing/spec-identity.ts
source_sha256: 26389c2e108400a1085cc7101812e3ea8744c5420dc1344eb0c5a87704160522
context_sha256: dda5e0219e9fd53822fda045684a06268090de6668d7431f06540b64d8a24407
generated_at: 2026-12-29T05:04:21.634321+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/spec-identity.ts

## Purpose
Implements the cross-repo contract check. A fixed set of files (OpenAPI/AsyncAPI specs, authorization keys, frontend links, cookies, demo webhook TLS pair) must be identical in this frontend repo and the paired backend. Codegen on both sides reads them, so a silent fork would go unnoticed by either CI. This file holds the list of shared files and the comparison logic. The backend carries the same list and comparison, except for `fingerprint`, which is specific to this repo.

## Key elements
- `RepoRole` (`'backend' | 'frontend'`), `THIS_REPO` (`'frontend'`, the one value that differs from the backend's copy) and `siblingRole(role)`, which returns the other side.
- `SharedFile`: `{ backend, frontend }` paths, kept separate because the two repos don't always use the same name for a file.
- `SHARED_FILES`: the list of files that must match. Entries:
  - `openapi.yaml`
  - `asyncapi.public.yaml`, which arrives here as `asyncapi.yaml`
  - `authorization-keys.generated.yaml`
  - `frontend-links.generated.yaml`, which lands as `contracts/frontend-links.yaml`
  - `cookies.generated.yaml`, which lands as `contracts/cookies.yaml`
  - three webhook-sink TLS `.pem` files (CA, cert, key)
- `SpecComparisonStatus` (`'match' | 'drift' | 'missing-here' | 'missing-there'`) and `SpecComparison`: the result for one file, with `file`, `siblingFile`, `ours`, `theirs` and `status`.
- `hashFile(path)`: sha256 of the raw bytes.
- `fingerprint(path)`: for `.yaml`/`.yml`, parses the file, normalises it and hashes the JSON. Any other extension is hashed as raw bytes.
- `compareSharedFiles(siblingRoot, here = cwd, role = THIS_REPO)`: compares every shared file against the sibling checkout. It never throws on a missing file and reports `missing-here` or `missing-there` instead.
- `sharedFileProblems(comparisons)`: filters out the `match` results.
- A non-exported `describe` helper names a pair as `file`, or as `file ↔ siblingFile` when the names differ. A doc comment follows it for a function that renders the problems as a human-readable message. The visible content cuts off before that function's body.

## Relationships
- `scripts/pairing/check-spec-identity.ts` is the neighbouring script in the same directory and is presumably the entry point that uses these exports. Only this file's side of that relationship is visible.
- `tests/unit/scripts/pairing/spec-identity.spec.ts` is the unit test for this module.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbour, but nothing visible in this file shows how the two are related.
- The doc comment points to `docs/reference/contracts.md#keeping-the-pair-in-step` and to the backend's `SharedContract::normalise()`, which `normalise` mirrors.

## Notes
- **Membership rule:** a file belongs in the list only if a fork would cause a silent bug and the file is produced in the backend and copied here. Files that are identical only by convention are deliberately excluded (shared scripts, favicons, `.prettierrc`, `.husky/*` and similar). So are files this repo can regenerate from ones already listed (generated realtime types, API client collections).
- **Where to fix a fork:** the backend is the source of truth. The copy here is an output, so a fork is fixed by running `sync:frontend`, not by editing the local copy.
- **YAML normalisation:**
  - Map keys are sorted.
  - List order is preserved, because order is meaningful in `security`, `enum` and `parameters`.
  - Trailing newlines on strings are stripped, but trailing spaces are kept.
  - This exists because the PHP and Node backends serialise YAML differently, and a raw byte hash would report false drift.
- **Keeping the lists in step:** the list should stay in step with the backend's list. If it drifts, the check can't catch the fork it exists to catch.
- **Runtime requirement:** `normalise` uses `Array.prototype.toSorted`, so it needs a Node version that supports it.
