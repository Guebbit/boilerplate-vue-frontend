---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/lighthouse/
files: 13
updated: 2026-12-19T06:52:12.750628+00:00
---

# scripts/lighthouse/

## Purpose

`scripts/lighthouse/` is the tooling behind the project's Lighthouse audit (`npm run test:lighthouse`). It builds the production output, launches an egress-locked Chrome, measures each audit case several times, and judges the reports against a committed timing baseline. It then writes a Markdown summary and sets the exit code. Structure and audit failures fail the run. Timing, CLS and insight audits only produce warnings.

## Key parts

- **Entry point and orchestration**
  - `run.ts` is the `tsx` entry point. It discovers cases, measures them, evaluates the results, writes reports and sets the exit code. The npm script starts the build and both servers, not this file.
  - `collect.ts` is the I/O half. It drives Chrome through each case, optionally signs in as a seeded persona, runs the case's `prepare` step, and runs Lighthouse several times per route.
- **Build and environment**
  - `build.ts` produces the audit build, a production Vite build, plus the container-start files (`config.js`, `security.txt`, `robots.txt`). It generates those files with the same entrypoint scripts production uses.
  - `audit-environment.ts` defines the build's environment variables, all pointing at loopback, and which generator scripts run. It is split from `build.ts` so unit tests can import it without running the build.
- **Isolation**
  - `chrome.ts` launches Chrome with an egress lock that blocks non-loopback hosts, then attaches Puppeteer.
  - `analytics-sink.ts` is a local HTTP server standing in for Faro's collector and Umami's script host. The consent banner shows and Faro boots as on a first visit, and no data leaves the machine.
- **Configuration and routing**
  - `settings.ts` is pure data: the mobile profile, audited categories, skipped audits and quiet flags.
  - `route.ts` is pure. It replaces `{subject:<name>}` placeholders with row ids published by the backend at `/__test/scenario`.
- **Judging and reporting (pure)**
  - `evaluate.ts` turns the reports into hard failures, warnings and per-case metric medians.
  - `summary.ts` renders the Markdown summary for the terminal, the report folder and the nightly step summary.
- **Baseline ratchet**
  - `baseline.ts` defines the committed baseline and the ratchet. A number is recorded only when it improves, and a new case is recorded at its first measurement.
  - `update-baseline.ts` (`npm run test:lighthouse:baseline`) applies the proposed baseline from the last run.
  - `pull-baseline.ts` (`npm run test:lighthouse:pull`) downloads the nightly run's proposed baseline artifact and writes it over `lighthouse-baseline.json` for review and commit.

## How it connects

The listed dependencies are neighbouring modules. The evidence here only supports the following relationships:

- `build.ts` uses the production container-start generator scripts, so the audit serves the production output. The sibling `scripts/` modules are the likely home of those generators, though this page doesn't confirm that.
- `route.ts` and `collect.ts` depend on the backend's `/__test/scenario` endpoint and on seeded personas. This is test-scenario infrastructure shared with the e2e setup (`scripts/e2e/`), and the listed `src/modules/users/` is a plausible source of persona data. The exact imports aren't documented.
- Both baseline CLI scripts read and write the baseline JSON file at the repository root (`lighthouse-baseline.json`).
- The remaining listed modules (`scripts/audit/`, `scripts/contracts/`, `src/infrastructure/`, `src/modules/locales/`, `src/ui/composables/`) appear in the dependency graph, but their specific links aren't described in the available material.

## Where to start

- `run.ts`: it shows the whole flow, from discovery through measuring and evaluating to the exit code.
- `evaluate.ts`: it holds the "what gates and what reports" decision (D3), which explains why most timing regressions only warn.

