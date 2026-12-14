---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/lighthouse/
files: 13
updated: 2026-12-14T09:35:57.670741+00:00
---

# scripts/lighthouse/

## Purpose

`scripts/lighthouse/` is the tooling behind the repository's Lighthouse audit (`npm run test:lighthouse`). It builds the app the way production serves it, drives a locked-down headless Chrome against the demo backend, measures each audit case several times, and evaluates the results against a stored timing baseline. Following decision D3 (`docs/understand/tours.md#what-gates-and-what-reports`), structure and audit results fail the run, while timing and CLS are reported as warnings.

## Key parts

- **Orchestration**
  - `run.ts` is the entry point. It discovers cases, measures them, evaluates against the baseline, writes reports and a summary, and sets the exit code. The npm script (`start-server-and-test`) starts the build and both servers, not this file.
  - `collect.ts` is the I/O half. Each case gets an isolated browser context, an optional sign-in as a seeded persona through the real login form, a `prepare` hook, then N Lighthouse runs.
- **Build and environment**
  - `build.ts` makes a production Vite build plus the container-start files (`config.js`, `security.txt`, `robots.txt`). It generates them with the real entrypoint scripts.
  - `audit-environment.ts` defines the build's env vars (all loopback) and the generator scripts to run. It is split out so unit tests can import it without running the build.
- **Isolation (nothing leaves the machine)**
  - `chrome.ts` launches Chrome with an egress lock: `chrome-launcher` defaults plus flags that refuse non-loopback hosts. It then attaches Puppeteer.
  - `analytics-sink.ts` is a local HTTP server standing in for Faro's collector and Umami's script host. The consent banner still shows and Faro still boots, but nothing is sent out.
- **Configuration and pure logic**
  - `settings.ts` holds the mobile profile, categories, skipped audits, and quiet flags as pure data.
  - `route.ts` replaces `{subject:<name>}` placeholders with row ids from the backend's `/__test/scenario`.
  - `evaluate.ts` turns reports into failures, warnings, and per-case median metrics.
  - `summary.ts` renders the evaluation as a Markdown table.
- **Baseline workflow**
  - `baseline.ts` defines the baseline format and the ratchet. A metric is recorded only when it improves, and a new case is recorded at its first measurement. Raising a number is left to a person's commit.
  - `update-baseline.ts` (`npm run test:lighthouse:baseline`) applies the proposed baseline from the last run to the local baseline file.
  - `pull-baseline.ts` (`npm run test:lighthouse:pull`) downloads the nightly run's proposed baseline from a GitHub artifact. The nightly job has no write access.
  - Both scripts write only the local file at `LIGHTHOUSE_BASELINE_PATH`. A developer reviews the diff and commits it.

## How it connects

The module's documentation and code comments name only some of its dependencies, so the relationships below are limited to what they state.

- `build.ts` runs the real container-start entrypoint scripts so the audit serves what production serves, with no second copy of the key whitelist. How these relate to `scripts/e2e/` or the repository root is not documented here.
- `baseline.ts` follows the same ratchet rule as `scripts/mutation/baseline.ts`, which is outside the listed dependencies.
- Decisions D3 and the reasoning for the sink and settings live in `docs/understand/tours.md`, which `scripts/docs/` may relate to.
- The audit runs against the demo backend and its `/__test/scenario` endpoint, and the nightly job uploads and pulls a GitHub artifact.
- Links to `scripts/audit/`, `scripts/contracts/`, `src/infrastructure/`, `src/infrastructure/utils/` and `src/ui/composables/` appear in the dependency graph. The documented purposes above don't describe how they are used.

## Where to start

Read `run.ts` first to see the whole flow (discover, collect, evaluate, report, exit code). Then read `evaluate.ts` for what fails the run and what only warns.

