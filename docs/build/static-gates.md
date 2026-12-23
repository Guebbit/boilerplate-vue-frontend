---
type: reference
audience: [developer]
---

# Static gates

The checks that read files and run no test. Each is a CI job and each runs in `npm run complete`.

## What they catch

| Gate        | Command                      | Catches                                                                                                              |
| ----------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Lint        | `npm run lint`               | [ESLint](https://eslint.org/) with `--max-warnings 0`: a warning fails                                               |
| Formatting  | `npm run prettier:check`     | [Prettier](https://prettier.io/) differences, in a job of its own so "forgot to format" and "wrote a bug" read apart |
| Consistency | `npm run verify:consistency` | The sub-scripts below, in order                                                                                      |

## The consistency scripts

```mermaid
flowchart LR
    A[check:contracts] --> B[check:pairing] --> C[check:docs-links] --> D[check:architecture] --> E[check:workflows] --> F[check:expiry] --> G[check:unpushed]
```

| Script               | Catches                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `check:contracts`    | The module registry or the shared rules out of date with their sources                                                                                 |
| `check:pairing`      | The shared contract files differing from the paired backend's                                                                                          |
| `check:docs-links`   | A docs page citing a file path that no longer exists                                                                                                   |
| `check:architecture` | An import the module boundaries forbid ([dependency-cruiser](https://github.com/sverweij/dependency-cruiser))                                          |
| `check:workflows`    | A workflow or action that is valid YAML but not a valid workflow, read with GitHub's own parser; a grouped Dependabot entry that sets `commit-message` |
| `check:expiry`       | A "known until" or "Review by" date that is near or past                                                                                               |
| `check:unpushed`     | Warns, never fails, when a commit has waited more than a day for a push                                                                                |

From `package.json`:

```json
"verify:consistency": "npm run check:contracts && npm run check:pairing && npm run check:docs-links && npm run check:architecture && npm run check:workflows && npm run check:expiry && npm run check:unpushed"
```

## When they run

Lint, formatting and the `check` job (`verify:consistency`) on every push and pull request in `ci.yml`, and all of them in `npm run complete`. They are not scheduled, so they have no row on the [CI calendar](https://github.com/Guebbit/boilerplate-node-backend/blob/main/docs/build/ci-calendar.md).

## Commands

| Command                                           | Effect                        |
| ------------------------------------------------- | ----------------------------- |
| `npm run lint` / `npm run lint:fix`               | Check, or fix what ESLint can |
| `npm run prettier:check` / `npm run prettier:fix` | Check, or write               |
| `npm run verify:consistency`                      | Every consistency script      |
