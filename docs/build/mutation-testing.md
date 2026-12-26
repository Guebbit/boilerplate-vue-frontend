---
type: reference
audience: [developer]
---

# Mutation Testing

Every other layer on this site answers "does the code do the right thing?" This one answers a different question: **do the _tests_ actually notice when it doesn't?** Line coverage can be satisfied by executing a line without asserting anything about its result; mutation testing can't — it edits the source thousands of times (`>` to `>=`, `&&` to `||`, a function body emptied out) and reports every edit the suite failed to catch. A **surviving mutant** is a bug the tests are structurally blind to.

## Which file is what {#which-file-is-what}

Three files matter. One is the source; the other two are made from it.

| File                               | What it is                                                                                      | Tracked | Made by                                |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- | ------- | -------------------------------------- |
| `stryker.config.json`              | The settings: what to mutate, which tests run, where the results go                             | yes     | a person                               |
| `reports/mutation/mutation.json`   | **The source.** Every mutant, its status, and per test which mutants it ran and which it caught | no      | a run, or `npm run test:mutation:pull` |
| `mutation-baseline.json`           | One score per file, nothing else: the bar a file must not drop below                            | yes     | recorded from `mutation.json`          |
| `reports/mutation/index.html`      | A viewer: `mutation.json` drawn as a page. Disposable                                           | no      | drawn from `mutation.json`             |
| `reports/stryker-incremental.json` | A cache, so the next local run skips unchanged mutants. Speed only — never read as a result     | no      | Stryker                                |

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 40, 'rankSpacing': 50}}}%%
flowchart LR
    GH["monthly sweep (GitHub)<br/><i>mutation-report artifact</i>"] -->|npm run test:mutation:pull| J
    Full["npm run test:mutation<br/><i>every file</i>"] -->|replaces it| J
    Part["npm run test:mutation<br/>-- --mutate &lt;file&gt;"] -->|laid over it| J
    J["mutation.json<br/><b>the source</b>"] --> H["index.html<br/><i>viewer</i>"]
    J -->|recorded| B["mutation-baseline.json<br/><i>committed scores</i>"]

    classDef src fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef run fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef out fill:#dcfce7,stroke:#16a34a,color:#111827;
    class J src;
    class GH,Full,Part run;
    class H,B out;
