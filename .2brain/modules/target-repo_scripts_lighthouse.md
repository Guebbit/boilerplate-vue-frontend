---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/lighthouse/
files: 13
updated: 2026-12-15T05:45:25.929324+00:00
---

# scripts/lighthouse/

## Purpose

This module runs Lighthouse performance and quality audits of the app as production serves it, with nothing leaving the machine. It builds the audited app, launches an egress-locked Chrome, collects Lighthouse reports for each audit case, and evaluates them. Structure and audit results fail the run. Timing and CLS only produce warnings (decision D3, in `docs/understand/tours.md`). It also keeps a committed timing baseline that is only ratcheted by a deliberate human commit.

## Key parts

- **Entry point and orchestration**
  - `run.ts` is the `tsx` script behind `npm run test:lighthouse`. It collects, evaluates against the baseline, writes reports and a summary, and sets the exit code. It is configured through environment variables, because the npm script passes its arguments to `start-server-and-test`.
- **Build and environment**
  - `build.ts` produces a production Vite build in the audit build directory. It also generates `config.js`, `security.txt` and `robots.txt` by running the real container-start entrypoint scripts. It doesn't use `build:e2e`, because that build enables response validation, which would be measured as app cost.
  - `audit-environment.ts` lists the build's environment variables (all loopback URLs) and the generator scripts to run. It is split out of `build.ts` so unit tests can import it without running the build.
- **Isolation from the network**
  - `chrome.ts` launches Chrome with an egress lock: `chrome-launcher`'s default flags plus flags that refuse non-loopback hosts. It then attaches Puppeteer.
  - `analytics-sink.ts` is a local HTTP server that stands in for Faro's collector and Umami's script host. The consent banner still shows and Faro boots as on a first visit.
- **Collection**
  - `collect.ts` is the I/O half of the runner. Each case gets an isolated browser context and can optionally sign in as a seeded persona through the real login form. It then runs the case's `prepare` hook and runs Lighthouse N times.
  - `route.ts` is pure. It replaces `{subject:<name>}` placeholders in routes with row ids that the backend publishes at `/__test/scenario`.
  - `settings.ts` is pure data: the mobile phone profile, categories, skipped audits and quiet flags.
- **Evaluation and reporting**
  - `evaluate.ts` is pure. It turns the reports into hard failures, warnings and per-case median metrics.
  - `summary.ts` renders the evaluation as a Markdown table for the terminal, the report folder and the nightly step summary.
- **Baseline ratchet**
  - `baseline.ts` defines the committed baseline and the ratchet rules. A metric is recorded only when it improves, and a new case is recorded at its first measurement.
  - `update-baseline.ts` (`npm run test:lighthouse:baseline`) ratchets the baseline file from the proposal written by the last run. It doesn't commit anything.
  - `pull-baseline.ts` (`npm run test:lighthouse:pull`) downloads the nightly run's proposed baseline, uploaded as a GitHub artifact, and writes it over `LIGHTHOUSE_BASELINE_PATH`, so a developer can review the diff and commit it.

## How it connects

The evidence covers the module's internal structure well, but it only partly describes the listed dependencies:

- `build.ts` runs the real container-start generator scripts, so the audited app uses the production key whitelist rather than a second copy.
- The audit relies on the backend's `/__test/scenario` endpoint for subject ids, and on seeded personas for sign-in. The e2e tooling is a plausible source of both, but the sources here don't confirm that.
- The "pure" modules (`route.ts`, `evaluate.ts`, `summary.ts`, `settings.ts`, `audit-environment.ts`) are separated from the I/O modules so unit tests can import them without side effects.
- Reasoning for the design is documented in `docs/understand/tours.md`.

I can't confirm specific imports from `scripts/audit/`, `scripts/contracts/`, `scripts/docs/`, `scripts/e2e/`, `src/infrastructure/` or `src/ui/composables/` from the information given.

## Where to start

