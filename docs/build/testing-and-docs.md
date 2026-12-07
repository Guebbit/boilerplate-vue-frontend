---
type: reference
audience: [developer]
---

# Testing & Docs

This page is the map. Each layer has its own detail page — code, tools, patterns, file map and a diagram — linked from the table below and from "Related pages" at the bottom of every one of them, so you can start anywhere and always find your way back here.

## The layers, end to end

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 50, 'rankSpacing': 60}}}%%
flowchart TB
    Unit["Unit\nVitest + @vue/test-utils\ncomponents · stores · plugins"]
    Cross["Cross-cutting\nVitest reading the filesystem\nis the repo the shape it claims?"]
    Lint["Design lint\nESLint + Vitest\nis the style on the tokens?"]
    Mutation["Mutation\nStryker\nchecks the checkers"]

    Unit --> Cross
    Unit --> Lint
    Mutation -.mutates.-> Unit

    classDef fast fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef meta fill:#dcfce7,stroke:#16a34a,color:#111827;
    class Unit,Cross,Lint fast;
    class Mutation meta;
```

| Layer         | Question it answers                                                         | Tool(s)                          | Detail page                                               |
| ------------- | --------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------- |
| Unit          | Does this one component/store/plugin behave correctly in isolation?         | Vitest + @vue/test-utils + jsdom | [Unit Testing](./unit-testing.md)                         |
| Component     | Does this `.vue` render, emit and **clean up** correctly?                   | @vue/test-utils                  | [Component Testing](./component-testing.md)               |
| Property      | Does the rule hold for _every_ input, not just the ones someone thought of? | fast-check                       | [Property Testing](./property-testing.md)                 |
| Cross-cutting | Is the repository still the shape it claims to be?                          | Vitest, reading the filesystem   | [Unit Testing](./unit-testing.md#the-cross-cutting-layer) |
| Mutation      | Do the tests **notice** when the source is wrong?                           | Stryker + vitest-runner          | [Mutation Testing](./mutation-testing.md)                 |

The empty tier has **no browser suite**: no Cypress, no visual baselines, no Lighthouse run. A fork that
needs one adds it, and the backend's tier carries the contract the two repos share.

The commands are in [Every command, and when to reach for it](./testing-quickstart.md#every-command-and-when-to-reach-for-it).

None of these layers replaces another — each closes a gap the others structurally cannot:

- **Unit** is fast and isolated, but a component that's individually correct can still be wired up wrong, or agree with a fixture that's drifted from reality.
- **Cross-cutting** tests no behaviour at all. It reads the filesystem and the manifests, and it is the only layer that can fail on a file **nobody wrote**: a store the coverage glob cannot see, a form missing the wiring that moves focus. Every one of those is invisible to a suite that only runs what exists.
- **Mutation** doesn't test the app at all — it tests the _tests_, and only for the layer it's pointed at (unit).

## Design checks

A screen can pass every test above and still drift off the design tokens. The one automated check
here is the design lint; a person judges the rest.

| Check       | Question                                                     | Page                            |
| ----------- | ------------------------------------------------------------ | ------------------------------- |
| Design lint | Is the style on the design's tokens, with a reason when not? | [Design Lint](./design-lint.md) |

## Reading a run

Every layer above answers "did it break". None of them answers **which module owns the break**, or **where the time went** — the suites are organised by layer and the codebase is organised by module, so a raw log can never bridge the two.

`npm run test:report` does. It reads the JSON a run writes (`npm run test:unit:ci`) and rolls it up:

```
[test-report] 1094 tests in 72 suites — 1094 passed, 0 failed (8.6s of suite time)

  module           suites  tests  failed     time
  admin-key             4     47       0     0.2s
  notes                 4     34       0     0.1s
  (infrastructure)     30    771       0     6.1s

  slowest suites / slowest tests / failures named by module
