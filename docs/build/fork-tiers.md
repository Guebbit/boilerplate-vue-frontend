---
type: reference
audience: [developer, operator]
---

# CI across the tier branches

The repository ships as three long-lived branches: `main` (the empty tier), `core` (the platform) and
`demo-shop` (core plus the shop). CI treats each as a branch of its own and pairs it with the same tier of
the backend. The backend's `docs/build/fork-tiers.md` is the twin of this page.

## What runs where

| Trigger                                        | Where it runs                                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Push (`ci`, `codeql`, `image-scan`)            | The branch pushed: `main`, `core` or `demo-shop`.                                                 |
| Pull request                                   | Its own head, paired with the backend branch named like the PR's **base**.                        |
| `audit`, `codeql`, `image-scan` cron           | All three tiers: one matrix job each, `ref:` set to the tier.                                     |
| `publish-image` (`ci`)                         | Push to `core` or `demo-shop` only, never `main`: `<branch>-<sha>` and the moving `<branch>` tag. |
| `order-random` cron                            | A matrix over `core` and `demo-shop`; the empty `main` has no tests to shuffle.                   |
| `e2e-live`, `lighthouse`, `visual`, `mutation` | `demo-shop` only: the full tree, against the backend's `demo-shop`.                               |
| Dependabot version updates                     | `target-branch` entries for `core` and `demo-shop` beside the default branch.                     |

A cron schedule runs the workflow file of the **default branch** (`main`). That is why every scheduled
job names the tier it checks out instead of trusting `github.ref`.

## The paired backend

`resolve-backend` in `ci.yml` runs `git ls-remote` for `refs/heads/<tier>` on the backend and falls back to
its default branch when there is none (a PHP twin, a feature branch). The `paired-backend` action applies
the same rule whenever a caller passes no `ref`; a scheduled job passes `demo-shop` itself.

## Security alerts

Dependabot's security alerts read the default branch only. The weekly `audit.yml` runs
`npm audit --omit=dev --audit-level=moderate` on every tier and opens its tracking issue when one fails (the next green run closes it).
