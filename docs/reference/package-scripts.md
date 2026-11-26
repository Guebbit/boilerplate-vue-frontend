---
type: reference
audience: [developer]
---

# Package Scripts

This page groups the `package.json` scripts by job instead of raw list order.

## Development scripts

| Script              | Job                                                                                                                                                                                                                                   | Read more                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `dev`               | Start Vite dev server on `:8080` with HMR — the port comes from `VITE_APP_PORT` in `.env`, not from the script                                                                                                                        | [Runtime](../understand/runtime.md)      |
| `preview`           | Preview the production build locally                                                                                                                                                                                                  | [Runtime](../understand/runtime.md)      |
| `backend:demo`      | Boot the paired backend's in-memory demo (`BACKEND_DEMO_COMMAND` in `.env`), the one the e2e shards start                                                                                                                             | [Demo profile](../build/demo-profile.md) |
| `demo:remove`       | Delete every module a `module.yaml` puts in `shop`, and its line in `src/modules.ts` — the shop demo gone, `example` kept unless `--modules example` names it (and the cross-module specs that name it in a `requires-module` header) | [Demo profile](../build/demo-profile.md) |
| `test:order-random` | Report-only (a red night opens one tracking issue, a green one closes it): the unit suite with `--sequence.shuffle`, to find a test that depends on the one before it. Nightly in `order-random.yml`, which prints the seed           | [Unit testing](../build/unit-testing.md) |
| `prepare`           | Runs on `npm install`: installs the husky git hooks                                                                                                                                                                                   | [Testing](../build/testing-and-docs.md)  |

## Container scripts

Same three verbs per runtime. The container runs the same `dev` script, with `--host 0.0.0.0`
added by compose so the published port is actually reachable.

| Script            | Job                                                                 | Read more                                        |
| ----------------- | ------------------------------------------------------------------- | ------------------------------------------------ |
| `compose:restart` | restart the compose stack                                           | [Docker & Podman](../build/docker-and-podman.md) |
| `compose:rebuild` | rebuild images and restart the stack                                | [Docker & Podman](../build/docker-and-podman.md) |
| `compose`         | any other compose subcommand, e.g. `npm run compose -- logs -f app` | [Docker & Podman](../build/docker-and-podman.md) |

All three expand to `${CONTAINER_ENGINE:-podman} compose`. Export `CONTAINER_ENGINE=docker` in your shell to use docker instead — a **shell** variable, not a `.env` entry, because npm does not read `.env` and never sees what is written there. Compose itself does read `.env`, which is why every other setting on this page can live in it and this one cannot. Keep the choice in step with the backend stack: the two are started side by side.

## Build & validation scripts

| Script                            | Job                                                                                                                                                                                                                                                                                                                                                                                                                   | Read more                               |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `build`                           | `vue-tsc` type-check + Vite production build                                                                                                                                                                                                                                                                                                                                                                          | [Runtime](../understand/runtime.md)     |
| `build-only`                      | Vite production build alone, no type-check                                                                                                                                                                                                                                                                                                                                                                            | [Runtime](../understand/runtime.md)     |
| `build:e2e`                       | The build the e2e runs serve: request and response validation on, the pseudo-locale (`VITE_I18N_PSEUDO=true`) in, output in `dist-e2e/`                                                                                                                                                                                                                                                                               | [Testing](../build/testing-and-docs.md) |
| `type-check-only`                 | `vue-tsc --build --force`, no bundling                                                                                                                                                                                                                                                                                                                                                                                | [Runtime](../understand/runtime.md)     |
| `lint` / `lint:fix`               | ESLint check or autofix, the design rules ([Design lint](../build/design-lint.md)) included                                                                                                                                                                                                                                                                                                                           | [Testing](../build/testing-and-docs.md) |
| `prettier:check` / `prettier:fix` | Prettier check or rewrite                                                                                                                                                                                                                                                                                                                                                                                             | [Testing](../build/testing-and-docs.md) |
| `check`                           | Every freshness and pairing check, writing nothing: the generated AsyncAPI types, route table and permission actions match their specs, the shared contract files match the paired backend (skips when it is not on disk, fatal under CI), the source has no import cycle (`depcruise src`), and every docs claim holds — no dead path or anchor, no `npm run` that is not a script, no unlisted script or dependency | [Testing](../build/testing-and-docs.md) |
| `complete`                        | the gate: `lint` + `prettier:check` + `check`, build, the docs build, tests                                                                                                                                                                                                                                                                                                                                           | [Testing](../build/testing-and-docs.md) |
| `complete:fix`                    | the same gate, with lint and formatting fixed rather than reported                                                                                                                                                                                                                                                                                                                                                    | [Testing](../build/testing-and-docs.md) |
| `complete:light:fix`              | the lane merge gate and the hook's checks: whole-tree `lint:fix` and `prettier:fix`, then `check` + `type-check-only` + unit tests; no build or e2e                                                                                                                                                                                                                                                                   | [Testing](../build/testing-and-docs.md) |