- `run.ts` shows the whole flow: build, collect, evaluate, report, exit code.
- `evaluate.ts` encodes what fails and what only warns (D3), which explains most of the module's design. Read it together with `docs/understand/tours.md`.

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
- `scripts/lighthouse/baseline.ts` — Defines the committed Lighthouse timing baseline and the "ratchet" that updates it. A metric is recorded only when it improves, a newly declared case is recorded at its first measurement, and raising a number is meant to be a deliberate human commit. Nothing here gates (per the module doc, D3): timing is a report, not a verdict.
- `scripts/lighthouse/build.ts` — A script (run with `tsx`) that produces what the Lighthouse audit serves: a production Vite build in the audit build directory, plus the files a container normally writes at start (`config.js`, `security.txt`, `robots.txt`), generated by the real entrypoint scripts. This way Lighthouse audits exactly what production serves and there is no second copy of the key whitelist. It uses its own build rather than `build:e2e`, because `build:e2e` enables response validation, which would be measured as app cost.
- `scripts/lighthouse/chrome.ts` — Launches the Chrome instance used for Lighthouse audits with an "egress lock": nothing may leave the machine during an audit. It combines `chrome-launcher`'s default flags (no background networking, component updates, sync, or phishing checks) with extra flags that refuse non-loopback hostnames and addresses, then attaches Puppeteer to the running browser.
- `scripts/lighthouse/collect.ts` — The I/O half of the Lighthouse runner. For each audit case it opens an isolated browser context, optionally signs in as a seeded persona through the real login form, runs the case's `prepare` hook, then runs Lighthouse N times and returns the reports. Each case gets its own context, so cookies from a signed-in case never leak into the next. Lighthouse 13 keeps cookies and storage across runs but clears the HTTP cache, so every run is a cold-cache load of a signed-in visitor.
- `scripts/lighthouse/evaluate.ts` — Pure (no I/O) evaluation step for the Lighthouse tooling. It takes the Lighthouse reports of every case and turns them into hard failures, report-only warnings, and per-case median metrics. It encodes decision D3 (`docs/understand/tours.md#what-gates-and-what-reports`): structure and audit results fail the run, while timing and CLS are warnings.
- `scripts/lighthouse/pull-baseline.ts` — A small CLI script (run via `npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run. The nightly job has no write access, so it uploads the proposed baseline as a GitHub artifact. This script fetches that artifact and writes it over the baseline file at `LIGHTHOUSE_BASELINE_PATH`, so a developer can review the diff and commit it.
- `scripts/lighthouse/route.ts` — Resolves a Lighthouse case's route by replacing `{subject:<name>}` placeholders with row ids that the backend publishes at `/__test/scenario`. For example, `{subject:product.rich}` becomes that row's id. The module is pure: it does no I/O and only transforms strings.
- `scripts/lighthouse/run.ts` — Entry-point script (`tsx`) that runs the Lighthouse audit over every case, which `npm run test:lighthouse` invokes. The npm script builds the project and starts both servers first. The script collects the measurements, evaluates them against a baseline, writes reports and a summary, and sets the process exit code. It is configured through environment variables, not flags, because the npm script hands its arguments to `start-server-and-test`.
- `scripts/lighthouse/settings.ts` — Pure-data module defining what Lighthouse is told when auditing the app: the mobile phone profile, which categories to run, which audits to skip, and the flags that keep it quiet. Kept free of side effects so a unit test can pin the profile to Lighthouse's own preset. Reasoning is documented in `docs/understand/tours.md`.
- `scripts/lighthouse/summary.ts` — Renders the human-readable summary of a Lighthouse evaluation as a Markdown table. The output is used in the terminal, the report folder, and the nightly's step summary. The module is pure: it takes data in and returns a string.
- `scripts/lighthouse/update-baseline.ts` — A small CLI script (run via `npm run test:lighthouse:baseline`) that ratchets the Lighthouse baseline file (at `LIGHTHOUSE_BASELINE_PATH`, defined in `scripts/lighthouse/baseline.ts`) using the proposed baseline written by the last Lighthouse run. It does not commit anything; the diff is meant to be reviewed and committed manually.

---
[[target-repo_INDEX|← target-repo index]]
