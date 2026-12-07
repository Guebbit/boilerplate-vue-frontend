---
type: reference
audience: [developer]
---

# Testing: timings, gates and what is not done

Part of [Testing & Docs](./testing-and-docs.md): how long each layer takes, what may gate, and what is deliberately left out.

## Test timings

Measured on a 16-core / 30 GB machine, before the browser suite was removed. They are here so a number that doubles is visible
as a regression rather than as "tests feel slow lately" — treat them as an order of magnitude, not a
promise.

| Command                 | Time    | What it runs                                               |
| ----------------------- | ------- | ---------------------------------------------------------- |
| `npm run test:unit`     | **~8s** | the unit and cross-cutting suites, jsdom                   |
| `npm run complete`      | **~2m** | the gate: lint + format + contract identity + build + unit |
| `npm run test:mutation` | ~9m     | the mutants, incremental; nightly in CI                    |

## Delivery performance: what may gate

Field data is what real visitors felt: Faro reports their Web Vitals to your own collector, behind
consent. It is the truth and it arrives after shipping. The empty tier has no lab run (Lighthouse was
removed with the browser suite), so the one delivery number that gates here is deterministic:

| Measurement       | Gates?                 | Why                                                                                                      |
| ----------------- | ---------------------- | -------------------------------------------------------------------------------------------------------- |
| Entry-chunk bytes | yes, in the unit suite | deterministic, cheap, catches the commonest regression (an import pulling a library into the main chunk) |

## Gate or hunter

Worth naming explicitly, because it decides where a suite runs and how a failure is read.

A **gate** answers a yes/no question definitively enough to block a merge. Unit, component, property and cross-cutting suites are gates: a failure means "do not merge this".

A **hunter** goes looking for problems nobody asked about. Mutation testing is the hunter: slower, nightly, and a failure is usually a **finding to read** rather than a merge to stop. A hunter wired as a gate gets switched off the first week it is inconvenient — which is why it lives in its own workflow file, where it cannot become a PR gate by accident.

The corollary: a green pull request is a claim that the fast layers agree. It is not a claim that the mutation run is happy, nor that this frontend agrees with a running backend.

## Deliberately not done

Recorded rather than dropped silently, because "absent" and "rejected for a reason" look identical in
a codebase. The backend keeps the same list, in its own `docs/build/testing-and-docs.md`, and the
reasoning is shared; what differs is the frontend-specific shape of each.

### Runtime performance testing

**What it is.** The _delivery_ half of performance (bytes, first paint, layout shift) is covered: see
[Delivery performance](#delivery-performance-what-may-gate). This entry is the other
half, the _runtime_ one: does this list still render in one frame with 500 rows, or did a `computed`
become quadratic? The tool for it is a benchmark harness.

**Why it is not here.** The demo's data volumes are fixtures — a handful of notes — so
any threshold measured against them is inherited by forks as authoritative while describing nothing
they will experience. Timing numbers are also a property of the machine, and on a shared CI runner a
render benchmark largely measures the runner; that flakiness is what gets a job disabled.

**What would change it.** A fork with real page weights and a real device profile, and a render path
slow enough that users notice.

### Diff coverage as a separate gate

Coverage is not measured here: the per-file mutation baseline answers "did the tests get weaker",
and an unrun line is a `NoCoverage` mutant. A coverage gate on top buys CI complexity and a second
number to argue about. It becomes the right tool if a large untested area ever lands far below the
baseline, where fixing history is not realistic.

### Type-level tests

Assertions about types rather than values — that a prop signature did not widen to `any`, that a
generic infers correctly. They earn their place when the types **are** the product, as in a published
library. Here the public contract is `openapi.yaml`, and the types over it are _generated_ by orval
rather than hand-written, then checked by the spec-identity check against the backend's copy. Writing
type assertions over generated types mostly tests the generator.

### Incremental mutation mode

Stryker caches per-mutant results and re-tests only what a diff touched. It is enabled locally (`incremental: true` in `stryker.config.json`) and the nightly forces a full run. How it works and why the nightly stays full: [Incremental mode](./mutation-testing-speed.md#incremental-mode-—-what-it-is).

## Read next

- [Testing & Docs](./testing-and-docs.md)