```

A partial run, `--mutate <file>`, is laid over the report already on disk (`overlayReport` in `scripts/mutation/ci/merge.ts`):
that file takes the new result, every other file keeps the one that was there. A full run replaces
the report.

::: warning When GitHub runs your mutations
After a partial run, the report on disk is no longer the sweep's. It is a mix:

- **the files you mutated** — this run, on your machine, against your uncommitted or unpushed code
- **every other file** — the sweep, as pulled, against the code `main` had that day

`mutation-baseline.json` is not touched by a run. So:

- **Pull first, then run.** `npm run test:mutation:pull` before a partial run, or the mix is laid
  over an older report, or over nothing.
- **Never record a baseline from the mix.** `npm run test:mutation:baseline` after a partial run
  records your machine's numbers for those files. The baseline comes from the sweep, through the
  pull.
- **To get the sweep back**, pull again. It replaces the mix.
  :::

## Glossary

Read this first. The rest of the page uses these words precisely, and several of them mean something narrower than they sound.

| Term                   | What it means here                                                                                                                                                                                                                                                                                                                                  |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Mutant**             | One deliberate edit to one place in the source. `a > b` becomes `a >= b`. Stryker makes thousands, one at a time. See [What a mutant actually is](#what-a-mutant-actually-is).                                                                                                                                                                      |
| **Killed**             | At least one test failed when the mutant was active. Good — the suite noticed.                                                                                                                                                                                                                                                                      |
| **Survived**           | Every test still passed with broken code. **This is the finding.** It means no assertion anywhere depends on that behaviour.                                                                                                                                                                                                                        |
| **No coverage**        | No test executes that code at all, so Stryker doesn't even run anything — it reports the mutant immediately. Different from "survived": survived means tested-but-not-asserted, no-coverage means not-tested. **Costs nothing**, which is why untested files are cheap to keep in scope.                                                            |
| **Timeout**            | The mutant made the suite hang (a mutated loop condition, typically). Counted as **killed** — the suite did notice, just expensively.                                                                                                                                                                                                               |
| **Mutation score**     | Killed ÷ (all viable mutants). Reported twice: over _everything_, and over _covered code only_. The gap between the two is the size of the untested surface.                                                                                                                                                                                        |
| **`break` threshold**  | The score below which the run fails. A backstop for "has this collapsed", not a target.                                                                                                                                                                                                                                                             |
| **Baseline / ratchet** | `mutation-baseline.json` records what **each file** scored. Improvements are written back, regressions fail. See [The per-file ratchet](#the-per-file-ratchet).                                                                                                                                                                                     |
| **Diff run**           | `mutation-diff`, a GitHub Actions job on every pull request: it re-measures only the files the branch changed and is graded by the per-file ratchet. See [The pull-request diff](#the-pull-request-diff).                                                                                                                                           |
| **Concurrency**        | How many mutants Stryker tests **in parallel**. Each one is a separate OS process running a full test runner _and its own jsdom environment_, so the limit is memory as much as CPU cores.                                                                                                                                                          |
| **`coverageAnalysis`** | Set to `perTest`: Stryker first records which tests touch which code, then runs **only the covering tests** for each mutant instead of the whole suite. This is the main reason a run is minutes and not days — except for static mutants, below.                                                                                                   |
| **Static mutant**      | A mutant in code that runs when the file is **imported**, not when a test calls it — a `new Schema({...})`, a repository built at module scope, a config object. See [Why a run is slow](./mutation-testing-speed.md#why-a-run-is-slow-—-static-mutants); it is the single biggest cost in this repo.                                               |
| **Incremental**        | Stryker remembers per-mutant results in a local file (`reports/stryker-incremental.json`, gitignored — a cache nothing automated reads), so the next local run only re-mutates what changed. **Enabled**; the GitHub runs start on a fresh runner with no cache. See [Incremental mode](./mutation-testing-speed.md#incremental-mode-—-what-it-is). |

## What a mutant actually is

A mutant is **one small, deliberate edit to the source**. Stryker makes it, runs the tests, and puts the code back.

| Mutant                      | What it asks                                    |
| --------------------------- | ----------------------------------------------- |
| `a <= 1` becomes `a < 1`    | Does any test pin the exact boundary?           |
| `x && y` becomes `x \|\| y` | Does anything depend on this being **and**?     |
| a function body emptied     | Does anything notice the function does nothing? |

Each mutant runs on its own. A test fails: **killed**. Every test passes: **survived**, meaning that exact change is invisible to the suite.

```mermaid
flowchart LR
    Orig["original source"] --> Edit["Stryker edits it"]
    Edit --> Which{"which tests cover this line?"}
    Which -->|none| Free["no coverage: nothing executed"]
    Which -->|some| Only["run only those tests (perTest)"]
    Only --> Result{"did one fail?"}
    Result -->|yes| K["KILLED"]
    Result -->|no| S["SURVIVED: the finding"]
