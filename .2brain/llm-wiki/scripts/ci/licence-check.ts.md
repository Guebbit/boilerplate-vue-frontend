---
source: scripts/ci/licence-check.ts
source_sha256: 53170b5f3397795d71c5aa14db1cfad7fc2942562affc5909e1ab184dd192b97
context_sha256: 3593b268d19b87d95c3c44d7b756905e82d73de45fee283d440a95d2ac3b6750
generated_at: 2026-12-24T23:14:47.162646+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/licence-check.ts

## Purpose
A CI script that reads the npm lockfile (`package-lock.json`) and the allow file (`licence-allow.yml` under `.github/`) from the working directory. It prints a markdown report of packages whose licence needs a person's review, for use as a CI job summary. It never fails a build over a licence. Only a read or parse error sets a non-zero exit code. The header notes that the frontend carries a byte-identical copy of this file.

## Key elements
- `allowFileSchema` (exported): strict zod schema for the allow file. It has `allow` (allowed licences), `corrections` (package, licence, source, checked date) and `exceptions` (package, licence, reason, `reviewBy` date). Unknown keys are rejected.
- `AllowFile`, `Lock` (exported types): the inferred types of the allow-file schema and the internal lockfile schema. The lockfile schema covers the v3 `packages` map: `version`, `license`, `dev`, `link`, `dependencies` and `optionalDependencies`.
- `Finding` and `Reviewed` (exported interfaces): a package that needs a look, and one a person already reviewed. Only `Finding` carries a `shipped` flag.
- `shippedPackages(lock)`: returns the lock paths of what is shipped. That is every non-root, non-link entry not marked `dev`, plus everything reachable from `DOCS_SITE_ROOTS` (`mermaid`, `vitepress`) through `dependencies` and `optionalDependencies`.
- `resolveDependency` (internal): resolves a dependency the way Node does, starting at the nearest `node_modules` and walking up through parents.
- `isAllowed` (internal): wraps `spdx-satisfies`. A string that isn't a valid SPDX expression counts as not allowed instead of throwing.
- `licenceFindings(lock, allowFile, today)`: classifies each package into `{ findings, reviewed }`:
  - No `license` field: a finding ("no licence field"), unless a matching `corrections` entry exists, which makes it reviewed.
  - A licence not allowed by the `allow` list: a finding ("not on the list"), unless a matching exception exists (same package and licence).
  - An exception whose `reviewBy` is before `today` becomes a finding ("review date passed"). Otherwise it is reviewed.
- `licenceReport(result)`: builds the markdown. Findings are split into "In what we ship" and "Development only" tables. A collapsible "Already reviewed" list follows, then a closing hint on how to resolve a finding.
- Entry-point block: parses both files, prints the report with `console.info`, and on error logs `[licence-check] ...` and sets `process.exitCode = 1`.

## Relationships
- `tests/unit/scripts/ci/licence-check.spec.ts` is the unit test. The exported functions and schema exist so it can import them without running the CLI.
- `scripts/ci/known-until.ts` is a graph neighbour. This file's content shows no import of it and no direct interaction.

## Notes
- The CLI block runs only when `process.argv[1]`'s basename is `licence-check.ts`, so importing the module has no side effects.
- Dates are compared as `YYYY-MM-DD` strings. `today` is taken from `new Date().toISOString()`, so it is UTC.
- The docs-site traversal deliberately over-counts, because it also includes vitepress's build tools. The code treats that as the safe side.
- Matching in `corrections` and `exceptions` is by bare package name, taken from the last `node_modules/` segment of the lock path. Nested copies of a package therefore share an entry.
- Workspace `link` entries and the root entry (`''`) are skipped.
