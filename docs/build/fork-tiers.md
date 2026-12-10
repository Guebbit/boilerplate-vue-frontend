---
type: reference
audience: [developer, operator]
---

# CI across the tier repositories

The project ships as three repositories: the empty tier (`boilerplate-vue-frontend`), core
(`boilerplate-vue-frontend-core`) and the shop (`<name>-frontend`, the name is not chosen yet). Each one is a
tier of its own, and CI treats its default branch, `main`, as that tier. One set of workflow files serves all
three, so nothing in `.github` names a tier. The backend's `docs/build/fork-tiers.md` is the twin of this page.

## What runs where

| Trigger                                              | Where it runs                                                                                                              |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Push (`ci`, `codeql`, `image-scan`)                  | `main` of the repository pushed.                                                                                           |
| Pull request                                         | Its own head, paired with the default branch of `vars.SPEC_SIBLING_REPO`.                                                  |
| `audit`, `codeql`, `image-scan`, `order-random` cron | `main` of the repository the schedule runs in.                                                                             |
| `e2e-live`, `lighthouse`, `visual`, `mutation` cron  | The same. `e2e-live`, `lighthouse` and `visual` are skipped where the tree has no Cypress specs.                           |
| `publish-image` (`ci`)                               | Push to `main` where `vars.PUBLISH_IMAGE` is `true`: the image is named after the repository, tagged `<sha>` and `latest`. |
| Dependabot version updates                           | The default branch, from `.github/dependabot.yml`: one set of entries, no `target-branch`.                                 |

A cron schedule runs the workflow file of the default branch, which is the only branch each repository's
workflows ever see.

## Repository settings

| Setting                  | Where it is set               | What it does                                                                                                   |
| ------------------------ | ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `vars.SPEC_SIBLING_REPO` | every repository              | The paired repository, as `owner/repo` (this repository's backend). Each tier pairs with its own.              |
| `vars.PUBLISH_IMAGE`     | core and shop; unset on empty | `true` lets `publish-image` push and the Monday re-scan read what it pushed. The empty tier publishes nothing. |
| `vars.IMAGE_REGISTRY`    | where an image is published   | The registry `publish-image` pushes to, as in [Releasing](./releasing.md#tier-images).                         |

The workflows still fall back to the empty tier's backend, `Guebbit/boilerplate-node-backend`, when
`SPEC_SIBLING_REPO` is unset. That fallback is right for one tier only, so each repository sets the variable
and the fallback is dropped in the first change after 1.0.

## The paired backend

`resolve-backend` in `ci.yml` runs `git ls-remote <repository> HEAD` on `vars.SPEC_SIBLING_REPO`: the backend's
default branch. The `paired-backend` action checks out that same default branch whenever a caller passes no
`ref`.

## A job that needs Cypress specs

A job cannot test the file tree in its own `if:`. A `detect-specs` job (`git ls-files '*.cy.ts'`) does it once
and the browser jobs (`test-e2e`, `test-e2e-live`, `visual`, `lighthouse`) read its output, so a tree with no
Cypress specs shows them as skipped instead of red.

## Security alerts

Each repository's default branch is the only branch its Dependabot alerts and updates read, so they cover
exactly what that repository ships. The weekly `audit.yml` runs `npm audit --omit=dev --audit-level=moderate`
there and opens its tracking issue when one fails (the next green run closes it).

## Shared code kept with no reader on this tier {#shared-code-kept}

A tier deletes shared code that nothing on it reads. These stay on purpose, so a fork that builds on the tier
finds them.

| Kept                                                                                     | Where                                      | Why                                                                                   |
| ---------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------- |
| Retry answers: `isRetryableFailure`, `isGatewayFailure`, `isOutcomeUnknown`, `instance?` | `src/infrastructure/utils/errors.ts`       | The client half of the backend's do-not-retry door; each has a test                   |
| `formatUtcDate`                                                                          | `src/infrastructure/utils/formatters.ts`   | The long-month twin of `formatDay`, for a date the server fixed as a UTC calendar day |
| `removeByPrefix`                                                                         | `src/infrastructure/utils/safe-storage.ts` | Clears stored keys behind the blocked-storage guard, which a module may not copy      |
| The `summary` and `aside` layout tokens                                                  | `src/styles/main.css`                      | Tailwind v4 tokens have one home, the `@theme` block, so a module cannot hold its own |

## Writing for every tier {#writing-for-every-tier}

A file outside `src/modules/` reads the same on every tier, in prose and in comments. The backend's
documentation-style page has the twin of this section, under the same heading. This repository has no checker for them and no generated module list, so they
are kept by review:

1. **Mechanism text.** Say how the thing works, and take the example from a module every tier has (`notes`, `site`).
2. **A fact that holds only where a module is.** Write "on a tier that has the `m` module", once per module named on the line.
3. **A list of this tier's modules.** Link [Every module](../modules/start.md#every-module) and its map, which
   `tests/cross-cutting/module-map.spec.ts` checks against the disk. Never write the names or a count by hand.
4. **A table a tier fills on its own** (the module table in `docs/modules/start.md`) may differ per tier. A passage true on one tier only stays that tier's own text, in its own table.