```

The source on disk is never left mutated: Stryker works in a throwaway copy.

## Tools

| Tool                                   | Role                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------- |
| [Stryker](https://stryker-mutator.io/) | Generates mutants, re-runs the suite once per mutant, scores what survived |
| `@stryker-mutator/vitest-runner`       | Drives Vitest as the test runner, via `vitest.config.mutation.ts`          |

## Architecture

Stryker generates the mutants and drives Vitest through `@stryker-mutator/vitest-runner`. `stryker.config.json` holds `coverageAnalysis: "perTest"` (run only the covering tests per mutant) and the `mutate` list. Results land in `reports/mutation/mutation.json`; see [Which file is what](#which-file-is-what).

## Why the e2e suite is not mutated

Stryker drives **Vitest only** (`vitest.config.mutation.ts`). The Cypress e2e suite is not part of a mutation run and cannot be: it needs a dev server and a browser, so a single mutant would cost minutes rather than milliseconds.

That is why `.vue` files are not in `mutate` yet either — see [Scope](#scope-—-what-is-mutated).

## What to be wary of — per-file setup costs

Mutation testing multiplies whatever the suite does on setup by the mutant count. A cost that is
invisible at `npm run test:unit` becomes the whole run here.

The paired backend measured this the hard way: a `beforeAll` that started an in-memory MongoDB ran
once per test FILE, which is 33 servers per pass — fine for one run, and 33 × 6042 mutants under
Stryker. The buffers accumulated until the worker was killed and restarted every 15–25 seconds, and
the run stopped converging entirely.

Nothing here starts a server, so this repo's exposure is smaller — but the rule is the same:
**anything in a `beforeAll` is paid once per file per mutant.** Before adding a fixture build, a
seeded database, or anything else there, ask what it costs multiplied by the mutant count, and
prefer one shared instance with per-file isolation over one instance per file.

**How to spot it:** run the suite outside Stryker first (`npm run test:unit`). If it is fast and
light there but heavy under mutation, the difference is setup being repeated, not your tests being
slow.

## The GitHub runs {#the-github-runs}

`mutation.yml` holds two runs: the diff of a pull request and a monthly sweep, which is split into shards
that each fit a runner.

| Run                    | Measures                                                            | When                                                                       |
| ---------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Diff** (the PR gate) | The source files the branch changed, graded by the per-file ratchet | Every pull request, `mutation-diff`, [below](#the-pull-request-diff)       |
| **Sweep**              | Every mutable file                                                  | Monthly, 03:07 UTC: empty on the 1st, core on the 4th, the shop on the 9th |

The backend sweeps the same days at 00:07. A schedule only runs on the default branch, so core's sweep is a second
cron in the same file that checks out `core` (only where `vars.SCHEDULE_CORE` is `true`); its report is the
artifact `mutation-report-core`, which is what tells the two apart. A dispatch is a sweep; tick `check-only` to
run just the preflight.

```mermaid
flowchart LR
    P["prepare<br/>pull previous report<br/>select every mutable file"] --> F["preflight<br/>--dryRunOnly"] -->|check-only| Y[done]
    F --> W["wave-1..8<br/>(mutation-wave.yml)"] --> M["merge<br/>shards + carry-over<br/>sha, incomplete.json"]
    M --> A["artifact mutation-report<br/>(core: mutation-report-core)"] -->|next sweep| P
    A -->|npm run test:mutation:pull| B[mutation-baseline.json]
```

- **Preflight.** The initial test run of the mutable file most specs import, with `--dryRunOnly`. A run
  that cannot start (or a slice plugin that does not load) fails here in minutes. Tick `check-only` to run
  only this.
- **The handoff.** `merge` writes `sha` (the commit every wave tested) and `reports/mutation/incomplete.json` next to
  `mutation.json`, `index.html` and `reports/mutation/summary.md`. `npm run test:mutation:pull` takes
  `mutation.json` and `index.html`; `npm run test:mutation:pull -- --core` takes core's sweep, from a `core` checkout, so the
  record lands in core's baseline.
- **Waves.** Up to eight, `mutation-wave.yml`: a shard out of time comes back split smaller, one that
  crashed comes back once. Shards run `--concurrency 3`, stop at 330 minutes (job limit 355), six at a
  time. The planner is the backend's, with `SHARD_LINES` 600 instead of 200 (assumed ~7 s a line, as in
  `waves.ts`); see the backend's `boilerplate-node-backend/docs/build/mutation-testing-sweeps.md#the-github-sweep` for the
  design.
- **Carry-over.** `carryOver` keeps the previous report's files that no finished shard covered, drops
  covered ones (even if they now have no mutants) and ones that left the scope, and the shards are laid
  over the result, so the report stays whole. An incomplete file keeps its last result, is named in
  `reports/mutation/summary.md` and `reports/mutation/incomplete.json`, and turns the run red.
