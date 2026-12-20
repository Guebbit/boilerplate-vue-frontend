---
type: reference
audience: [developer, operator]
---

# Dependency audit

Two jobs ask the registry about the packages we ship: `audit` in `ci.yml` and the weekly `audit.yml`. New advisories land between pushes, so the weekly run is the one that notices them.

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

## When it runs

`ci.yml`'s job on every push and pull request; `audit.yml` weekly, with a core cron the same day. Every cron string is on the [CI calendar](https://github.com/Guebbit/boilerplate-node-backend/blob/main/docs/build/ci-calendar.md); the per-tier rows are in [CI across the tier repositories](./fork-tiers.md). Dependabot opens the version updates; what earns a place in `package.json` is in [Dependency Vetting](./dependency-vetting.md).

## Commands

| Command                                       | Effect                             |
| --------------------------------------------- | ---------------------------------- |
| `npm audit --omit=dev --audit-level=moderate` | The check both runs make           |
| `npm audit signatures`                        | The signature and provenance check |
