---
type: reference
audience: [developer, operator]
---

# CodeQL

`codeql.yml` runs GitHub's [CodeQL](https://codeql.github.com/) engine over this repository's TypeScript and Vue source. It looks for vulnerability patterns in the code we wrote (XSS sinks, unsafe URL handling, injection) and files what it finds under the repository's Security tab, not as a build failure.

## What it catches

It reads our code, where [Dependency audit](./dependency-audit.md) reads our dependencies and [Image scan](./image-scan.md) the image. Neither sees the other's half. JavaScript and TypeScript are analysed from source, so no build runs first.

## How it runs

```mermaid
flowchart LR
    A[checkout main or core] --> B[init: javascript-typescript]
    B --> C[analyze]
    C --> D[SARIF to the Security tab]
    C -->|could not run| E[analyze-notify: tracking issue]
```

A core run is a schedule on the default branch, so it checks out `core` and uploads its results under core's own ref. From `.github/workflows/codeql.yml`:

```yaml
- name: Perform CodeQL analysis
  uses: github/codeql-action/analyze@33d7b85da1a04171e211befe2c739303b9a4c066 # v4.39.3
  with:
      category: '/language:javascript-typescript'
      ref: ${{ github.event.schedule == '12 6 * * 5' && 'refs/heads/core' || github.ref }}
      sha: ${{ github.event.schedule == '12 6 * * 5' && steps.checked-out.outputs.sha || github.sha }}
```

## When it runs

On every pull request, on a push to `main` or `core`, and weekly, to catch newly disclosed query patterns against unchanged code. Every cron string is on the [CI calendar](https://github.com/Guebbit/boilerplate-node-backend/blob/main/docs/build/ci-calendar.md); the per-tier rows are in [CI across the tier repositories](./fork-tiers.md).

## Commands

| Command                               | Effect                                   |
| ------------------------------------- | ---------------------------------------- |
| Actions → CodeQL → Run workflow       | Not offered: it runs on the events above |
| Repository → Security → Code scanning | Where the findings are read              |