- **The first sweep of a branch** has no previous report and starts from scratch (a notice, not a failure).
  Reports expire after 90 days; the monthly sweep keeps the artifact fresh.
- **Runner slots.** The sweeps of a pair fall on the same days and queue for runners; nothing fails.

### The pull-request diff {#the-pull-request-diff}

`mutation-diff` is the only job that runs on a pull request, and it gates on purpose: it is scoped to the files
the branch touched, which is a different bargain from the sweep. `npm run test:mutation:diff` (`scripts/mutation/run-diff.ts`)
takes the files changed since the merge base with the target branch, keeps those inside the mutate scope, runs
`test:mutation` on them, then grades with `check-baseline.ts --diff`.

- It fails only on the per-file ratchet: a file scoring below what `mutation-baseline.json` records for it. Not on
  `thresholds.break`, a percentage over whatever happens to be in the diff, so pre-existing weakness and an
  equivalent mutant cannot fail a pull request: only a drop the branch introduced does.
- A file the baseline has not seen passes; the next sweep records it.
- Stryker's own exit code is ignored (it is that threshold). A run that wrote no report, an out-of-memory abort or
  a crash, fails.
- A test-only change measures nothing here: it waits for the next sweep.
- Locally: `npm run test:mutation:diff -- --base=origin/main`. The diff run never records a baseline.

## Why the sweep never gates a PR

A sweep re-executes the unit suite once per mutant. `.github/workflows/mutation.yml` is a separate workflow from `ci.yml`: a **monthly sweep** (`cron: '7 3 1 * *'` on empty, `'7 3 4 * *'` for core, the 9th on the shop), plus manual dispatch, and the diff job on pull requests. Kept structurally separate rather than folded into `ci.yml` behind a conditional: a separate file can't make the sweep a PR gate by accident.

## The sweep holds no write access {#the-sweep-holds-no-write-access}

The GitHub runs install packages, and an install script of any package in the tree runs with whatever
token the job holds. A token that can push to `main`, next to hundreds of packages' install
scripts, is the supply-chain shape GitHub's own hardening guide warns against
([GitHub Security Lab](https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/)).

