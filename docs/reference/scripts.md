---
type: reference
audience: [developer]
---

# Scripts & Hooks

`scripts/` is the repo's own tooling: every file here is the implementation behind an `npm run`
entry, and none of it ships in the bundle. `.husky/` holds the git hooks.

Every script's user-facing name and when to run it is on
[Package Scripts](./package-scripts.md). This page says what each _file_ is.

Several of these have a **counterpart in the backend**, and each one says in its header what still
matches and what doesn't: `contracts/generate-asyncapi-types.ts` and `testing/report-results.ts`
started byte-identical and share their core machinery still, but each has since picked up its own
repo-specific differences; everything under `pairing/` and `mutation/` was never meant to match
byte for byte, only in shape. Nothing enforces any of it — `diff` is the tool, and changing one copy
without the other is how the two repos drift.

## How these are organised

**The folder says the subject. The filename says the action.** One folder per problem this repo has
tooling for, so `ls scripts/` reads as a list of problems rather than a list of verbs.

```
scripts/
├── contracts/   the types generated off the contract this repo receives
├── pairing/     keeping this repo and the paired backend in step
├── demo/        booting the paired backend's demo profile from here
├── e2e/         the Cypress shard runner, its balancer and the spec globs
├── mutation/    the Stryker run and the per-file ratchet
├── lighthouse/  the lab-performance run, its judgement and its baseline
├── testing/     everything else that reads a test suite
└── audit/       AI audit prompts, each with the scripts it runs
```

The folder's word is not repeated in the filename: `scripts/mutation/run-tests.ts`, not
`run-tests.ts`. Deliberately NOT aligned with the `npm run` namespaces — those group by
_when you run a thing_, these group by _what it is about_.

The backend carries the same folders, minus `e2e/` and plus a `docs/`, so a mirrored file sits at
the same path in both checkouts.

## How these are named

| Prefix      | The file                                                                       |
| ----------- | ------------------------------------------------------------------------------ |
| `check-`    | verifies and writes nothing — the exit code is the whole answer                |
| `generate-` | produces an artifact, committed or not — `.gitignore` is where that is decided |
| `run-`      | starts a process or drives a tool                                              |
| `report-`   | turns machine output into a human summary, and never fails                     |
| `sync-`     | writes into the paired repo                                                    |
| _(no verb)_ | a library — imported by the above, never invoked                               |

**An executable carries a shebang and leads with a verb. A library carries neither.** Both halves,
so the split is greppable rather than a naming habit: `head -1` says which a file is.

The same words are used in `boilerplate-node-backend`, and in `boilerplate-php-laravel-backend`,
whose Artisan command classes are the StudlyCase spelling of these names. Abbreviations are a lint error
(`unicorn/name-replacements` checks filenames too), so write `directory`, not `dir`.

---

## Cross-repo pairing — `scripts/pairing/` and `scripts/contracts/`

| File                                           | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Read next                                          |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `scripts/pairing/paired-backend-path.ts`       | Where the paired backend is expected to be — a sibling checkout by default, overridable by environment. The mirror of `boilerplate-node-backend/scripts/pairing/paired-frontend-path.ts`, pointed the other way.                                                                                                                                                                                                                                                                    | [Package Scripts](./package-scripts.md)            |
| `scripts/pairing/spec-identity.ts`             | The cross-repo check itself: which files must be identical in both repos, which side owns each, and the comparison. Same list and same comparison as the backend's copy; `THIS_REPO` differs, and this side adds the `fingerprint` the twin backends need.                                                                                                                                                                                                                          | [Contracts](./contracts.md)                        |
| `scripts/pairing/check-spec-identity.ts`       | Its CLI, one step of `npm run check:pairing`. Degrades to a warning when the sibling is not on disk, because a half-cloned pair should still be able to commit, and is fatal under `CI` where a missing sibling means a misconfigured workflow.                                                                                                                                                                                                                                     | [Contracts](./contracts.md)                        |
| `scripts/contracts/generate-asyncapi-types.ts` | Generates `contracts/asyncapi.generated.ts` from `asyncapi.yaml`. **Started byte-identical with the backend's copy**, and the two still share the input format and the channel/message-naming machinery — change either half in one repo and copy it to the other, or they drift. What now differs beyond the input: this copy also emits the inlined-JSON-Schema map `create-sse-client.ts` validates SSE frames against, and each repo's own caller decides where `--out` writes. | [AsyncAPI Workflow](../build/asyncapi-workflow.md) |

## Running the real backend — `scripts/demo/`

