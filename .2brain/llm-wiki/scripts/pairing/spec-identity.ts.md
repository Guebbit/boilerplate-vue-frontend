---
source: scripts/pairing/spec-identity.ts
source_sha256: 26389c2e108400a1085cc7101812e3ea8744c5420dc1344eb0c5a87704160522
context_sha256: 39761eee39d8a0dff8ccec8b69ff6d0b187ae1d040e1cc1b984479996984a1c8
generated_at: 2026-12-19T06:06:36.546734+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/spec-identity.ts

## Purpose
Implements the cross-repo contract check. A fixed set of files exists identically in both this frontend repo and the paired backend, and codegen on both sides reads the specs among them. This file lists those files and compares them against a sibling checkout, so a one-sided edit (which would still be a valid spec and pass each repo's own CI) gets caught. The backend carries the same list and comparison. The one part it doesn't share is `fingerprint`, because this repo can pair with either backend (Node or PHP), and the two serialise YAML differently.

## Key elements
- `RepoRole` (`'backend' | 'frontend'`) and `THIS_REPO`: which side this checkout is. It is the one value that differs from the backend's copy and is set to `'frontend'`. `siblingRole(role)` returns the other side.
- `SharedFile`: a pair of paths, `backend` and `frontend`, since the two repos don't always name a file the same way.
- `SHARED_FILES`: the list of files that must match. The entries are:
  - `openapi.yaml`
  - the backend's public async contract, which lands here as `asyncapi.yaml`
  - the authorization keys YAML, kept here at `contracts/authorization-keys.generated.yaml`
  - the frontend-links YAML
  - the cookies YAML
  - three webhook-sink TLS PEM files: CA, cert and key
- `SpecComparisonStatus` (`'match' | 'drift' | 'missing-here' | 'missing-there'`) and `SpecComparison`: the result for one file. It holds `file`, `siblingFile`, optional `ours` and `theirs` fingerprints, and `status`.
- `hashFile(filePath)`: sha256 of the raw bytes.
- `fingerprint(filePath)`: for `.yaml` and `.yml` files, parses the YAML, normalises it, and hashes the JSON of the result. Every other extension falls back to `hashFile`.
- `compareSharedFiles(siblingRoot, here = process.cwd(), role = THIS_REPO)`: compares every entry in `SHARED_FILES` against the sibling checkout and returns a `SpecComparison[]`.
- `sharedFileProblems(comparisons)`: filters out `match` results, leaving only what is worth printing.
- A private `describe` helper names a pair as one path, or as `file ↔ siblingFile` when the names differ. The source shown here is cut off partway through the doc comment on the message-rendering function that follows it, so I can't say what that function is called or what it returns beyond "an empty string when there is nothing wrong".

## Relationships
- `scripts/pairing/check-spec-identity.ts` sits next to this file in the dependency graph. It is presumably the script that uses these exports, but that isn't visible in the content shown.
- `tests/unit/scripts/pairing/spec-identity.spec.ts` is the unit test for this module.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are also graph neighbours. The visible content doesn't show how they relate to this file.
- Uses `yaml` (`parse`) plus the Node built-ins `crypto`, `fs` and `path`.

## Notes
- **Membership rule:** every entry is produced in the backend and copied here, so the frontend copy is an output. If a copy forks, the backend is right, and `sync:frontend` applies it. Editing the copy by hand gets reverted at the next regeneration.
- **Deliberately excluded:**
  - files that are only identical by convention: favicons, `.prettierrc`, `.dockerignore`, `.husky/*`, `docker/nginx.docs.conf` and `docs/.vitepress/theme/*`
  - hand-maintained shared scripts such as `check-mutation-baseline`, `report-test-results` and `generate-asyncapi-types.ts`
  - anything this repo can regenerate from a file already in the list, such as the generated realtime types and the API client collections
- **Normalisation:** `normalise` sorts map keys and leaves list order alone. It strips trailing newlines from strings but not trailing spaces. It mirrors the backend's `SharedContract::normalise()`.
- **Why YAML is parsed:** the PHP backend's `symfony/yaml` quotes and reflows differently from the Node backend's redocly output. Hashing raw bytes would report formatting-only differences as drift.
- **Missing files:** `compareSharedFiles` never throws on one. It reports `missing-here` or `missing-there`, so a wrong sibling path (every file `missing-there`) is distinguishable from one deleted file.
- **Keeping the lists in sync:** if you add a shared file, add it to the backend's list too. The two lists are meant to match.
