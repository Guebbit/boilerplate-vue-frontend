---
type: reference
audience: [developer, operator]
---

# Image scan

`image-scan.yml` builds every image this repository ships and reports what is inside: `docker-image` in `ci.yml` proves the image works, this asks what it carries. The production image (the SPA behind nginx) and the docs image are each built, listed as an SBOM with [Syft](https://github.com/anchore/syft) and checked for vulnerabilities with [Grype](https://github.com/anchore/grype) through [anchore/scan-action](https://github.com/anchore/scan-action). The Vite dev image is not scanned: only the dev stack runs it.

## What it catches

A CVE in a base-image or system package that no `npm audit` sees, because it is not a Node dependency. [Dependency audit](./dependency-audit.md) asks the registry about the packages; this asks the image about everything else.

## A report, and a gate on the schedule

```mermaid
flowchart LR
    A[build image] --> B[Syft: SBOM]
    B --> C[Grype table]
    B --> D[Grype SARIF]
    D --> E[Security tab]
    C -->|schedule only: fixed high or worse| F[red run + tracking issue]
```

On a push or a pull request the run reports and never fails. On the weekly schedule it fails on a fixed `high`-or-worse finding and opens a tracking issue. From `.github/workflows/image-scan.yml`:

```yaml
- name: Scan the SBOM with Grype
  uses: anchore/scan-action@27805bf3b4e84b4a5c980df22ed233c00390a439 # v7.4.2
  with:
      sbom: sbom.cdx.json
      fail-build: ${{ github.event_name == 'schedule' }}
      severity-cutoff: high
      only-fixed: ${{ github.event_name == 'schedule' }}
      output-format: table
      output-file: grype-report.txt
```

## When it runs

On a push to `main` or `core` and on a pull request, when `docker/**` or `package-lock.json` changes; and weekly, with a core cron the same day. Every cron string is on the [CI calendar](https://github.com/Guebbit/boilerplate-node-backend/blob/main/docs/build/ci-calendar.md), and the per-tier rows are in [CI across the tier repositories](./fork-tiers.md).

## Commands

| Command                                              | Effect                             |
| ---------------------------------------------------- | ---------------------------------- |
| Actions → Image scan → Run workflow                  | The same run, by hand              |
| `docker build --file docker/Dockerfile.production .` | The image the scan builds, locally |