## Test scripts

| Script                     | Job                                                                                                                                                                                                        | Read more                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `test:report`              | Per-module rollup, slowest suites, failures named by module                                                                                                                                                | [Quick Start](../build/testing-quickstart.md)                                      |
| `test:unit`                | Vitest unit suite (CI mode); pass a path after `--` to run one module — `npm run test:unit -- src/modules/<name>`                                                                                          | [Testing](../build/testing-and-docs.md)                                            |
| `test:unit:ci`             | The unit run plus a JSON report at `reports/test-report.json`, for CI's summary                                                                                                                            | [Testing](../build/testing-and-docs.md)                                            |
| `e2e:spec-seconds`         | Rewrites one session mode's table in `scripts/e2e/spec-seconds.json` (median seconds per spec) from a durations report: `npm run e2e:spec-seconds -- --mode <jwt\|cookie> <file>`. Refuses an empty result | [Live E2E](../build/live-e2e.md#shard-weights)                                     |
| `test:e2e`                 | Build, serve with `vite preview`, boot one demo backend per shard + run Cypress headlessly, sharded across `E2E_SHARDS` processes                                                                          | [Testing](../build/testing-and-docs-gates.md#test-timings)                         |
| `test:e2e:serial`          | The same run in one Cypress process — for when interleaved output is hard to read; `E2E_SPEC=<path> npm run test:e2e:serial` runs just that spec                                                           | [Testing](../build/testing-and-docs-gates.md#test-timings)                         |
| `test:e2e:antibot`         | The antibot specs (`*.antibot.cy.ts`) in one process, against a demo backend booted with the human-challenge provider on (`backend:demo -- --antibot`)                                                     | [Live E2E](../build/live-e2e.md#the-antibot-run)                                   |
| `test:e2e:dev`             | Open Cypress UI for interactive e2e development                                                                                                                                                            | [Testing](../build/testing-and-docs.md)                                            |
| `test:e2e:live`            | Start Vite (real API, response validation on) + run Cypress against the live backend. `E2E_SPEC=<specs>` runs one slice (the nightly matrix\'s per-job command); `E2E_GREP_TAGS=@smoke` filters by tag     | [Live E2E](../build/live-e2e.md)                                                   |
| `test:e2e:visual`          | The visual-regression specs against committed baselines, scrollbars hidden; not in the gate                                                                                                                | [Visual regression](../build/visual-regression.md)                                 |
| `test:e2e:visual:update`   | The same run (scrollbars hidden), rewriting the baselines                                                                                                                                                  | [Visual regression](../build/visual-regression.md)                                 |
| `test:lighthouse`          | Build, boot the demo backend and the preview server, and audit six routes under a phone profile; knobs `LIGHTHOUSE_RUNS`, `LIGHTHOUSE_MODE`. Needs Chrome and an idle machine; not in the gate             | [Lighthouse](../build/lighthouse.md)                                               |
| `test:lighthouse:baseline` | Ratchet `lighthouse-baseline.json` with the last run's proposal                                                                                                                                            | [Lighthouse](../build/lighthouse.md#baseline-and-ratchet)                          |
| `test:lighthouse:pull`     | Download the baseline the nightly proposed (needs `gh auth login`)                                                                                                                                         | [Lighthouse](../build/lighthouse.md#baseline-and-ratchet)                          |
| `test:mutation:check`      | Compare the last mutation run with the committed baseline                                                                                                                                                  | [Testing](../build/testing-and-docs.md)                                            |
| `test:mutation:baseline`   | The same, rewriting the baseline                                                                                                                                                                           | [Testing](../build/testing-and-docs.md)                                            |
| `test:mutation:pull`       | Download the newest baseline the nightly uploaded into `mutation-baseline.json` (needs `gh auth login`)                                                                                                    | [Mutation Testing](../build/mutation-testing.md#the-nightly-holds-no-write-access) |
| `test:mutation`            | Stryker: break the source on purpose and report what the tests failed to notice. Slow — nightly or before a refactor, never in a PR                                                                        | [Testing](../build/testing-and-docs.md)                                            |
| `test`                     | `test:unit` then `test:e2e`                                                                                                                                                                                | [Testing](../build/testing-and-docs.md)                                            |

## Contract and codegen scripts

| Script                      | Job                                                                                                                                                                                       | Read more                                          |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `regenerate`                | **After every pull.** `gen:api`, `gen:asyncapi`, `gen:permission-vocabulary`, `gen:shared-rules` — the whole client rebuilt from the specs the backend handed over; `postinstall` runs it | [OpenAPI Workflow](../build/openapi-workflow.md)   |
| `gen:api`                   | Regenerate `contracts/rest.generated/` from `openapi.yaml` via orval                                                                                                                      | [OpenAPI Workflow](../build/openapi-workflow.md)   |
| `gen:asyncapi`              | Regenerate `contracts/asyncapi.generated.ts` from `asyncapi.yaml`                                                                                                                         | [AsyncAPI Workflow](../build/asyncapi-workflow.md) |
| `gen:permission-vocabulary` | Regenerate `contracts/permission-vocabulary.generated.ts` (the `PermissionAction` type) from the backend's `actions:` list                                                                | [Contracts](./contracts.md)                        |
| `gen:shared-rules`          | Regenerate the `*.generated.ts` files from `shared/rules/*.yaml` (and the JSON Schemas beside them)                                                                                       | [Shared rules](../understand/shared-rules.md)      |

Generated output is gitignored: `postinstall` (`npm run regenerate`) rebuilds it on every `npm install` and `npm ci`, and the images run it after `COPY . .`. After pulling a spec change, run `npm install`. There is nothing to format or commit.

`openapi.yaml` and `asyncapi.yaml` are **owned by the backend** and arrive here through its `npm run sync:frontend`. Nothing in this repo produces them; `npm run check` fails if they drift. So the sequence across the pair is: backend `npm run regenerate` → commit → pull here → `npm run regenerate` here.

Those two, the authorization keys and the demo webhook sink's three TLS files (`scripts/e2e/tls/`) are the whole list — `SHARED_FILES` in the backend's `scripts/pairing/spec-identity.ts` is what both the copy and the gate read. The demo dataset is **not** on it: this repo keeps no copy, and the e2e suites seed from the backend's own `scenarios/` instead.

## Docs scripts

| Script         | Job                                | Read more                               |
| -------------- | ---------------------------------- | --------------------------------------- |
| `docs:dev`     | Local VitePress authoring server   | [Testing](../build/testing-and-docs.md) |
| `docs:build`   | Build the docs site for production | [Testing](../build/testing-and-docs.md) |
| `docs:preview` | Preview the built docs site        | [Testing](../build/testing-and-docs.md) |

## Audit scripts

The programs an AI audit runs (`scripts/audit/*/scripts/`). The audits themselves are prompts, not
scripts: see [AI Auditing](../build/ai-auditing.md).

| Script                  | Job                                                                                                                                                                           | Read more                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `audit:design:capture`  | Photographs the app for the design review: runs the sweeps in capture mode, writes PNG tiles and a manifest. A live e2e; not in the gate                                      | [Design Review](../build/design-review.md)                   |
| `audit:design:plan`     | Splits the last design capture into batches small enough for one reviewer's context                                                                                           | [AI Auditing](../build/ai-auditing.md)                       |
| `audit:design:check`    | Checks that every tile and `file:line` a design review cites exists; exits 1 when one does not                                                                                | [AI Auditing](../build/ai-auditing.md)                       |
| `audit:css`             | Prints every invasive-CSS hit (`file:line`, check, snippet, fix); `-- --json` for a machine. The gate is `css-invasiveness.spec.ts`. Reads source only                        | [Design Lint](../build/design-lint.md#the-invasive-css-scan) |
| `audit:shallow`         | The `code-shape` audit's shallow-code counter (small functions, pass-throughs, lazy files), reading each SFC's script too; writes `<out>/shallow.json` (`--out <run folder>`) | [AI Auditing](../build/ai-auditing.md)                       |
| `audit:locale-keys`     | Lists locale keys nothing in the app reads (`file: dot.path`); report-only, exits 0                                                                                           | [AI Auditing](../build/ai-auditing.md)                       |
| `audit:test-candidates` | The `test-honesty` audit's first cut: an ESLint run (report only, never a gate) listing tests whose every assertion is weak; `-- -o <file> <paths>` writes the JSON           | [AI Auditing](../build/ai-auditing.md)                       |
| `audit:unused`          | `knip`: unused files, exports and dependencies, as candidates for `code-shape`; never a gate                                                                                  | [AI Auditing](../build/ai-auditing.md)                       |
| `audit:duplicates`      | `jscpd`: copy-paste clones, as candidates for `code-shape`; writes `<out>/jscpd/`                                                                                             | [AI Auditing](../build/ai-auditing.md)                       |

## Related pages

- [Docker & Podman](../build/docker-and-podman.md)

- [Package Dependencies](./package-dependencies.md)
- [API](../build/api-contracts.md)