```

JSON rather than JUnit, and the choice is not incidental: Vitest emits both, Jest emits only JSON without a dependency, and JSON carries strictly more — per-assertion durations, ancestor titles, full failure messages. So the artefact is JSON and `scripts/testing/report-results.ts` is the reader, sharing its core machinery with the backend's own copy because Vitest's `json` reporter emits the shape Jest's `--json` does — though the two have since picked up their own repo-specific differences, and it is not one of the files the spec-identity check compares; keeping it in step is a `diff`, by hand.

If PR-line annotations are ever wanted, that is the moment to add a JUnit reporter _alongside_ this one, not to replace it.

## Where test data comes from

The backend's empty tier ships **no demo dataset**: a database starts empty, and a test builds the notes it needs. Two sources remain in the backend, and this repo holds a copy of neither:

| Source                                                     | Repo | What it is for                                                                                                                                                                                        |
| ---------------------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `boilerplate-node-backend/src/modules/<name>/factories.ts` | BE   | **Arbitrary throwaway entities**: "give me _a_ note, I do not care which, and let me override one field". This repo has no equivalent yet; see the note below                                         |
| `boilerplate-node-backend/tests/support/contract-data.ts`  | BE   | **Payloads derived from the zod schemas**, valid and — uniquely — invalid, each violating exactly one declared constraint. The only source that can produce something the API is supposed to _reject_ |

Reading it as a shape: **two** generators that exist because "some data" and "deliberately illegal data" are different questions.

### The two questions, and why neither absorbs the other

- **"Give me _a_ note, I do not care which."** → the backend's `src/modules/<name>/factories.ts`. The opposite need: fresh, isolated, overridable per test: the backend's test files would interfere with each other if they shared rows.
- **"Give me one the API must _reject_."** → `boilerplate-node-backend/tests/support/contract-data.ts`. Derived from the zod schemas so each payload violates exactly one declared constraint. Nothing else can produce something deliberately illegal, which is the difference between a contract test and a fixture.

Merging them would mean one of those questions stops being asked.

**The one gap:** this repo has no counterpart to the backend's per-module `src/modules/<name>/factories.ts`, so "give me a note" is hand-rolled wherever it is needed — `src/modules/notes/tests/store.spec.ts` carries its own `NOTE` literal. Worth folding into a shared builder when more call sites copy it.

## What each layer can and cannot catch

Worth being explicit, because the boundary has bitten this project before.

| Failure                                                                                                         | Caught by                                                                                                               |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Component or store logic error                                                                                  | [Unit Testing](./unit-testing.md)                                                                                       |
| A component that leaks a resource, or confuses idle with zero                                                   | [Component Testing](./component-testing.md)                                                                             |
| A rule that holds for the tested inputs but not for all of them                                                 | [Property Testing](./property-testing.md)                                                                               |
| A test that asserts nothing                                                                                     | [Mutation Testing](./mutation-testing.md)                                                                               |
| Wrong response **shape** from the API                                                                           | response validation — `orvalMutator` parses every response against the generated Zod schema in every build but Vitest's |
| Generated client out of step with `openapi.yaml`                                                                | cannot happen: it is gitignored and `postinstall` rebuilds it on every install                                          |
| App breaks on unusual but valid data (a record with every optional field at its default, an unusual role split) | a unit spec with the generated Zod schema's own example                                                                 |

## Quality tools

| Tool                                                                                            | Why it is here                                                               |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [Vitest](https://vitest.dev/)                                                                   | Unit test runner built on Vite — same config, fast                           |
| [@vue/test-utils](https://test-utils.vuejs.org/)                                                | Vue-specific component mounting and assertion helpers                        |
| [jsdom](https://github.com/jsdom/jsdom)                                                         | DOM environment for unit tests                                               |
| [MSW](https://mswjs.io/)                                                                        | Node adapter standing in for a server in the transport-layer unit specs only |
| [Stryker](https://stryker-mutator.io/)                                                          | Mutation testing — see [Mutation Testing](./mutation-testing.md)             |
| [ESLint](https://eslint.org/) + plugins                                                         | Code consistency and correctness checks                                      |
| [Prettier](https://prettier.io/)                                                                | Predictable formatting                                                       |
| [VitePress](https://vitepress.dev/)                                                             | Documentation site + offline local search                                    |
| [Mermaid](https://mermaid.js.org/), drawn by our own `docs/.vitepress/theme/MermaidDiagram.vue` | ADHD-friendly visual diagrams                                                |

Why our own component: `vitepress-plugin-mermaid` has been unmaintained since 2024-09 and patches VitePress internals; the one maintained alternative has a single maintainer, licence churn and a second zoom toolbar.

## Maintenance flow

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 45, 'rankSpacing': 60}}}%%
flowchart LR
    Change[Code or docs change] --> Build[npm run build]
    Build --> Test[npm run test]
    Test --> Docs[npm run docs:build]
    Docs --> Review[Review + keep docs linked]

    classDef work fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef checks fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef finish fill:#ede9fe,stroke:#7c3aed,color:#111827;
    class Change work;
    class Build,Test,Docs checks;
    class Review finish;
```

`npm run test` runs `test:unit`, the layer fast and deterministic enough to gate a PR. Mutation testing runs separately; see its page for why.

## Test conventions

- Target **behavior**, not implementation — prefer component contracts (props/emits/slots) over snapshots.
- Use **generated Zod schemas** from `@api/schemas` for mock response validation in unit tests.

## Documentation rule of thumb

Every page opens with `type` and `audience` front-matter, picks one `type` per section (concept, task, reference or troubleshooting), prefers a table to a list to prose, and draws every flow in Mermaid. `npm run check` reads the front-matter and the links.

## External references

- [Vitest matchers](https://vitest.dev/api/expect.html) — assertion reference
- [@vue/test-utils guide](https://test-utils.vuejs.org/guide/) — mounting and querying components
- [Mermaid diagram syntax](https://mermaid.js.org/intro/syntax-reference.html) — for adding new diagrams to these docs

## Related pages

- [Test timings](./testing-and-docs-gates.md)
- [Unit Testing](./unit-testing.md)
- [Component Testing](./component-testing.md) — resources, boundaries, and why not to select on vendor classes
- [Property Testing](./property-testing.md) — generation over enumeration
- [Judging a Design](../understand/design-judgement.md) — what replaces an oracle when the question is "is it right?"
- [Mutation Testing](./mutation-testing.md)
- [API](./api-contracts.md)