## Connected modules
```mermaid
flowchart LR
    m_scripts_lighthouse["scripts/lighthouse/"]
    m_scripts["scripts/<br/>14 files"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_scripts_lighthouse --- m_scripts
    m_scripts_lighthouse --- m_scripts_audit
    m_scripts_lighthouse --- m_scripts_contracts
    m_scripts_lighthouse --- m_scripts_docs
    m_scripts_lighthouse --- m_scripts_e2e
    m_scripts_lighthouse --- m_src_infrastructure
    m_scripts_lighthouse --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_src_ui_composables
    style m_scripts_lighthouse stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_contracts|scripts/contracts/]] · [[target-repo_scripts_docs|scripts/docs/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_src_infrastructure|src/infrastructure/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_ui_composables|src/ui/composables/]]

## Files
- `scripts/lighthouse/analytics-sink.ts` — A local HTTP server that stands in for Faro's collector and Umami's script host during a Lighthouse audit. With the audit build's `VITE_FARO_URL` / `VITE_UMAMI_SRC` pointed at it, the consent banner shows and Faro boots as on a first visit, while nothing leaves the machine. Reasoning is documented in `docs/understand/tours.md`.
- `scripts/lighthouse/audit-environment.ts` — Defines what the Lighthouse audit build is given: the environment variables (all URLs pointing at loopback) and the list of container-start generator scripts to run. It is split out of `build.ts` so the unit suite can import it without running the build.
- `scripts/lighthouse/baseline.ts` — Defines the Lighthouse timing baseline format and the "ratchet" that updates it: a metric is recorded only when it improves, a new case is recorded at its first measurement, and raising a number is left to a person's commit. Nothing here gates (per the module doc, "D3"): timing is a report, not a verdict. It follows the same rule as `scripts/mutation/baseline.ts`.
- `scripts/lighthouse/build.ts` — A script (run with `tsx`) that produces what the Lighthouse audit serves: a production Vite build in the audit build directory, plus the files a container normally writes at start (`config.js`, `security.txt`, `robots.txt`), generated by the real entrypoint scripts. This way Lighthouse audits exactly what production serves and there is no second copy of the key whitelist. It uses its own build rather than `build:e2e`, because `build:e2e` enables response validation, which would be measured as app cost.
- `scripts/lighthouse/chrome.ts` — Launches the Chrome instance used for Lighthouse audits with an "egress lock": nothing may leave the machine during an audit. It combines `chrome-launcher`'s default flags (no background networking, component updates, sync, or phishing checks) with extra flags that refuse non-loopback hostnames and addresses, then attaches Puppeteer to the running browser.
- `scripts/lighthouse/collect.ts` — The I/O half of the Lighthouse runner. For each audit case it opens an isolated browser context, optionally signs in as a seeded persona through the real login form, runs the case's `prepare` hook, then runs Lighthouse N times and returns the reports. Each case gets its own context, so cookies from a signed-in case never leak into the next. Lighthouse 13 keeps cookies and storage across runs but clears the HTTP cache, so every run is a cold-cache load of a signed-in visitor.
- `scripts/lighthouse/evaluate.ts` — Pure (no I/O) evaluation step for the Lighthouse tooling. It takes the Lighthouse reports of every case and turns them into hard failures, report-only warnings, and per-case median metrics. It encodes decision D3 (`docs/understand/tours.md#what-gates-and-what-reports`): structure and audit results fail the run, while timing and CLS are warnings.
- `scripts/lighthouse/pull-baseline.ts` — A CLI script (`npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run. The nightly job has no write access, so it uploads the proposed baseline as a GitHub artifact. This script fetches that artifact and writes it over the local baseline file (at `LIGHTHOUSE_BASELINE_PATH`), so a developer can review the diff and commit it.
- `scripts/lighthouse/route.ts` — Resolves a Lighthouse case's route by replacing `{subject:<name>}` placeholders with row ids that the backend publishes at `/__test/scenario`. For example, `{subject:product.rich}` becomes that row's id. The module is pure: it does no I/O and only transforms strings.
- `scripts/lighthouse/run.ts` — Entry point (`tsx` script) for the Lighthouse audit, run via `npm run test:lighthouse`. It discovers every audit case, measures each one several times in a headless browser against the demo backend, evaluates the results against a stored baseline, writes reports and a summary, and sets the process exit code. The build and both servers are started by the npm script (`start-server-and-test`), not by this file.
- `scripts/lighthouse/settings.ts` — Pure-data module defining what Lighthouse is told when auditing the app: the mobile phone profile, which categories to run, which audits to skip, and the flags that keep it quiet. Kept free of side effects so a unit test can pin the profile to Lighthouse's own preset. Reasoning is documented in `docs/understand/tours.md`.
- `scripts/lighthouse/summary.ts` — Renders the human-readable summary of a Lighthouse evaluation as a Markdown table. The output is used in the terminal, the report folder, and the nightly's step summary. The module is pure: it takes data in and returns a string.
- `scripts/lighthouse/update-baseline.ts` — A small CLI script (run via `npm run test:lighthouse:baseline`) that ratchets the Lighthouse baseline file (at `LIGHTHOUSE_BASELINE_PATH`, defined in `scripts/lighthouse/baseline.ts`) using the proposed baseline written by the last Lighthouse run. It does not commit anything; the diff is meant to be reviewed and committed manually.

---
[[target-repo_INDEX|← target-repo index]]
