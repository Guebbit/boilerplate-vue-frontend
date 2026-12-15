---
source: tests/unit/scripts/pairing/spec-identity.spec.ts
source_sha256: 3c825a5f32e3b15796612540be54d48fd99e8e6eb21eef094278e38777bcc802
context_sha256: 1164ed973f19bdb0a974deadb0716e08b7ad84cfbc0983b87a6a1d9b9d21bb9f
generated_at: 2026-12-14T12:40:58.300254+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/pairing/spec-identity.spec.ts

## Purpose
Unit tests for `scripts/pairing/spec-identity.ts`, the cross-repo contract check that compares shared files (OpenAPI/AsyncAPI specs, contract YAMLs, e2e TLS fixtures) between this frontend repo and its paired backend. The suite runs against synthetic temp-directory roots, so it works when the sibling checkout is absent, as on CI runners and standalone clones. The live check that both repos agree today is a separate spec-identity CI job, not this suite. The file mirrors the backend's copy of the test, apart from the YAML fingerprint section, which exists only in this repo.

## Key elements
- `makeRoot` / `root`: `makeRoot` builds a temp repo root from a `{ path: contents }` map. `root` wraps it and registers the directory for removal in `afterAll`.
- `sharedFiles(role)`: builds fixture contents for every `SHARED_FILES` entry, using that role's path spelling. Contents are keyed by pair index (`shared-<index> contents`), so pairs with different paths on each side still match.
- `forkedOpenApi`, `withoutFile`: fixture helpers for a forked OpenAPI file and for a side with one file removed.
- `HERE` (`'frontend'`), `THERE` (`'backend'`), `CROSS_PATH` (the first pair whose backend and frontend paths differ), `OPENAPI`, `ASYNCAPI`: constants shared by the cases.
- `describe('SHARED_FILES')`:
  - `siblingRole(THIS_REPO)` is `'backend'`.
  - The frontend paths are exactly eight files: `openapi.yaml`, `asyncapi.yaml`, the `contracts/*` YAMLs (`authorization-keys.generated`, `frontend-links`, `cookies`) and three `scripts/e2e/tls/webhook-sink-*.pem` files.
  - A file the repo regenerates from one already in the list (a generated AsyncAPI TypeScript file under `contracts/`) is asserted to be excluded.
  - At least one pair has differing paths.
  - No frontend path is listed twice.
- `describe('compareSharedFiles')`:
  - Identical copies give `match` for every file, and `sharedFileProblems` is empty.
  - A cross-path pair matches across its two names, with `siblingFile` set to the backend path.
  - A one-sided edit yields exactly one `drift`.
  - An empty sibling gives `missing-there` for every file with `theirs` undefined, and does not throw.
  - A file deleted locally gives `missing-here`.
  - Two empty roots do not throw.
- `describe('fingerprint')`:
  - A non-YAML file gets the same digest as `hashFile`.
  - YAML documents agree despite different quoting, different map key order, or `|` versus `|-` chomping.
  - YAML documents with different content still disagree.
  - A further case, whose body is cut off in the source I was given, is about list ordering versus map ordering.

## Relationships
- Imports from `scripts/pairing/spec-identity.ts`: `SHARED_FILES`, `THIS_REPO`, `siblingRole`, `compareSharedFiles`, `formatSharedFileProblems`, `hashFile`, `fingerprint`, `sharedFileProblems` and the `RepoRole` type. This is the only module under test.
- `tests/unit/ui/use-theme-color-meta.spec.ts` is listed as a graph neighbor. The visible content shows no direct interaction with it.

## Notes
- Fixtures are derived from `SHARED_FILES` rather than a hardcoded list. A file added to the check is automatically covered, and cannot be added without being covered.
- Filenames like `'openapi.yaml'` are held in constants and used as computed keys to avoid tripping the naming-convention lint rule on literal object keys.
- Status values seen in the tests: `match`, `drift`, `missing-there`, `missing-here`. A missing sibling checkout is reported, not thrown.
- The YAML-normalisation cases come from real mismatches: the PHP backend's `symfony/yaml` quotes values that redocly leaves bare, and one backend's `info.description` differed only in a trailing newline.
