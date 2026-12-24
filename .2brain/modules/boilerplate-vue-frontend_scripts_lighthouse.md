---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/lighthouse/
files: 13
updated: 2026-12-24T23:37:11.095701+00:00
---

# scripts/lighthouse/

## Purpose

`scripts/lighthouse/` runs the project's Lighthouse audit. It builds the app as production serves it and measures every audit case several times in an egress-locked headless Chrome against the running demo backend. It then evaluates the reports. Structure and audit failures gate the run (decision D3 in `docs/understand/tours.md`). Timing and CLS are only reported, and a committed baseline ratchets timing forward over time.

## Key parts

- **Entry point and orchestration**
  - `run.ts` is the executable behind `npm run test:lighthouse`. It discovers the cases, measures them, evaluates the results against the baseline, writes reports and a summary, and sets the exit code. The npm script starts the build and both servers, not this file.
  - `collect.ts` is the I/O half. For each case it uses a fresh browser context, optionally signs in as a seeded persona, runs the case's `prepare` step, and runs Lighthouse several times.
  - `route.ts` is a pure helper. It swaps `{subject:<name>}` placeholders in a route for row ids published at `/__test/scenario`.
- **Build and environment**
  - `build.ts` makes a production Vite build in the audit build directory. It also generates `config.js`, `security.txt` and `robots.txt` by running the real container entrypoint scripts. It does not reuse `build:e2e`, because that build enables response validation, which would be measured as app cost.
  - `audit-environment.ts` holds the build's environment variables (all loopback URLs) and the list of generator scripts. It is separate from `build.ts` so unit tests can import it without running the build.
- **Isolation from the network**
  - `chrome.ts` launches Chrome with an egress lock and attaches Puppeteer. The lock combines `chrome-launcher`'s default flags with flags that refuse non-loopback hosts.
  - `analytics-sink.ts` is a local HTTP server standing in for Faro's collector and Umami's script host. The consent banner and Faro behave as on a first visit, and nothing leaves the machine.
- **Configuration and judgment (pure modules)**
  - `settings.ts` defines the Lighthouse profile: the mobile phone profile, categories, skipped audits and quiet flags.
  - `evaluate.ts` turns the reports into hard failures, warnings and per-metric medians.
  - `summary.ts` renders the evaluation as a Markdown table. The terminal, the report folder and the nightly step summary all use it.
- **Baseline ratchet**
  - `baseline.ts` defines the committed timing baseline and the ratchet rules. A number is recorded only when it improves, and a new case is recorded at its first measurement. Raising a number is meant to be a person's commit with a reason. The same rule appears in `scripts/mutation/baseline.ts`.
  - `update-baseline.ts` (`npm run test:lighthouse:baseline`) ratchets the baseline file from the proposal the last run wrote. It does not commit anything.
  - `pull-baseline.ts` (`npm run test:lighthouse:pull`) downloads the baseline the nightly run proposes. The nightly job can't write to the repo, so it uploads the proposal as a CI artifact. A developer then reviews the diff and commits it.

## How it connects

The listed neighbours are the repository root and `scripts/`, `src/` and `scripts/audit/`-style sibling modules. The evidence given here doesn't describe the code-level links to most of them, so only the following are stated:

- `build.ts` reuses the container-start generator scripts that produce `config.js`, `security.txt` and `robots.txt`. This keeps one key whitelist and avoids a second copy.
- `run.ts` and `collect.ts` target the demo backend and its `/__test/scenario` endpoint. They sign in as seeded personas, which is the same kind of seeded test data other test tooling such as `scripts/e2e/` works with.
- `baseline.ts` follows the same ratchet rule as `scripts/mutation/baseline.ts`.
- The npm scripts at the repository root (`test:lighthouse`, `test:lighthouse:baseline`, `test:lighthouse:pull`) launch these files.
- The design reasoning lives in `docs/understand/tours.md`.

## Where to start

- `run.ts`, for the end-to-end flow: discover cases, collect, evaluate, write the summary, set the exit code.
- `evaluate.ts`, for what fails the run and what is only reported, which is decision D3.

