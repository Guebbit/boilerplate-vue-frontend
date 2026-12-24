---
source: tests/unit/scripts/ci/licence-check.spec.ts
source_sha256: ca812b6e124bbf4eeac9854a3744995571782d69a38784fefcff3fe7172c612e
context_sha256: 29288f3ad740c2330c1768933c7441f3f67dbeb3707d15626517369c64cc3d18
generated_at: 2026-12-24T04:27:54.230813+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/ci/licence-check.spec.ts

## Purpose
Vitest unit tests for `scripts/ci/licence-check.ts`. They pin down which packages in a lockfile get flagged for licence review, which packages count as "shipped" (versus development only), how human decisions (corrections and exceptions) settle a finding, how the report is rendered, and how the allow-file schema validates.

## Key elements
- **Helpers**
  - `TODAY` is a fixed date, `2026-12-23`, so date logic is deterministic.
  - `allowFile()` builds an `AllowFile` that allows `MIT`, `ISC` and `CC-BY-3.0`, with empty corrections and exceptions. Callers can override any part.
  - `lockOf()` builds a `Lock` with a root `''` entry plus the given packages.
  - `exception()` builds an allow file holding one exception for package `a` (`OFL-1.1`, review by `2027-06-20`), with overridable fields.
  - `namesOf()` returns the names of the findings.
- **`licenceFindings` tests**
  - Workspace links are skipped.
  - Allowed licences produce nothing.
  - SPDX expressions are evaluated: `(MIT OR X)` passes, and `A AND B` fails if either side is not allowed.
  - A string that isn't valid SPDX is reported as `not on the list` rather than throwing.
  - A missing licence is reported as `no licence field` unless a correction names the package. Corrected packages land in `reviewed`.
  - A correction applies only while the licence field is missing.
  - Exceptions:
    - They keep a package in `reviewed` until `reviewBy` passes. The review date itself still counts.
    - After that date the package is a finding, with the reason `review date passed (<date>)`.
    - An exception doesn't cover the same package under a different licence string.
- **`shippedPackages` tests**
  - Dev packages reachable from `mermaid` (and `vitepress`, including through `optionalDependencies`) count as shipped. Unreached dev packages do not.
  - Dependencies resolve to the nearest nested copy, then fall back to parent `node_modules` folders, as Node does.
  - A finding's `shipped` flag is `false` when nothing shipped reaches the package.
- **`licenceReport` tests**
  - With no findings, the report says "Nothing to review." and folds reviewed items into a `<summary>Already reviewed</summary>` block.
  - Findings are split into `### In what we ship` and `### Development only` sections, as table rows.
- **`allowFileSchema` test**
  - The schema rejects unknown keys.

## Relationships
Imports `allowFileSchema`, `licenceFindings`, `licenceReport` and `shippedPackages`, and the types `AllowFile` and `Lock`, from `scripts/ci/licence-check.ts`. That script is the only module under test, and the tests call it directly with in-memory lock and allow-file objects.

## Notes
- Findings are objects of the form `{ name, version, licence, shipped, why }`. `licenceFindings` returns `{ findings, reviewed }`.
- The tests treat `mermaid` and `vitepress` as roots of the "shipped" set, even when they are marked `dev: true`.
