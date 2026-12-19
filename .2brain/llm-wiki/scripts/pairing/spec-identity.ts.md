---
source: scripts/pairing/spec-identity.ts
generated_at: 2026-12-19T04:29:16.131632+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/spec-identity.ts

## Purpose
Defines the cross-repo contract check between this frontend repo and its paired backend (either the Node or the PHP twin). A fixed set of files must be identical in both checkouts. Codegen on both sides reads them, and a forked copy is still a valid file, so neither CI would notice. This module holds the list of shared files and the logic to compare them. The backend carries the same list and comparison, except for `fingerprint`, which only this repo needs.

## Key elements
- `RepoRole` (`'backend' | 'frontend'`): which side a checkout is.
- `SharedFile`: one shared file with its `backend` path and its `frontend` path. The names can differ. The backend's `asyncapi.public.yaml` arrives here as `asyncapi.yaml`.
- `THIS_REPO`: set to `'frontend'`. It is the one value that differs from the backend's copy.
- `siblingRole(role)`: returns the opposite role.
- `SHARED_FILES`: the membership list (frontend paths).
  - `openapi.yaml`
  - `asyncapi.yaml` (the backend's `asyncapi.public.yaml`)
  - `contracts/authorization-keys.generated.yaml`
  - `contracts/frontend-links.yaml`
  - `contracts/cookies.yaml`
  - three webhook-sink TLS files under `scripts/e2e/tls/` (CA, cert, key)
- `SpecComparisonStatus`: `'match' | 'drift' | 'missing-here' | 'missing-there'`.
- `SpecComparison`: the result for one file. It holds `file`, `siblingFile`, optional `ours` and `theirs` fingerprints, and `status`.
- `hashFile(path)`: sha256 of the raw bytes.
- `fingerprint(path)`: for `.yaml` and `.yml` files, it parses the YAML, normalises it, and hashes the JSON. All other files get a raw byte hash.
- `compareSharedFiles(siblingRoot, here = process.cwd(), role = THIS_REPO)`: compares every shared file against the sibling checkout.
- `sharedFileProblems(comparisons)`: filters out `match` results.
- A message-rendering function follows these, but the visible content is cut off before its definition.

## Relationships
- `scripts/pairing/check-spec-identity.ts` is the likely CLI entry point that consumes these exports. Its contents aren't visible here.
- `tests/unit/scripts/pairing/spec-identity.spec.ts` is the unit test for this module.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` and `github/workflows/ci.yml` are graph neighbors. This file shows no direct interaction with them.

## Notes
- Every entry is produced in the backend and copied here, so this repo's copy is an output. If a copy forks, the backend is correct. The file says `sync:frontend` applies that fix, and that editing the copy here gets reverted on the next regeneration.
- Membership is decided by whether a fork causes a silent bug, not by whether files happen to match today. Files kept identical for convenience are deliberately excluded: shared scripts, favicons, `.prettierrc`, `.husky/*` and similar. Files this repo can regenerate from a file already in the list are also excluded.
- `normalise` sorts map keys, so map key order is ignored. It leaves list order alone, since order is meaningful for `security`, `enum` and `parameters`. It strips trailing newlines from strings but keeps trailing spaces. It mirrors the backend's `SharedContract::normalise()`.
- YAML is fingerprinted on its parsed content because the PHP twin (`symfony/yaml`) formats differently from the Node twin's redocly output. A raw byte hash would report formatting-only differences as drift.
- `compareSharedFiles` never throws on missing files. It reports them as `missing-here` or `missing-there`, so callers can distinguish a wrong sibling path (all entries `missing-there`) from a single deleted file.
- The sibling checkout is chosen by `.env`'s `BACKEND_PATH`.
- Further reference: `docs/reference/contracts.md#keeping-the-pair-in-step`.
