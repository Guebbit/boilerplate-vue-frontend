---
source: tests/unit/scripts/pairing/spec-identity.spec.ts
source_sha256: 3c825a5f32e3b15796612540be54d48fd99e8e6eb21eef094278e38777bcc802
context_sha256: 1164ed973f19bdb0a974deadb0716e08b7ad84cfbc0983b87a6a1d9b9d21bb9f
generated_at: 2026-12-14T09:24:49.124735+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/pairing/spec-identity.spec.ts

## Purpose
Vitest suite for `scripts/pairing/spec-identity.ts`, the cross-repo contract check that compares shared contract files (OpenAPI, AsyncAPI, cookies, links, authorization keys, TLS test certs) between this frontend repo and its paired backend. It tests two things: the comparison logic, driven against synthetic temp-directory roots so it runs without the sibling checkout, and the YAML fingerprint, which is specific to this repo's copy of the module. The live "do the repos agree today" check is a separate CI job, not this suite.

## Key elements
- **`makeRoot` / `root`**: create a temp directory holding given files. `root` also registers it for removal in `afterAll`.
- **`sharedFiles(role)`**: builds fixture contents for every `SHARED_FILES` entry, using the backend or frontend path spelling. Contents are keyed by pair index, so cross-path pairs hold identical content on both sides.
- **`OPENAPI`, `ASYNCAPI`**: filename constants, declared as variables to avoid a naming-convention lint error on literal keys.
- **`HERE` / `THERE`**: roles of this repo (`'frontend'`) and its sibling (`'backend'`).
- **`CROSS_PATH`**: the first `SHARED_FILES` pair whose backend and frontend paths differ.
- **`forkedOpenApi`, `withoutFile`**: fixture helpers for a forked OpenAPI file and for a role's files with one entry removed.
- **`describe('SHARED_FILES')`**:
  - `siblingRole(THIS_REPO)` is `'backend'`.
  - The frontend paths are exactly eight files: OpenAPI, AsyncAPI, three `contracts/*.yaml` files and three `scripts/e2e/tls/webhook-sink-*.pem` files.
  - A regenerated AsyncAPI TypeScript file is excluded from the list.
  - At least one cross-path pair exists.
  - No frontend path is listed twice.
- **`describe('compareSharedFiles')`**:
  - Identical copies report `match` for every pair, and `sharedFileProblems` returns `[]`.
  - A cross-path pair matches across its two names, with `siblingFile` set to the backend path.
  - Editing one side reports `drift`.
  - An empty sibling root reports `missing-there` for every file, with `theirs` undefined. It is reported rather than thrown.
  - A file deleted on this side reports `missing-here`.
  - Two empty roots do not throw.
- **`describe('fingerprint')`**:
  - A non-YAML file gets the same digest as `hashFile`.
  - YAML documents that differ only in quoting, map key order, or block-scalar chomping (`|` vs `|-`) get equal fingerprints.
  - YAML with different content gets different fingerprints.
  - The last visible case concerns not reordering a list the way a map is reordered. Its body is cut off in the source I was given.

## Relationships
- Imports `SHARED_FILES`, `THIS_REPO`, `siblingRole`, `compareSharedFiles`, `formatSharedFileProblems`, `hashFile`, `fingerprint`, `sharedFileProblems` and the `RepoRole` type from `scripts/pairing/spec-identity.ts`, the module under test.
- Mirrors the paired backend repo's own spec-identity test, apart from the YAML fingerprint section, which exists only here.
- `tests/unit/ui/use-theme-color-meta.spec.ts` is a graph neighbor, but this file does not visibly interact with it.

## Notes
- Fixtures are derived from `SHARED_FILES`, so a file added to the check is automatically covered, and cannot be added without being covered.
- The fingerprint tests exist because the PHP backend's `symfony/yaml` dumper quotes values and chomps block scalars differently from redocly. A raw byte hash would report these as forks.
- The `afterAll` cleanup removes every temp root created through `root()`.
