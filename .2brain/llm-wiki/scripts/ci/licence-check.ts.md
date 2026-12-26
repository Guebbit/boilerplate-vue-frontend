---
source: scripts/ci/licence-check.ts
source_sha256: 53170b5f3397795d71c5aa14db1cfad7fc2942562affc5909e1ab184dd192b97
context_sha256: 3593b268d19b87d95c3c44d7b756905e82d73de45fee283d440a95d2ac3b6750
generated_at: 2026-12-24T23:25:01.428094+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/ci/licence-check.ts

## Purpose
A CI script that reads the lockfile (`package-lock.json`) and the allow file (`.github/licence-allow.yml`) from the working directory. It prints a markdown report of the packages whose licence needs a person's review, for use as a CI job summary. It never fails a build over a licence. Findings are decisions to record. It sets a non-zero exit code only if reading or parsing the inputs fails. The header notes that the frontend carries a byte-identical copy of this file.

## Key elements
- `allowFileSchema` (exported): strict zod schema for the allow file. Its keys are `allow` (SPDX licence list), `corrections` (`package`, `licence`, `source`, `checked`) and `exceptions` (`package`, `licence`, `reason`, `reviewBy`). Unknown keys are rejected, and dates must be `YYYY-MM-DD`.
- `lockSchema` (internal): the slice of a v3 lockfile that is read. It covers `version`, `license`, `dev`, `link`, `dependencies` and `optionalDependencies`.
- `AllowFile`, `Lock`, `Finding`, `Reviewed` (exported types): the parsed inputs, a package that needs a look, and a package already reviewed.
- `shippedPackages(lock)` (exported): returns the set of lock paths treated as shipped. These are all non-`dev`, non-link entries, plus everything reachable through `dependencies` and `optionalDependencies` from the `DOCS_SITE_ROOTS` (`mermaid`, `vitepress`). Resolution follows Node's nearest-`node_modules`-first lookup (`resolveDependency`).
- `licenceFindings(lock, allowFile, today)` (exported): for each package, excluding the root and links:
  - **No `license` field:** a matching `corrections` entry puts it in `reviewed`. Otherwise it is a finding, "no licence field".
  - **Licence not allowed:** a matching `exceptions` entry (same package and licence) puts it in `reviewed`. If the entry's `reviewBy` is before `today`, it is a finding, "review date passed". With no matching entry it is a finding, "not on the list".
  - Each finding carries a `shipped` flag.
- `isAllowed` (internal): wraps `spdx-satisfies`. A string that is not a valid SPDX expression counts as not allowed instead of throwing.
- `licenceReport(result)` (exported): renders the markdown. It has a "Licences to review" heading and splits findings into "In what we ship" and "Development only" tables. A collapsible "Already reviewed" list follows, and then a closing instruction line when there are findings.
- Entry-point block: parses both files, uses today's UTC date, prints the report with `console.info`, and logs errors as `[licence-check] …`.

## Relationships
- `tests/unit/scripts/ci/licence-check.spec.ts` is the unit test. It imports the exported functions, which is possible because the main block only runs when the script is invoked as `licence-check.ts`.
- `scripts/ci/known-until.ts` is listed as a graph neighbor. This file does not import it and does not mention it.

## Notes
- The docs-site reachability is deliberately over-inclusive ("too much is the safe side"). Build tools of vitepress also count as shipped.
- `exceptions` match on both package name and licence string. If a package's licence changes, its old exception no longer applies.
- Exceptions expire when `reviewBy < today`, compared as strings in `YYYY-MM-DD` form.
- Packages are matched by name only (`nameOf`), so nested copies of the same package share corrections and exceptions.
- Reviewed entries from `corrections` report the corrected licence, not the lock's empty value.