| File                                | What it is                                                                                                                                                                                                                 | Read next                                |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `scripts/demo/run-backend.ts`       | Boots the paired backend's demo profile from this repo, resolving the sibling checkout the same way the identity check does. What makes `npm run dev` and the e2e suite talk to a real API instead of a hand-written mock. | [Demo profile](../build/demo-profile.md) |
| `scripts/demo/scratch-directory.ts` | A disk-backed `TMPDIR` for every backend this repo spawns, removed however the run ends — otherwise a killed `mongodb-memory-server` leaves ~200 MB in tmpfs each time.                                                    | [Live E2E](../build/live-e2e.md)         |

## End-to-end — `scripts/e2e/`

| File                                | What it is                                                                                                                                                                         | Read next                                                                         |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `scripts/e2e/run-shards.ts`         | Runs the Cypress specs in parallel shards against one preview server, each shard with its own backend. The reason a full e2e pass is minutes rather than tens of them.             | [Live E2E](../build/live-e2e.md)                                                  |
| `scripts/e2e/shard-balancer.ts`     | The pure half of the runner: the measured-duration table and the LPT bin-packing that assigns specs to shards. Split out so the algorithm can be unit tested.                      | [Live E2E](../build/live-e2e.md)                                                  |
| `scripts/e2e/shard-process.ts`      | Spawns one shard under a no-progress watchdog: silence past the window kills the whole process group.                                                                              | [Live E2E](../build/live-e2e.md#the-shard-watchdog)                               |
| `scripts/e2e/shard-verdict.ts`      | The pure verdict of a shard: exit code, signal, hang and finished-spec count. Exit 0 with missing specs fails.                                                                     | [Live E2E](../build/live-e2e.md#the-shard-watchdog)                               |
| `scripts/e2e/spec-durations.ts`     | Records each spec's measured seconds and resolves the weight the balancer uses: local recording, committed median (per session mode), table, then the mean.                        | [Live E2E](../build/live-e2e.md#shard-weights)                                    |
| `scripts/e2e/write-spec-seconds.ts` | Refreshes one session mode's table of the committed `spec-seconds.json` from a durations report; behind `npm run e2e:spec-seconds`.                                                | [Live E2E](../build/live-e2e.md#shard-weights)                                    |
| `scripts/e2e/viewports.ts`          | The layout matrix: the device sizes (and whether each is a touch device) every browser suite lays the app out at. Pure data, so Node tools import it too.                          | [Visual Regression](../build/visual-regression.md)                                |
| `scripts/e2e/browser-launch.ts`     | The pure half of the one `before:browser:launch` handler: the headless window that holds the whole matrix, and the pointer a headless Chromium reports.                            | [Visual Regression](../build/visual-regression-determinism.md#the-browser-window) |
| `scripts/e2e/touch-findings.ts`     | The pure half of the touch scan: four rules over plain probe records, grouped, with the kinds that fail a test. Unit tested with no DOM.                                           | [Touch Testing](../build/touch-testing.md)                                        |
| `scripts/e2e/layout-findings.ts`    | The pure half of the layout checks: what a finding is, which block, how a case accepts one with a reason, the failure message, the text-mode stylesheets. Unit tested with no DOM. | [Layout Sweep](../build/layout-sweep.md)                                          |
| `scripts/e2e/shot-size.ts`          | The guard that refuses a screenshot whose size is not the page's viewport (a clamped window, a double pixel ratio).                                                                | [Visual Regression](../build/visual-regression-determinism.md#the-browser-window) |
| `scripts/e2e/cypress-spec-globs.ts` | Where the Cypress specs live, as the one definition `cypress.config.ts`, `eslint.config.ts` and the shard runner all read.                                                         | [Package Scripts](./package-scripts.md)                                           |

## Mutation testing — `scripts/mutation/`

All three have a backend counterpart of the same shape. None is byte-identical: the backend runs a
second, deeper scope that this repo has no equivalent for.

| File                                 | What it is                                                                                                                                                          | Read next                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `scripts/mutation/run-tests.ts`      | Runs Stryker — `npm run test:mutation`. A wrapper rather than a bare invocation, so machine-specific settings come from `.env` and an explicit CLI flag still wins. | [Mutation Testing](../build/mutation-testing.md)                                 |
| `scripts/mutation/baseline.ts`       | The per-file ratchet: the recorded score for each file, and the comparison that fails when one drops. Nothing here ever lowers a baseline on its own.               | [Mutation Testing](../build/mutation-testing.md)                                 |
| `scripts/mutation/check-baseline.ts` | Its CLI — compare, or record a new floor with `--update`.                                                                                                           | [Mutation Testing](../build/mutation-testing.md)                                 |
| `scripts/mutation/pull-report.ts`    | `npm run test:mutation:pull` — the newest sweep's report into `reports/mutation/`, and the baseline recorded from it.                                               | [Mutation Testing](../build/mutation-testing.md#the-sweep-holds-no-write-access) |
| `scripts/mutation/ci/merge.ts`       | Merges shard reports, lays a partial run (`--mutate <file>`) over the report on disk so it stays whole, and carries the previous report over.                       | [Mutation Testing](../build/mutation-testing.md#which-file-is-what)              |
| `scripts/mutation/ci/*.ts`           | The GitHub runs: wave planner, slice plugin and the command line `mutation.yml` calls.                                                                              | [Mutation Testing](../build/mutation-testing.md#the-github-runs)                 |
| `scripts/mutation/mutate-scope.ts`   | The mutate scope read off `stryker.config.json`, with line counts.                                                                                                  | [Mutation Testing](../build/mutation-testing.md#the-github-runs)                 |

## Lab performance — `scripts/lighthouse/`

| File                                                        | What it is                                                                                                      | Read next                                                        |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `scripts/lighthouse/build.ts`                               | The audit build: `vite build` into `dist-lighthouse`, then every container-start generator run into it.         | [Lighthouse](../build/lighthouse.md)                             |
| `scripts/lighthouse/audit-environment.ts`                   | The environment that build gets (every URL loopback) and which generators it runs.                              | [Lighthouse](../build/lighthouse.md)                             |
| `scripts/lighthouse/analytics-sink.ts`                      | A local 204 server standing in for Faro and Umami, so the audit shows the consent banner and sends nothing out. | [Lighthouse](../build/lighthouse.md#no-byte-leaves-the-machine)  |
| `scripts/lighthouse/chrome.ts`                              | Launches Chrome with the egress lock and attaches Puppeteer.                                                    | [Lighthouse](../build/lighthouse.md#no-byte-leaves-the-machine)  |
| `scripts/lighthouse/settings.ts`                            | The Lighthouse flags: the phone profile, the categories, error reporting off.                                   | [Lighthouse](../build/lighthouse.md#the-phone-profile)           |
| `scripts/lighthouse/route.ts`                               | Fills `{subject:x}` in a case's route from the backend's published ids.                                         | [Lighthouse](../build/lighthouse.md#cases-live-with-modules)     |
| `scripts/lighthouse/collect.ts`                             | Drives every case: sign in, prepare, then N Lighthouse runs.                                                    | [Lighthouse](../build/lighthouse.md#signed-in-routes)            |
| `scripts/lighthouse/evaluate.ts`                            | Pure: medians, the hard set, the warnings. Exit code logic lives in `run.ts`.                                   | [Lighthouse](../build/lighthouse.md#what-gates-and-what-reports) |
| `scripts/lighthouse/summary.ts`                             | Renders the Markdown summary.                                                                                   | [Lighthouse](../build/lighthouse.md#reading-the-report)          |
| `scripts/lighthouse/run.ts`                                 | `npm run test:lighthouse`'s runner.                                                                             | [Lighthouse](../build/lighthouse.md#running-it)                  |
| `scripts/lighthouse/baseline.ts`                            | The timing baseline's shape and its only-improves ratchet.                                                      | [Lighthouse](../build/lighthouse.md#baseline-and-ratchet)        |
| `scripts/lighthouse/update-baseline.ts`, `pull-baseline.ts` | `npm run test:lighthouse:baseline` and `:pull`.                                                                 | [Lighthouse](../build/lighthouse.md#baseline-and-ratchet)        |

## Testing — `scripts/testing/`

| File                                  | What it is                                                                                                              | Read next                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `scripts/testing/report-results.ts`   | Turns a runner's JSON report into which **module** a failure belongs to and where the time went.                        | [Testing (overview)](../build/testing-and-docs.md)                               |
| `scripts/testing/github-artifacts.ts` | Which uploaded artifact a `pull-*` script takes: the newest unexpired one from a run on our own `main`, never a fork's. | [Mutation Testing](../build/mutation-testing.md#the-sweep-holds-no-write-access) |
| `scripts/testing/pull-artifact.ts`    | The `gh` calls behind the mutation report and Lighthouse baseline pulls.                                                | [Mutation Testing](../build/mutation-testing.md#the-sweep-holds-no-write-access) |

## AI audits — `scripts/audit/`

One folder per audit, in the [Agent Skills](https://agentskills.io) layout: a `SKILL.md` an AI reads
and follows, and a `scripts/` folder for anything it runs.

| File                       | What it is                                                                                   | Read next                              |
| -------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------- |
| `scripts/audit/*/SKILL.md` | The audit prompts. Each is registered with Claude Code by a pointer under `.claude/skills/`. | [AI Auditing](../build/ai-auditing.md) |

The design review keeps its programs in `scripts/audit/design-manual/scripts/`:

| File                                                    | What it is                                                                                                                                        | Read next                                                             |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `scripts/audit/design-manual/scripts/stitch.ts`         | Pure: the stitcher that lays viewport shots onto one tall page, and the tile cutter with its size limits.                                         | [AI Auditing](../build/ai-auditing.md)                                |
| `scripts/audit/design-manual/scripts/bands.ts`          | Pure and browser-safe: the scroll offsets of a capture, and which fixed elements are bands to cut from every piece.                               | [Design Review](../build/design-review.md#how-a-page-is-photographed) |
| `scripts/audit/design-manual/scripts/manifest.ts`       | The types of one capture run (what was shot, from which commit, at which sizes) and the merge of its parts.                                       | [AI Auditing](../build/ai-auditing.md)                                |
| `scripts/audit/design-manual/scripts/plan-batches.ts`   | Pure: splits a manifest into batches small enough for one reviewer. `plan.ts` is its CLI, `npm run audit:design:plan`.                            | [AI Auditing](../build/ai-auditing.md)                                |
| `scripts/audit/design-manual/scripts/check-report.ts`   | Pure: checks every tile and `file:line` a findings table cites. `check.ts` is its CLI, `npm run audit:design:check`.                              | [AI Auditing](../build/ai-auditing.md)                                |
| `scripts/audit/design-manual/scripts/capture-matrix.ts` | Pure: which shots a sweep case becomes (sizes, themes, locales), their stable ids, and the module a spec belongs to.                              | [Design Review](../build/design-review.md)#the-capture-matrix         |
| `scripts/audit/design-manual/scripts/capture-scope.ts`  | Pure: turns a typed scope (module, `shell`, path, `--diff`) into the sweep specs a capture runs.                                                  | [Design Review](../build/design-review.md)#running-it                 |
| `scripts/audit/design-manual/scripts/capture-task.ts`   | The Node tasks behind `cy.captureDesign()`: stitch a page's screenshots into tiles, and keep its manifest row.                                    | [Design Review](../build/design-review.md)#how-a-page-is-photographed |
| `scripts/audit/design-manual/scripts/capture.ts`        | The CLI: runs the sweeps in capture mode through `test:e2e:serial` and merges the rows into the capture manifest, `npm run audit:design:capture`. | [Design Review](../build/design-review.md)#running-it                 |

## Lint rules — `scripts/eslint/`

The design system's ESLint rules and the policy they read. How they fit together, and the commands:
[Design Lint](../build/design-lint.md).

| File                                               | What it is                                                                                                                                                                                              | Read next                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `scripts/design-policy.ts`                         | The knobs: severities, refused class patterns, ambiguous utilities, the phone strategy.                                                                                                                 | [Design Lint](../build/design-lint.md) |
| `scripts/eslint/index.ts`                          | The local rule plugin, one export per rule.                                                                                                                                                             | [Design Lint](../build/design-lint.md) |
| `scripts/eslint/design-config.ts`                  | The Tailwind rule blocks `eslint.config.ts` spreads in, with the app's own classes as the ignore list.                                                                                                  | [Design Lint](../build/design-lint.md) |
| `scripts/eslint/stylesheet-classes.ts`             | Reads the class names the app's stylesheets and SFC style blocks define.                                                                                                                                | [Design Lint](../build/design-lint.md) |
| `scripts/eslint/theme-token.ts`                    | `local/theme-token`: colours are theme names.                                                                                                                                                           | [Design Lint](../build/design-lint.md) |
| `scripts/eslint/mobile-strategy.ts`                | `local/mobile-strategy`: dialogs, data tables and `v-table` carry their phone strategy.                                                                                                                 | [Design Lint](../build/design-lint.md) |
| `scripts/eslint/no-hover-only.ts`                  | `local/no-hover-only`: nothing is reachable by hover or gesture alone.                                                                                                                                  | [Design Lint](../build/design-lint.md) |
| `scripts/eslint/comment-links.ts`                  | `local/comment-links`: a comment naming a `.ts` file names one git tracks (a `<placeholder>` path is skipped; paths resolve through `scripts/docs/repo-references.ts`, shared with `check-references`). | —                                      |
| `scripts/eslint/template-directive-description.ts` | `local/template-directive-description`: a template disable says why.                                                                                                                                    | [Design Lint](../build/design-lint.md) |

## Git hooks

| File                      | What it is                                                                                                                                                                                                                                                                           | Read next                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| `.husky/pre-commit`       | Runs the local gate before a commit is written.                                                                                                                                                                                                                                      | [Package Scripts](./package-scripts.md) |
| `.husky/pre-merge-commit` | Runs the same gate on a conflict-free merge, which git does not send through `pre-commit`. When the gate stages fixes it refuses, because they would miss the merge commit: `git commit --no-edit` concludes the merge with them, and a merge that needed fixes pays the gate twice. | [Package Scripts](./package-scripts.md) |
| `.husky/commit-msg`       | Runs commitlint, so every message is a conventional commit.                                                                                                                                                                                                                          | [Repository Root](./root.md)            |
| `.husky/.gitignore`       | Husky's own — keeps the wrappers it generates out of the repository.                                                                                                                                                                                                                 | —                                       |
