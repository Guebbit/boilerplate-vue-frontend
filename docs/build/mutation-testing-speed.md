---
type: concept
audience: [developer]
---

# Mutation testing: why a run is slow

Part of [Mutation Testing](./mutation-testing.md): static mutants, incremental mode and why this repo cannot hit the OOM loop.

## Why this repo does not hit the backend's OOM loop

The paired backend has a failure mode where a mutation run never finishes — workers grow until Node
kills them, restart having completed nothing, and the ETA climbs instead of falling. It is worth
knowing here for one reason: **this repo is immune by construction, not by luck, and the
property that makes it immune is easy to give away.**

The backend transforms TypeScript with **ts-jest**, which does two jobs — translate, and type-check.
Type-checking needs a TypeScript `LanguageService`, which caches a program in memory. Stryker calls
the runner repeatedly inside one process, every mutant gives a file new contents, and the cache
grows with each one.

Vitest transforms with **esbuild**, which only translates. It type-checks nothing, so it caches
nothing, and a mutant is just another file to strip types from. `vitest.config.ts` sets no
`typecheck` option, so there is nothing to switch off. Types are checked once, by `vue-tsc` inside
`npm run build`, which is where a type error is a build failure rather than a mutant.

**What would give it away:** enabling vitest's `typecheck` option, or introducing a transform plugin
that holds a cross-file program. If either ever lands, this page's claim stops being true, and the
symptom to look for is the one the backend documents — read `ELAPSED` on the worker processes, and
if the parent has been up for hours while its children are minutes old, they are being restarted.

The other half of that story is disk: the backend's runner starts an in-memory MongoDB per suite, so
a killed worker strands a data directory. Nothing here starts a server, so a killed run costs a
sandbox and nothing else — which is why `.stryker-tmp/` is absent between runs here and was 88 GB
there.

## Why a run is slow — static mutants

This is the thing worth understanding, because it explains an otherwise baffling number.

`coverageAnalysis: perTest` means Stryker normally runs only the handful of tests that touch the mutated line. But some mutants are **static** — they live in code that executes when the module is _imported_ rather than when a test calls it:

```ts
export const userSchema = new Schema({ ... });        // runs at import
export const userRepository = createBaseRepository(); // runs at import
```

Stryker cannot swap those in and out per test. It has to reload the whole environment — and so, from its planner:

```js
else {  // static, and ignoreStatic is off
    return this.createMutantRunPlan(mutant, {
        netTime: this.timeSpentAllTests,
        testFilter: this.globalTestFilter,   // ← every test in the suite
    });
}
```

Visually, the difference:

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 45, 'rankSpacing': 55}}}%%
flowchart TB
    subgraph Normal["NORMAL mutant — inside a function"]
        direction LR
        N1["mutate\nmodules/notes/store.ts"] --> N2["run 3 covering tests"] --> N3["~0.2s"]
    end
    subgraph Static["STATIC mutant — runs at import"]
        direction LR
        S1["mutate\nmodules/*/response-schemas.ts"] --> S2["reload everything,\nrun the WHOLE suite"] --> S3["seconds each"]
    end
    Normal --> Cost["a static mutant costs the whole suite,\na normal one costs its covering tests"]
    Static --> Cost

    classDef good fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111827;
    classDef out fill:#fef3c7,stroke:#d97706,color:#111827;
    class N1,N2,N3 good;
    class S1,S2,S3 bad;
    class Cost out;