So every job is `contents: read`, every checkout sets `persist-credentials: false`, and the sweep
leaves as the `mutation-report` artifact (kept 90 days; core's is `mutation-report-core`): `mutation.json`, `index.html`, `reports/mutation/summary.md`, `sha` and `reports/mutation/incomplete.json`.
The one job that downloads the previous report, `prepare`, also holds `actions: read`, so it installs with `--ignore-scripts`.
Bringing it home is one command and a commit. The pull puts both in `reports/mutation/` and
records `mutation-baseline.json` from the report — the same `--update` the job would run:

```bash
npm run test:mutation:pull   # newest unexpired report from a run on our own main; needs `gh auth login`
git diff mutation-baseline.json
```

## A red night tells someone

`mutation-notify` in `mutation.yml` opens one issue, labelled `ci-red:mutation:<branch>`, when a scheduled run fails or is cancelled by a job's timeout, and the next green run closes it ([how](./live-e2e.md#a-red-nightly-tells-someone)). The issue names the run and the failed jobs. `dryRunTimeoutMinutes` is 20 in `stryker.config.json`: Stryker's default of 5 minutes kills the initial test run on a runner before any mutant is tried.

## Concurrency

`stryker.config.json`'s `concurrency` is only the **fallback** for a bare `npx stryker run`. `npm run test:mutation` goes through `scripts/mutation/run-tests.ts`, which reads `STRYKER_CONCURRENCY` from `.env` and passes it as `--concurrency` — and an explicit CLI flag always wins over the value in the file. The number is a property of the machine, not the project, which is why it lives in `.env` rather than the committed config.

## Scope — what is mutated

What is mutated is the `mutate` list in `stryker.config.json`: `src/i18n`, `src/infrastructure`, `src/app`, `src/kernel`, `src/modules/*` (barrels and module tests excluded) and `src/ui/dialog.ts`. `.vue` files are not in it yet.

### Its relationship to the test scopes

`tests/cross-cutting/mutate-scope.spec.ts` fails if a `mutate` pattern matches no file, so a moved or renamed directory cannot silently stop being measured. Coverage is not measured anywhere: a line no test ran is a `NoCoverage` mutant in this report, per line.

**`.vue` files are deliberately still out**, and for a reason about the _tool_ rather than about the tests. Stryker _can_ mutate a single-file component — it maps the file to the HTML parser and mutates the `<script>` block — but it does **not** mutate template expressions. An SFC in scope would therefore report a score implying template coverage nobody has, and a misleading number is worse than an absent one. It is sequenced after component tests exist.

### Reading a 0%, and why it is kept

Everything else stays in scope, including code no test currently reaches. That is what made the telemetry surface a single legible finding rather than diffuse neglect: it once carried **187 of the 233 no-coverage mutants** — `infrastructure/observability/store.ts` alone accounting for 123, with `useRealtimeObservability` (37) and `useAdminObservability` (27) behind it — and the gap between the run's total and covered scores was the finding, not a rounding error.

The store now has a suite (`tests/unit/infrastructure/observability.spec.ts`, and one beside each composable a module owns), so those numbers are historical; read the next full run's instead. `initFaro` stays uncovered on purpose — it dynamically imports two Grafana SDKs and hands them a real browser, so a test would either load both into jsdom or mock them until it asserted only the shape of the mock.

**Read the two scores together.** Far apart means "write tests that reach the code"; close together means "sharpen the tests that already run it".

The three outcomes are different findings, and the columns keep them apart:

| Outcome         | What happened                                 | What to do                                 |
| --------------- | --------------------------------------------- | ------------------------------------------ |
| **Killed**      | a test ran it and an assertion depended on it | nothing                                    |
| **Survived**    | a test ran it and nothing noticed             | sharpen the assertion                      |
| **No coverage** | nothing ran it                                | write a test, or accept the runner's reach |

## The per-file ratchet

Stryker's own thresholds are **global** — `high`, `low`, `break`, and nothing else. That is a pooling failure: a strong file carries a weak one, and the number that passes is an average nobody can act on. It gets worse as `mutate` widens, not better.

So `mutation-baseline.json` records a score **per file**, and `scripts/mutation/check-baseline.ts` compares each run against it. It holds one entry per mutated file:

- a file that drops below its recorded score **fails**;
- a file that improves has its baseline **rewritten upward**, locking the gain in;
- with no baseline file at all, a plain check records nothing and exits 0; only `--update` writes the first one, so a one-file run never becomes the ratchet;
- a new file is recorded at whatever it first measures, **including `0`** — an honest zero in a diff beats a zero dissolved into a mean.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 45, 'rankSpacing': 50}}}%%
flowchart LR
    New["this run:\ncart.ts 91%"] --> Cmp{"vs baseline\ncart.ts 85%"}
    Cmp -->|"higher"| Up["baseline := 91%\ngain locked in"]
    Cmp -->|"same (±1)"| Hold["held"]
    Cmp -->|"lower"| Fail["FAIL, naming the file\nbaseline stays at 85%"]

    classDef proc fill:#ddd6fe,stroke:#7c3aed,color:#111827;
    classDef good fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111827;
    class New,Cmp proc;
    class Up,Hold good;
    class Fail bad;
