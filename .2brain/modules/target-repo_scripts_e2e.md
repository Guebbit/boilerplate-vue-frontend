---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/e2e/
files: 33
updated: 2026-12-14T09:35:39.729828+00:00
---

# scripts/e2e/

## Purpose

`scripts/e2e/` holds the Node-side support code for the Cypress end-to-end suite. It covers running specs in balanced parallel shards, CI live-profile helpers, and flaky-test reporting. It also contains small pure helpers that specs and `cypress.config.ts` import: ports, viewports, mail parsing, webhook receivers, TOTP and second-device sessions. Most files have no Cypress dependency, so the Vitest unit suite can test them without a browser.

## Key parts

- **Shard orchestration**
  - `run-shards.ts` is the worker behind `npm run test:e2e`. It runs specs in parallel against one built preview server, with one demo backend per shard.
  - `shard-balancer.ts` does LPT bin-packing of specs into shards.
  - `spec-durations.ts` records, reads and takes medians of measured durations, keyed by full repo-relative spec path.
  - `write-spec-seconds.ts` refreshes the committed per-spec seconds table.
  - `shard-process.ts` spawns a shard under a no-progress watchdog, in its own process group.
  - `shard-verdict.ts` combines exit code, signal, hung status and finished-spec count into a pass/fail verdict.
- **Live profile / CI**
  - `live-shard.ts` and `print-live-shard.ts` compute the nightly live-matrix slices and print them for `--spec`.
  - `live-rate-limit-guard.ts` is a pre-flight check for backend rate-limit counters (Redis-backed).
  - `reset-command.ts` fills in the `{scenario}` placeholder of `LIVE_RESET_COMMAND`.
  - `antibot-backend.ts` holds the shared config for the antibot (`altcha`) backend variant.
