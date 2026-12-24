---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/ci/
files: 4
updated: 2026-12-24T23:36:32.235577+00:00
---

# scripts/ci/

## Purpose

`scripts/ci/` holds small repository-hygiene checks that run in CI and as commit-time checks. Each one catches a problem that would otherwise surface late. Examples are a workflow that GitHub rejects only after a push, a "look again by" date that has quietly expired, a licence that needs human review, and commits that have sat unpushed.

## Key parts

- **Workflow validation** (`check-workflows.mts`, `npm run check:workflows`): parses every GitHub workflow and composite action with GitHub's own parser (`@actions/workflow-parser`). This catches valid YAML that is still an invalid workflow, such as an unavailable expression context or a misspelt key. It also enforces one Dependabot rule that no parser or schema covers.
- **Expiry tracking** (`known-until.ts`, `npm run check:expiry`): scans the repo for dates written as "look again by this day", such as ignored vulnerability findings and review-by exceptions. It warns 14 days before a date and fails once the date has passed, so renewing one has to be a deliberate commit.
- **Licence report** (`licence-check.ts`): reads `package-lock.json` and the allow file `licence-allow.yml` under `.github/` from the working directory. It prints a markdown report of packages whose licence needs a person's review, for use as a CI job summary. It never fails a build over a licence. Only a read or parse error sets a non-zero exit code.
- **Unpushed commits** (`unpushed.ts`, `npm run check:unpushed`): a warn-only check that flags commits waiting more than a day for a push to `origin`. Age is measured from the oldest commit that no `origin` branch has. It never fails the run, and it is skipped under CI or when there is no `origin` remote.

`licence-check.ts` and `unpushed.ts` are documented as having byte-identical copies in the frontend, so changes to them should be mirrored there.

## How it connects

- **Repository root:** the checks are exposed as root `npm run` scripts (`check:workflows`, `check:expiry`, `check:unpushed`). They inspect root-level assets: the `.github/` workflows and actions, `package-lock.json`, `.github/licence-allow.yml`, and the git `origin` remote.
- **`src/kernel/`:** the dependency graph links the two, but the supplied descriptions don't say how, so no specific relationship is claimed here.

## Where to start

Read `known-until.ts` first. It is the clearest example of the module's approach: a check that warns early, then fails deliberately. Then read `check-workflows.mts` to see how the workflow validation is wired to GitHub's parser.

## Connected modules
```mermaid
flowchart LR
    m_scripts_ci["scripts/ci/"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_scripts_ci --- m_src_kernel
    style m_scripts_ci stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]]

## Files
- `scripts/ci/check-workflows.mts` — A CI check, run with `npm run check:workflows`, that parses every GitHub workflow and composite action with GitHub's own parser (`@actions/workflow-parser`). It also enforces one Dependabot rule that no parser or schema covers. Valid YAML can still be an invalid workflow, for example an expression that names an unavailable context or a misspelt key. Normally that only fails on GitHub after the push, and this script surfaces it in the commit check instead.
- `scripts/ci/known-until.ts` — A CI script (`npm run check:expiry`) that scans the repo for dates written down as "look again by this day" (ignored vulnerability findings, review-by exceptions). It warns 14 days before a date and fails once it has passed. Renewing a date therefore has to be a deliberate commit.
- `scripts/ci/licence-check.ts` — A CI script that reads the npm lockfile (`package-lock.json`) and the allow file (`licence-allow.yml` under `.github/`) from the working directory. It prints a markdown report of packages whose licence needs a person's review, for use as a CI job summary. It never fails a build over a licence. Only a read or parse error sets a non-zero exit code. The header notes that the frontend carries a byte-identical copy of this file.
- `scripts/ci/unpushed.ts` — A warn-only check (`npm run check:unpushed`) that flags commits that have waited more than a day for a push to `origin`. The age is measured from the oldest commit that no `origin` branch has. It never fails the run. It is skipped under CI and when there is no `origin` remote. A comment in the file says the frontend carries a byte-identical copy.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