```

A regression **cannot be laundered**: running with `--update` on a regressed file keeps the higher value _and_ still exits non-zero.

**Do not re-record a lower floor.** The only honest reasons for a floor to fall are that the code was deleted or the scope changed, and then the commit should say which. Re-recording anything else is how the ratchet becomes decoration — and the ratchet is the only instrument here that catches a single file getting worse, because `break` pools everything into an average.

A worked example of it doing its job: four files regressed while the mutation run was broken and nobody was measuring (two module stores, a module store and `app/router/index.ts`). The ratchet kept the old floors, recorded the newly-seen files, and exited 1 rather than absorbing the drop. Tests were then written against the specific survivors, and all four now sit **above** their original floors.

A one-point tolerance absorbs the timeout/survivor race (whether a hanging mutant is recorded as a timeout or a survivor depends on machine load), not genuine weakening.

## Thresholds — measured, not invented

`high` and `low` only colour the report. `break` is the one that fails a run, and it comes from a real measurement or it is not set at all. It is **60**, set below the last full run's **69.25% total / 78.39% covered**, so it answers "has something collapsed" rather than "did the number move" — the per-file ratchet is the gate that does the real work.

After that the rule is: raise `break` when a score **sustains** a higher band; never lower it to make a run pass. The single sanctioned exception is a change to `mutate` — which changes the population, so old and new numbers are not measurements of the same thing — re-recorded in the same commit with both numbers and the reason.

## File map

| Path                                               | Contents                                                                                               |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `stryker.config.json`                              | Scope (`mutate`), the Vitest runner config, thresholds, concurrency fallback, reporters                |
| `scripts/mutation/run-tests.ts`                    | Entry point for `npm run test:mutation`; reads `STRYKER_CONCURRENCY` from `.env`                       |
| `mutation-baseline.json`                           | Per-file scores. Committed. The ratchet's memory. Absent until recorded with `--update`.               |
| `scripts/mutation/baseline.ts`                     | Ratchet logic — scoring, comparison, the "never lower" rule                                            |
| `scripts/mutation/check-baseline.ts`               | CLI for the two commands below                                                                         |
| `scripts/mutation/pull-report.ts`                  | `npm run test:mutation:pull` — the newest sweep's report, the baseline recorded from it                |
| `scripts/mutation/run-diff.ts`                     | `npm run test:mutation:diff` — the files a branch changed, mutated, graded with `--diff`               |
| `scripts/mutation/ci/merge.ts`                     | Shards merged, a partial run laid over the report on disk, its page redrawn, `carryOver`               |
| `scripts/mutation/ci/{waves,slice-ignorer,cli}.ts` | The GitHub sweep: wave planner, slice plugin, command line                                             |
| `scripts/mutation/mutate-scope.ts`                 | The mutate scope read off `stryker.config.json`, with line counts                                      |
| `scripts/testing/github-artifacts.ts`              | Which uploaded artifact that is: the newest unexpired one from a run on our own `main`, never a fork's |
| `scripts/testing/pull-artifact.ts`                 | The `gh` calls behind it, shared with the Lighthouse baseline pull                                     |
| `.github/workflows/mutation.yml`                   | The monthly sweeps + dispatch, read-only, and the pull-request diff                                    |
| `.github/workflows/mutation-wave.yml`              | One wave: plan, then a matrix of shards                                                                |
| `reports/mutation/index.html`                      | Human-readable report, drawn from `mutation.json`                                                      |
| `reports/mutation/mutation.json`                   | The source: every mutant, per-test results — [which file is what](#which-file-is-what)                 |

## Commands

| Command                                    | Effect                                                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run test:mutation`                    | Full run — slow, meant for before a refactor, never mid-PR                                                                                       |
| `npm run test:mutation -- --mutate <file>` | One file, laid over the report on disk — see the warning in [which file is what](#which-file-is-what)                                            |
| `npm run test:mutation:check`              | Compare the last run against the per-file baseline. Fails naming what regressed.                                                                 |
| `npm run test:mutation:baseline`           | Record the last run (improvements only). Use when `mutate` changed, and say why.                                                                 |
| `npm run test:mutation:pull`               | Download the newest sweep's report into `reports/mutation/` and record the baseline from it (`-- --core`: core's). Review the diff, then commit. |
| `npm run test:mutation:diff`               | The files this branch changed, mutated and graded against the baseline: what the pull-request job runs                                           |

## Related pages

- [Why this repo does not hit the backend's OOM loop](./mutation-testing-speed.md)
- [Testing](./testing-and-docs.md) — suite overview
- [Unit Testing](./unit-testing.md) — the layer being mutated
- [Testing and Docs](./testing-and-docs.md) — where mutation sits among the other suites