## Connected modules
```mermaid
flowchart LR
    m_scripts_lighthouse["scripts/lighthouse/"]
    m_scripts["scripts/<br/>14 files"]
    m_scripts_audit["scripts/audit/<br/>36 files"]
    m_scripts_contracts["scripts/contracts/<br/>15 files"]
    m_scripts_docs["scripts/docs/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_admin_key["src/modules/admin-key/<br/>15 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_scripts_lighthouse --- m_scripts
    m_scripts_lighthouse --- m_scripts_audit
    m_scripts_lighthouse --- m_scripts_contracts
    m_scripts_lighthouse --- m_scripts_docs
    m_scripts_lighthouse --- m_scripts_e2e
    m_scripts_lighthouse --- m_src_infrastructure
    m_scripts_lighthouse --- m_src_infrastructure_utils
    m_scripts_lighthouse --- m_src_modules_admin_key
    m_scripts_lighthouse --- m_src_ui_composables
    style m_scripts_lighthouse stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_contracts|scripts/contracts/]] · [[boilerplate-vue-frontend_scripts_docs|scripts/docs/]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_admin-key|src/modules/admin-key/]] · [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]]

## Files
- `scripts/lighthouse/analytics-sink.ts` — A local HTTP server that stands in for Faro's collector and Umami's script host during a Lighthouse audit. With the audit build's `VITE_FARO_URL` / `VITE_UMAMI_SRC` pointed at it, the consent banner shows and Faro boots as on a first visit, while nothing leaves the machine. Reasoning is documented in `docs/understand/tours.md`.
- `scripts/lighthouse/audit-environment.ts` — Defines what the Lighthouse audit build is given: the environment variables (all URLs pointing at loopback) and the list of container-start generator scripts to run. It is split out of `build.ts` so the unit suite can import it without running the build.
- `scripts/lighthouse/baseline.ts` — Defines the committed Lighthouse timing baseline and the "ratchet" that updates it. A number is recorded only when it improves, a new case is recorded at its first measurement, and raising a number is meant to be a person's commit with a reason. The module states that nothing in it gates (D3): timing is a report, not a verdict. It mirrors the rule in `scripts/mutation/baseline.ts`.
- `scripts/lighthouse/build.ts` — A script (run with `tsx`) that produces what the Lighthouse audit serves: a production Vite build in the audit build directory, plus the files a container normally writes at start (`config.js`, `security.txt`, `robots.txt`), generated by the real entrypoint scripts. This way Lighthouse audits exactly what production serves and there is no second copy of the key whitelist. It uses its own build rather than `build:e2e`, because `build:e2e` enables response validation, which would be measured as app cost.
- `scripts/lighthouse/chrome.ts` — Launches the Chrome instance used for Lighthouse audits with an "egress lock": nothing may leave the machine during an audit. It combines `chrome-launcher`'s default flags (no background networking, component updates, sync, or phishing checks) with extra flags that refuse non-loopback hostnames and addresses, then attaches Puppeteer to the running browser.
- `scripts/lighthouse/collect.ts` — The I/O half of the Lighthouse runner. For each audit case it drives Chrome (via Puppeteer), optionally signs in as a seeded persona, runs the case's `prepare` step, then runs Lighthouse several times and returns the reports. Each case gets its own browser context, so cookies from a signed-in case never leak into the next one. Lighthouse 13 keeps cookies and storage across runs but clears the HTTP cache, so each run is a cold-cache load of a signed-in visitor.
- `scripts/lighthouse/evaluate.ts` — Pure, I/O-free module that turns the Lighthouse reports of every test case into hard failures, report-only warnings and per-metric medians. It encodes decision D3 (`docs/understand/tours.md`): structure and audit failures gate the run, while timing and CLS only produce warning rows.
- `scripts/lighthouse/pull-baseline.ts` — A CLI script (run via `npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run and writes it to the baseline path exported by `scripts/lighthouse/baseline.ts`. The nightly job has no write access, so it uploads the proposed baseline as a CI artifact. This script lets a developer fetch it, review the diff, and commit it. Its header comment points to the `baseline-and-ratchet` section of the project's Lighthouse build docs.
- `scripts/lighthouse/route.ts` — Resolves a Lighthouse case's route by replacing `{subject:<name>}` placeholders with row ids that the backend publishes at `/__test/scenario`. For example, `{subject:product.rich}` becomes that row's id. The module is pure: it does no I/O and only transforms strings.
- `scripts/lighthouse/run.ts` — Executable entry point (`tsx`) for the Lighthouse audit, run via `npm run test:lighthouse`. It discovers all audit cases, measures each one several times in a headless browser against the running demo backend, evaluates the results against a stored baseline, writes reports and a summary, and sets the process exit code. The build and both servers are started by the npm script, not by this file.
- `scripts/lighthouse/settings.ts` — Pure-data module defining what Lighthouse is told when auditing the app: the mobile phone profile, which categories to run, which audits to skip, and the flags that keep it quiet. Kept free of side effects so a unit test can pin the profile to Lighthouse's own preset. Reasoning is documented in `docs/understand/tours.md`.
- `scripts/lighthouse/summary.ts` — Renders the human-readable summary of a Lighthouse evaluation as a Markdown table. The output is used in the terminal, the report folder, and the nightly's step summary. The module is pure: it takes data in and returns a string.
- `scripts/lighthouse/update-baseline.ts` — A small CLI script (run via `npm run test:lighthouse:baseline`) that ratchets the Lighthouse baseline file (at `LIGHTHOUSE_BASELINE_PATH`, defined in `scripts/lighthouse/baseline.ts`) using the proposed baseline written by the last Lighthouse run. It does not commit anything; the diff is meant to be reviewed and committed manually.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