```

**One static mutant runs the entire suite.** The static share is worth measuring rather than guessing, and the JSON reporter is what measures it: it labels each mutant `static`, so counting them per file names the handful that dominate a run's wall clock. Expect the concentration to sit in module-scope declarations — the response-schema lookup tables, the router's route array, each module's zod schemas.

No run has measured the current `mutate` scope yet, so there are no per-file numbers here to read. The first full run is what fills this in.

It also inflates timeouts, because the timeout is derived from how long the tests are expected to take:

```
timeout = timeoutFactor × netTime + timeoutMS + overhead
```

with `timeoutMS` at 20000 in `stryker.config.json`. For a static mutant `netTime` is the whole suite, so its timeout is far longer than a normal mutant's. Declarative module-scope code — lookup tables, zod schemas, route arrays — is idiomatic here, so the static surface is large by design.

### What can be done about it

| Option                                   | Effect                                                            | Status                                                      |
| ---------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------- |
| Raise `concurrency`                      | Near-linear speed-up, **changes no measurement**                  | **Done** — 8 locally, 3 in CI                               |
| `incremental: true`                      | A local re-run re-mutates only changed files                      | **Enabled** — a PR run that would consume it does not exist |
| Split the nightly into one job per layer | Wall-clock becomes the slowest group, not the sum                 | **Done** — sharded waves, `mutation-wave.yml`               |
| `ignoreStatic: true`                     | Removes the whole-suite reruns — but stops measuring some mutants | **Rejected** (2026-11-23) — see below                       |
| Move logic out of module scope           | The only fix that costs nothing in measurement                    | Invasive; module-scope schemas are idiomatic Mongoose       |

`ignoreStatic` is a real, documented Stryker option, but **its default is `false`**, and it is **rejected** here (2026-11-23): it buys speed by not measuring some code, and with it on a static-but-covered mutant is activated at _runtime_ rather than at module load, so a mutant whose only effect happens during import may be reported as survived when it was never really tested. That is a quieter failure than a slow run.

The cost is paid another way: the GitHub runs split the work into shards that each fit a runner and retry what runs out of time ([The GitHub runs](./mutation-testing.md#the-github-runs)), and a nightly re-measures only what changed.

## Incremental mode — what it is

**Enabled**, for local runs. A pull-request run that would consume the cache does not exist; the GitHub runs start on a fresh runner with no cache.

**The problem.** Every run starts from scratch. Change one line in one store, and Stryker still re-mutates every mutant across the whole codebase — including all the ones in files you did not touch, whose results will be identical to last time.

**The mechanism.** With `incremental: true`, Stryker writes every mutant's result to `reports/stryker-incremental.json` and **does not commit it**: `reports/*` is gitignored, because the file is a cache and nothing automated reads it. On the next run it is reused from your own disk, and it compares the new source against what the file remembers:

- file unchanged → reuse the stored result, run nothing
- file changed → re-mutate it properly
- a _test_ changed → re-run the mutants that test covers, because the answer may now be different

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 45, 'rankSpacing': 50}}}%%
flowchart TB
    Run["stryker run --incremental"] --> Read["read the local\nstryker-incremental.json"]
    Read --> Compare{"for each file:\nchanged since\nlast run?"}
    Compare -->|"no (≈98% of files)"| Reuse["reuse stored result\nzero tests run"]
    Compare -->|yes| Remutate["re-mutate this file\nrun its covering tests"]
    Reuse --> Merge["merged report"]
    Remutate --> Merge
    Merge --> Write["rewrite the\nincremental file"]

    classDef proc fill:#ddd6fe,stroke:#7c3aed,color:#111827;
    classDef good fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#111827;
    classDef out fill:#fef3c7,stroke:#d97706,color:#111827;
    class Run,Read,Compare,Merge,Write proc;
    class Reuse good;
    class Remutate bad;
    class Merge out;
```

**What it changes in practice.** A pull request touching one store goes from every mutant in the repo to a few dozen — seconds instead of the full run. That is what turns mutation testing from "a nightly you read the next morning" into "a check on your PR".

**The catch, and why the GitHub runs do not use it.** The incremental file is a cache, and caches go stale — a refactor that moves code between files, a dependency upgrade, or a merge conflict resolved badly can leave it describing a codebase that no longer exists. So the two uses are kept apart:

| Run         | Trigger | Setting             | Purpose                                                                                                   |
| ----------- | ------- | ------------------- | --------------------------------------------------------------------------------------------------------- |
| Local       | by hand | `incremental: true` | Fast feedback on what you actually changed                                                                |
| GitHub runs | cron    | no cache            | A fresh runner has no `reports/stryker-incremental.json`: every mutant of the selected files is re-tested |

## Read next

- [Mutation Testing](./mutation-testing.md)