- **Config and environment**
  - `ports.ts` reads each e2e port from its env var, at call time.
  - `with-ports.ts` substitutes the `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders in a command.
  - `cypress-spec-globs.ts` is the single source of truth for spec locations.
  - `browser-launch.ts` composes the window-size and headless-pointer tweaks used by the single `before:browser:launch` handler.
  - `module-tasks.ts` discovers each module's `tests/e2e/tasks.ts` `e2eTasks` at run time.
  - `viewports.ts` defines the layout matrix.
- **Flaky tracking**
  - `flaky-report.ts` records tests that passed only after a retry and prints them as warnings that never fail the run.
  - `report-flaky.ts` is the CLI that prints them.
- **Failure and finding rules (pure)**
  - `contract-mismatch.ts` is the predicate for the app's contract-mismatch `console.error`.
  - `declared-statuses.ts` reads the HTTP statuses the OpenAPI contract declares for an operation, to catch spec drift in stubbed failures.
  - `step-prefix.ts` formats the `[step: <name>]` failure prefix.
  - `layout-findings.ts` and `touch-findings.ts` hold the layout-sweep and touch-reachability rules.
  - `shot-size.ts` stops wrongly sized screenshots becoming visual baselines.
- **Test fixtures and external services**
  - `device-session.ts` simulates a second device with plain `fetch`.
  - `totp.ts` computes six-digit TOTP codes.
  - `mail-message.ts` converts Mailpit emails to the demo outbox shape.
  - `mail-filters.ts` provides `matches` predicates that work on both profiles.
  - `webhook-sink.ts` and `webhook-tls.ts` are the demo profile's HTTPS receiver and its test CA and leaf cert.
  - `webhook-tester.ts` reads captures from the live `webhook-tester` and returns them in the sink's shape.
  - `webhook-demo-secret.ts` holds the seeded demo webhook signing secret.

## How it connects

- `cypress.config.ts` at the repository root and the support code in `tests/support/e2e/` import these helpers: the browser-launch tweaks, spec globs, module tasks, viewports, TOTP, the flaky hooks and the step prefix. Each module's own `tests/e2e/tasks.ts` is picked up through `module-tasks.ts`.
- `scripts/pairing/paired-backend-path.ts` fills in `{backend}` and `{describeTo}` in `LIVE_RESET_COMMAND`. `reset-command.ts` then fills in the scenario at restore time.
- Webhook helpers mirror the paired backend's `WEBHOOK_DEMO_SECRET` and point at its `NODE_WEBHOOK_DEMO_SINK_URL`.
- Other scripts in `scripts/` (such as `scripts/audit/` and `scripts/lighthouse/`) are listed as dependencies. Which of their helpers this module uses is not stated here.
- `.env-example` documents the e2e ports. `e2e-live.yml` and other CI steps call `print-live-shard.ts` and `report-flaky.ts`.

## Where to start

- `run-shards.ts`: how `npm run test:e2e` works, with `shard-balancer.ts` and `shard-verdict.ts` for the balancing and pass/fail logic.
- `cypress-spec-globs.ts` and `ports.ts`: the shared definitions that the rest of the suite and its tooling agree on.

## Connected modules
```mermaid
flowchart LR
    m_scripts_e2e["scripts/e2e/"]
    m_scripts["scripts/<br/>14 files"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_scripts_e2e --- m_scripts
    m_scripts_e2e --- m_scripts_audit
    m_scripts_e2e --- m_scripts_lighthouse
    m_scripts_e2e --- m_scripts_pairing
    m_scripts_e2e --- m_src_infrastructure_http
    m_scripts_e2e --- m_src_infrastructure_utils
    style m_scripts_e2e stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_pairing|scripts/pairing/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `scripts/e2e/antibot-backend.ts` — Defines the configuration for the "antibot" variant of the demo backend: the same demo backend, but with its human-challenge provider switched on. It uses `altcha`, a self-hosted proof-of-work provider, so no vendor or network is needed. The file exists so every place that boots an antibot backend uses identical settings.
- `scripts/e2e/browser-launch.ts` — Holds the logic for what the single `before:browser:launch` handler in `cypress.config.ts` does to a browser. Cypress keeps only the last handler registered for that event, so each launch tweak is written here as a pure function and the config composes them. There are two tweaks: the window size, and the pointer a headless Chromium reports.
- `scripts/e2e/contract-mismatch.ts` — Holds the pure predicate that decides whether a single `console.error` call is the app's contract-mismatch diagnostic. The global Cypress hook in `tests/support/e2e/commands.ts` uses it to turn that line into a failed test. It has no Cypress or window dependency, so unit tests can cover the cases directly.
- `scripts/e2e/cypress-spec-globs.ts` — Single source of truth for where Cypress specs live. It exports glob arrays that every consumer needing to agree on the spec set reads. A glob that is wrong fails silently: Cypress intersects `--spec` with `specPattern`, so a spec outside the pattern can't be run even when named explicitly. A glob that is too shallow just schedules fewer specs while the run stays green.
- `scripts/e2e/declared-statuses.ts` — Determines which HTTP status codes the OpenAPI contract declares for a single operation. It guards stubbed failure rows in e2e tests: a stub that returns a status the contract never lists for that operation exercises a branch the server cannot produce, which is spec drift. The function is pure over the YAML text, so unit tests can cover it without a browser.
- `scripts/e2e/device-session.ts` — Simulates a "second device" for end-to-end tests using plain Node `fetch`, outside the browser. Each device logs in on its own and keeps its own session cookie (and, in `jwt` mode, access token). This leaves the Cypress page's session untouched. Specs can then check that a logout-everywhere or password reset invalidates the other device, by seeing its refresh fail. The file has no Cypress dependency, so unit tests can cover it without a browser.
- `scripts/e2e/flaky-report.ts` — Collects and reports e2e tests that passed only after a retry. `cypress.config.ts` allows one retry in `cypress run`, which would otherwise let flaky tests go green silently. This module records those retry-passes to a shared file during the run and prints them at the end. It is deliberately fail-soft: flaky tests are surfaced as warnings and never fail the run.
- `scripts/e2e/layout-findings.ts` — Holds the browser-free rules of the layout sweep: what a layout finding is, which findings block a run, how a test case accepts a finding, and how a failure message reads. It is kept apart from the DOM-touching collector so these rules can be unit tested without a page.
- `scripts/e2e/live-rate-limit-guard.ts` — A pre-flight guard for live-profile Cypress E2E runs. The backend keeps rate-limit counters in Redis only when `NODE_RATE_LIMIT_REDIS_URL` is set. Otherwise the counters live in the backend process, where the between-spec reseed (`LIVE_RESET_COMMAND`, run via `cy.exec`) cannot clear them. `cy.exec` swallows the reseed's warning, so the failure would surface late: the seeded customer's sixth card payment gets a 429 and the journey times out waiting for `payment-status`. This guard fails fast with one clear error at the start of the run instead.
- `scripts/e2e/live-shard.ts` — Decides which spec files each job of the nightly live E2E CI matrix runs. Live shards can't share a database, so each job has its own services and runs its slice sequentially. This file only computes the slices, using the same balancing as the demo shards (`shard-balancer.ts`) so the slices finish at about the same time.
- `scripts/e2e/mail-filters.ts` — Provides predicate factories used as `matches` arguments to pick which of an address's emails a spec means. The demo outbox records the template name and locale of each send, while a live SMTP inbox only has the rendered message. Each matcher therefore defines what it does when the email lacks that metadata, so the same spec runs on both profiles. The file is pure and lives outside `tests/support/e2e/` so unit tests can cover it without a browser.
- `scripts/e2e/mail-message.ts` — Converts an email fetched from Mailpit (the SMTP inbox used in CI against a live backend) into the same shape the e2e specs already use for the demo backend's outbox. This lets one spec run against both profiles without caring which one produced the email. The module is pure and kept outside `tests/support/e2e/` so unit tests can cover the parsing without a browser.
- `scripts/e2e/module-tasks.ts` — Discovers and merges the Node-side Cypress tasks that individual modules contribute, at run time. A module that needs a task writes `src/modules/<name>/tests/e2e/tasks.ts` and exports `e2eTasks`. Deleting the module removes its tasks too, so `cypress.config.ts` never has to name them. The file has no Cypress dependency, so the unit suite can test it without a browser.
- `scripts/e2e/ports.ts` — Single source of truth for every port a local e2e run listens on. Each port comes from its own environment variable (documented in `.env-example` under "e2e ports"), with today's number as the default. Values are read at call time rather than import time, because launchers load `.env` after their imports have run.
- `scripts/e2e/print-live-shard.ts` — A CLI script (run with `tsx`) that prints one nightly live-E2E slice as a comma-separated list of spec files, suitable for Cypress's `--spec` argument. It exists so the `e2e-live.yml` matrix can feed each job its share of the functional specs (or the antibot spec set) to `npm run test:e2e:live`.
- `scripts/e2e/report-flaky.ts` — A tiny `tsx` executable script that prints the tests from the last Cypress run that passed only after a retry. It covers runs that do not go through `run-shards.ts` (the live profile, a single spec). A CI step calls it after Cypress, whatever the Cypress outcome.
- `scripts/e2e/reset-command.ts` — Turns the `LIVE_RESET_COMMAND` template into the concrete shell command that `cy.restore(scenario)` runs. The command carries a `{scenario}` placeholder where the backend takes the scenario name as a positional argument. `{backend}` and `{describeTo}` are already filled in earlier by `scripts/pairing/paired-backend-path.ts`. The scenario varies per call, so this file fills it in at restore time.
- `scripts/e2e/run-shards.ts` — Worker behind `npm run test:e2e`. It runs the Cypress e2e specs in parallel shards against one built preview server (not a dev server, which compiles routes on demand and causes timing flakes). Each shard gets its own demo backend with an in-memory Mongo, so `cy.restore()` in one shard cannot affect another. Specs are balanced by measured durations to cut wall-clock time.
- `scripts/e2e/shard-balancer.ts` — The pure, unit-testable half of `run-shards.ts`: a table of measured per-spec durations and an LPT (longest-processing-time) bin-packing routine that assigns e2e spec files to shards. It is separated from the process orchestration so the balancing logic can be tested directly.
- `scripts/e2e/shard-process.ts` — Spawns a single E2E shard's process under a no-progress watchdog. It exists because a hung Cypress prints nothing and never exits, which once stalled the gate for over an hour. The child runs in its own process group so a kill reaches Cypress and the browser, not just the `npx` wrapper.
- `scripts/e2e/shard-verdict.ts` — Pure logic that decides whether an E2E (Cypress) shard really passed. It combines exit code, terminating signal, watchdog "hung" status, and the number of specs Cypress reported finishing into a single verdict. It exists because a shard killed externally or hung until a wrapper gave up could exit 0 with most specs never run, which previously produced a false green gate.
- `scripts/e2e/shot-size.ts` — Guard that stops a clamped or wrongly scaled screenshot from being recorded as a visual baseline. It compares a screenshot's pixel size to the page's own viewport size and reports a human-readable reason when they differ.
- `scripts/e2e/spec-durations.ts` — Supplies the per-spec timing data the e2e shard balancer uses to weigh specs. It records measured Cypress spec durations to an append-only JSONL report, reads them back, computes medians, and resolves a final seconds-per-spec lookup. Weights are keyed by full repo-relative spec path rather than basename, so same-named specs (e.g. the many `a11y.cy.ts` files) get distinct weights.
- `scripts/e2e/step-prefix.ts` — Defines how a `cy.step()` name is attached to a failure message: as a `[step: <name>]` prefix on the first line. It is kept pure (no Cypress dependency) so it can be unit tested. The `fail` event that calls it can't be asserted on from inside a spec, because a global handler that rethrows also ends the test.
- `scripts/e2e/totp.ts` — Computes the six-digit TOTP code an authenticator app would show, so Cypress journeys can enrol a secret and then sign in with it. It is pure of Cypress and lives outside `tests/support/e2e/`, so the unit suite can test it without a browser. Per its header comment, it runs in Cypress' Node process rather than in the browser bundle, and uses the same `otplib` major as the verifying backend.
- `scripts/e2e/touch-findings.ts` — A pure, DOM-free classifier for touch-reachability: given plain `TouchProbe` records describing a page, it reports what a finger cannot reach (hover-only or hidden controls, data only in `title` attributes, and so on). It is split from the DOM collector so the rules can be unit tested without a browser.
- `scripts/e2e/viewports.ts` — Single source of truth for the layout matrix: the device sizes every browser suite lays the app out at. It is pure data (no `cy`, no DOM), so Cypress support code, `cypress.config.ts`, Vitest and Node report tools can all import it. The file's module comment points to a separate document for the reasoning behind each size, but that document is not part of this page.
- `scripts/e2e/webhook-demo-secret.ts` — Exports the signing secret of the seeded demo webhook subscription as a single constant. The value mirrors the backend's `WEBHOOK_DEMO_SECRET` (in `<paired-backend>/scenarios/webhooks.ts`) and is a fixed, public demo value. Its `whsec_` half decodes to `"demo-webhook-secret-do-not-use-in-production"`.
- `scripts/e2e/webhook-sink.ts` — An HTTPS webhook receiver hosted inside the Cypress node process for the demo profile. The demo backend has no message broker, so nothing delivers webhooks on its own. However, an admin can replay a delivery, which POSTs synchronously to the subscription's URL. The seeded subscription points at the backend's `NODE_WEBHOOK_DEMO_SINK_URL`, and this sink is the listener behind that URL. Specs can read what arrived and check its signature. It is free of Cypress imports and lives outside `tests/support/e2e/` so the unit suite can test it directly.
- `scripts/e2e/webhook-tester.ts` — Reads what a `webhook-tester` session has captured for the live e2e profile. The demo profile hosts its own sink (`scripts/e2e/webhook-sink.ts`), while the live profile runs the real `tarampampam/webhook-tester` container behind a TLS proxy. This file converts the tester's HTTP API output into the same shape the sink returns, so journeys can read either receiver the same way. It has no Cypress dependency and sits outside `tests/support/e2e/` so the unit suite can test it.
- `scripts/e2e/webhook-tls.ts` — Provides the TLS material for the demo webhook sink: a test CA plus a leaf certificate for `127.0.0.1` signed by that CA. Because every webhook URL is `https://`, a loopback receiver needs a certificate the backend trusts. The file lives alone so the code that serves the certificate and the code that reads it share a single reading of the PEM files.
- `scripts/e2e/with-ports.ts` — A small CLI wrapper that runs a command with the e2e port placeholders `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` replaced by real values. `npm run` doesn't read `.env` and `package.json` scripts can't express defaults. Scripts that need a port (e.g. `start-server-and-test` URLs, `vite preview --port`) therefore write a placeholder, and this wrapper fills it in before running the command unchanged.
- `scripts/e2e/write-spec-seconds.ts` — A CLI script (run via `npm run e2e:spec-seconds -- --mode <jwt|cookie> [<durations.jsonl>]`) that refreshes one session mode's table in the per-spec seconds file, whose path is `SPEC_SECONDS_FILE` from `./spec-durations`. It builds the table from an e2e durations report. It computes the median seconds per functional spec, drops specs that no longer exist, and writes the result back. The output is meant to be committed.

---
[[target-repo_INDEX|← target-repo index]]
