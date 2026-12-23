---
type: reference
audience: [developer, operator]
---

# Dependency audit

Two jobs ask the registry about the packages we ship: `audit` in `ci.yml` and the weekly `audit.yml`. New advisories land between pushes, so the weekly run is the one that notices them. Two more jobs read the pull request's changes and the licences: [Dependency review](#dependency-review) and [Licence report](#licence-report).

## What it catches

A known advisory in a production dependency (`npm audit`), and, in the weekly run, an installed package without a valid registry signature or provenance attestation (`npm audit signatures`). [CodeQL](./codeql.md) reads our own code and [Image scan](./image-scan.md) the image; this reads the dependency tree.

## Two runs, one command

```mermaid
flowchart LR
    A[ci.yml audit: every push and pull request] --> C[npm audit --omit=dev --audit-level=moderate]
    B[audit.yml: weekly] --> C
    B --> D[npm audit signatures]
    C -->|red| E[red square / tracking issue]
    D -->|red| E
```

Only the production tree is audited: a vulnerable dev tool is never shipped. The `ci.yml` job is deliberately not in the `ci` gate's `needs:`, an alert and not a gate, so an advisory nobody can fix in the same pull request does not block every merge. The weekly run opens one tracking issue and closes it on the next green run. From `.github/workflows/audit.yml`:

```yaml
- name: Audit dependencies
  run: npm audit --omit=dev --audit-level=moderate

- name: Verify registry signatures and provenance
  run: npm audit signatures
```

## Dependency review

`dependency-review` in `ci.yml` runs on pull requests only, with [`actions/dependency-review-action`](https://github.com/actions/dependency-review-action). It reads what the pull request **adds or moves** in the lock, in any scope (`runtime` and `development`), and fails on a known advisory of `high` severity or worse. It judges the change, not the tree: an old advisory in a package the pull request does not touch cannot block it, which is `audit`'s to report. It is in the `ci` gate's `needs:`; on a push it is skipped, and a skipped job is not a failure. It does not read licences (`license-check: false`): the next section does.

## Licence report

The `licences` job in `ci.yml` runs on every push and pull request and writes a table to the job summary: the packages whose licence needs a person's look, the ones we ship first, then the development-only ones. **It never fails a build over a licence** and is not in the `ci` gate's `needs:`.

- **Reads:** `package-lock.json` (each entry's `license` and `dev` flag) and `.github/licence-allow.yml`, through `scripts/ci/licence-check.ts`. The backend carries a byte-identical copy of both; an entry for a package this repository does not have is ignored.
- **Shipped** is every package not marked `dev`, plus what `mermaid` and `vitepress` reach (the docs site), through `dependencies` and `optionalDependencies`.
- **Listed** is a package with no `license` field, one whose licence is not an SPDX expression (`AGPLv3.0`), and one whose expression the `allow` list does not satisfy: `(MIT OR X)` passes with MIT allowed, `A AND B` needs both.

How to record a decision, in `.github/licence-allow.yml`:

| List          | For                                                                         | Fields                                     | Ends                              |
| ------------- | --------------------------------------------------------------------------- | ------------------------------------------ | --------------------------------- |
| `allow`       | A licence every package may carry                                           | the SPDX id                                | never                             |
| `corrections` | A package that states no licence and whose own `LICENSE` file says which    | `package`, `licence`, `source`, `checked`  | when the package states a licence |
| `exceptions`  | A package with a licence off the list that we accept, for that package only | `package`, `licence`, `reason`, `reviewBy` | at `reviewBy`: a finding again    |

An exception's `licence` is the exact string of the lock; a package that changes it is a finding again. The other way out of a finding is to replace the package or remove it.

## When it runs

`ci.yml`'s job on every push and pull request; `audit.yml` weekly, with a core cron the same day. Every cron string is on the [CI calendar](https://github.com/Guebbit/boilerplate-node-backend/blob/main/docs/build/ci-calendar.md); the per-tier rows are in [CI across the tier repositories](./fork-tiers.md). Dependabot opens the version updates; what earns a place in `package.json` is in [Dependency Vetting](./dependency-vetting.md).

## Commands

| Command                                                      | Effect                             |
| ------------------------------------------------------------ | ---------------------------------- |
| `npm audit --omit=dev --audit-level=moderate`                | The check both runs make           |
| `npm audit signatures`                                       | The signature and provenance check |
| `npx tsx scripts/ci/licence-check.ts`                        | The licence report, locally        |
| `npx vitest run tests/unit/scripts/ci/licence-check.spec.ts` | The report's own tests             |