## Connected modules
```mermaid
flowchart LR
    m_scripts_lighthouse["scripts/lighthouse/"]
    m_scripts["scripts/<br/>25 files"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_modules_users["src/modules/users/<br/>34 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_scripts_lighthouse --- m_scripts
    m_scripts_lighthouse --- m_scripts_audit
    m_scripts_lighthouse --- m_scripts_contracts
    m_scripts_lighthouse --- m_scripts_e2e
    m_scripts_lighthouse --- m_src_infrastructure
    m_scripts_lighthouse --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_src_modules_locales
    m_scripts_lighthouse --- m_src_modules_users
    m_scripts_lighthouse --- m_src_ui_composables
    style m_scripts_lighthouse stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_contracts|scripts/contracts/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_src_infrastructure|src/infrastructure/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_users|src/modules/users/]] · [[target-repo_src_ui_composables|src/ui/composables/]]

## Files
- `scripts/lighthouse/analytics-sink.ts` — A local HTTP server that stands in for Faro's collector and Umami's script host during a Lighthouse audit. With the audit build's `VITE_FARO_URL` / `VITE_UMAMI_SRC` pointed at it, the consent banner shows and Faro boots as on a first visit, while no data leaves the machine.
- `scripts/lighthouse/audit-environment.ts` — Defines what the Lighthouse audit build is given: the environment variables (all URLs pointing at loopback) and which container-start generator scripts it runs. It is split out of `build.ts` so the unit suite can import it without running the build.
- `scripts/lighthouse/baseline.ts` — Defines the committed Lighthouse timing baseline and the "ratchet" that updates it. A number is recorded only when it improves, a new case is recorded at its first measurement, and raising a number is a manual commit. Nothing here gates a build: timing is a report, so forks inherit numbers, not a verdict.
- `scripts/lighthouse/build.ts` — A `tsx` script that produces everything the Lighthouse audit serves: a production Vite build in the audit build directory, plus the files a container writes at start (`config.js`, `security.txt`, `robots.txt`), generated by the same entrypoint scripts production uses. This way Lighthouse audits the exact production output, with no second copy of the key whitelist. It uses a dedicated build rather than `build:e2e` because that turns response validation on, which would be measured as app cost.
- `scripts/lighthouse/chrome.ts` — Launches the Chrome instance used for Lighthouse audits with an "egress lock" so nothing leaves the machine during an audit. It combines `chrome-launcher`'s default flags with two extra flags that block all non-loopback hostnames and addresses, then attaches Puppeteer to the running browser.
- `scripts/lighthouse/collect.ts` — The I/O half of the Lighthouse runner. It drives Chrome through each audit case, optionally signs in as a seeded persona, runs the case's `prepare` step, and measures the route with Lighthouse several times. It returns the reports for other modules to judge and write out.
- `scripts/lighthouse/evaluate.ts` — Pure (no I/O) evaluation step of the Lighthouse tooling. It takes the Lighthouse reports of every case and turns them into hard failures, report-only warnings and per-case metric medians. It implements the "what gates and what reports" decision (D3): structure and audit failures fail the run, while timing, CLS and insight audits only warn.
- `scripts/lighthouse/pull-baseline.ts` — A small CLI script (`npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run. The nightly job has no write access, so it uploads the proposed baseline as a GitHub artifact. This script fetches that artifact and writes it over the baseline JSON file (`lighthouse-baseline.json`), so a developer can review the diff and commit it.
- `scripts/lighthouse/route.ts` — Resolves a Lighthouse case's route by replacing `{subject:<name>}` placeholders with row ids that the backend publishes at `/__test/scenario`. For example, `{subject:product.rich}` becomes that row's id. The module is pure: it does no I/O and only transforms strings.
- `scripts/lighthouse/run.ts` — Executable entry point (`tsx`) for the Lighthouse audit, run via `npm run test:lighthouse`. It discovers every audit case, measures each one several times in a launched browser, evaluates the results against a stored baseline, writes reports and a summary, and sets the process exit code. The build and both servers are started by the npm script, not this file.
- `scripts/lighthouse/settings.ts` — Pure-data module that defines what Lighthouse is told to run: the mobile phone profile, the audited categories, skipped audits, and the flags that keep it quiet. It is kept free of side effects so a unit test can pin the profile against Lighthouse's own preset. The module header cites the reasoning (decisions D2 and D4) in a separate docs page.
- `scripts/lighthouse/summary.ts` — Builds the human-readable Markdown summary of a Lighthouse evaluation: one table per run, with the hard-set verdict and any failures and warnings. The output is meant for the terminal, the report folder and the nightly's step summary. The module is pure (string in, string out, no I/O).
- `scripts/lighthouse/update-baseline.ts` — A small CLI script (run via `npm run test:lighthouse:baseline`) that ratchets the Lighthouse baseline file (`LIGHTHOUSE_BASELINE_PATH`, defined in `scripts/lighthouse/baseline.ts`) using the proposed baseline written by the last Lighthouse run. It exists so baseline updates are an explicit, reviewable step: run it, review the diff, then commit.

---
[[target-repo_INDEX|← target-repo index]]
