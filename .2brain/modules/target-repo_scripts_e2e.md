---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/e2e/
files: 34
updated: 2026-12-19T04:52:39.860966+00:00
---

# scripts/e2e/

## Purpose

`scripts/e2e/` holds the Node-side support code for the Cypress end-to-end suite. It covers sharded test running, spec discovery and balancing, port and environment handling, CI helpers for the live profile, and the pure helper logic that specs and `cypress.config.ts` rely on. Most files are deliberately free of Cypress and DOM dependencies, so the unit suite can test them without a browser.

## Key parts

- **Sharded runner**
  - `run-shards.ts` is the worker behind `npm run test:e2e`. It runs specs in parallel shards against one built preview server, and each shard gets its own demo backend.
  - `shard-balancer.ts` does the LPT bin-packing.
  - `spec-durations.ts` supplies per-spec weights.
  - `write-spec-seconds.ts` refreshes the committed seconds table.
  - `shard-process.ts` is the no-progress watchdog around each shard process.
  - `shard-verdict.ts` decides whether a shard really passed.
- **Live/nightly CI helpers**
  - `live-shard.ts` and `print-live-shard.ts` compute and print each matrix job's spec slice.
  - `touched-specs.ts` picks the specs a PR has reason to run.
  - `live-rate-limit-guard.ts` is a pre-flight check for live runs.
  - `reset-command.ts` expands the `LIVE_RESET_COMMAND` template.
  - `antibot-backend.ts` holds the shared config for the antibot (altcha) backend variant.
- **Spec and config plumbing**
  - `cypress-spec-globs.ts` is the single source of truth for where specs live: `tests/e2e/specs` and `src/modules/*/tests/e2e`.
  - `module-tasks.ts` merges the per-module `tasks.ts` Cypress tasks.
  - `browser-launch.ts` holds the launch tweaks (window size, headless pointer) that `cypress.config.ts` composes.
  - `ports.ts` and `with-ports.ts` handle port env vars and the `{E2E_APP_PORT}` / `{E2E_BACKEND_PORT}` placeholders.
  - `viewports.ts` is the layout size matrix.
- **Flaky-test reporting**
  - `flaky-report.ts` records tests that passed only after a retry and prints them as warnings.
  - `report-flaky.ts` is the CLI that prints them for runs that skip `run-shards.ts`.
- **Pure assertion and failure helpers**
  - `contract-mismatch.ts` recognises the app's contract-mismatch `console.error`.
  - `declared-statuses.ts` reads the OpenAPI-declared statuses for an operation.
  - `step-prefix.ts` adds the `[step: …]` prefix to failure messages.
  - `shot-size.ts` guards against wrongly sized visual baselines.
  - `layout-findings.ts` and `touch-findings.ts` hold the layout-sweep and touch-reachability rules.
- **Fixtures for external behaviour**
  - `device-session.ts` simulates a second device with plain `fetch`.
  - `totp.ts` computes TOTP codes.
  - `mail-filters.ts` and `mail-message.ts` give one spec the same view of the demo outbox and a live Mailpit inbox.
  - `webhook-sink.ts`, `webhook-tls.ts` and `webhook-demo-secret.ts` provide the demo HTTPS webhook receiver, its certificates and the demo signing secret.
  - `webhook-tester.ts` reads captured webhooks from `webhook-tester` and returns them in the sink's shape.

## How it connects

- `cypress.config.ts` at the repository root composes `browser-launch.ts`, the spec globs, the module tasks, the viewports and the ports.
- Specs and support code in `tests/support/e2e/` import many of these helpers. The DOM collector in `tests/support/e2e/layout-checks.ts` is judged by `layout-findings.ts`.
- Domain modules under `src/modules/*/tests/e2e/` add their specs and `tasks.ts` files, which `module-tasks.ts` and `cypress-spec-globs.ts` discover.
- CI workflows such as `e2e-live.yml` and `ci.yml` call the shard-printing, touched-spec, flaky-report and guard scripts. `package.json` scripts call `run-shards.ts`, `with-ports.ts` and `write-spec-seconds.ts`.
- `scripts/pairing/` supports running the app against its paired backend, and the demo secret mirrors the backend's `WEBHOOK_DEMO_SECRET`. The other listed modules (`scripts/audit/`, `scripts/lighthouse/`, `src/infrastructure/http/`, `src/infrastructure/utils/`) are neighbouring dependency-graph entries. The provided evidence doesn't describe those relationships in detail.

## Where to start

- `run-shards.ts`: the main entry point. It shows how the preview server, per-shard backends, balancing and verdicts fit together.
- `cypress-spec-globs.ts`: it defines where specs live, so it's the quickest way to see how the suite is organised.

## Connected modules
```mermaid
flowchart LR
    m_scripts_e2e["scripts/e2e/"]
    m_scripts["scripts/<br/>17 files"]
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
- `scripts/e2e/cypress-spec-globs.ts` — Single source of truth for where Cypress specs live. The spec set is needed in several places that can't share a world, and a wrong glob fails silently. Cypress intersects `--spec` with `specPattern`, so specs outside the pattern can't run even when named, and a glob that is too shallow quietly schedules fewer specs while the run stays green. Specs live in two homes: the cross-cutting suite in `tests/e2e/specs`, and domain specs under `src/modules/*/tests/e2e`, so deleting a module removes its specs too.
- `scripts/e2e/declared-statuses.ts` — Determines which HTTP status codes the OpenAPI contract declares for a single operation. It guards stubbed failure rows in e2e tests: a stub that returns a status the contract never lists for that operation exercises a branch the server cannot produce, which is spec drift. The function is pure over the YAML text, so unit tests can cover it without a browser.
- `scripts/e2e/device-session.ts` — Simulates a "second device" for end-to-end tests using plain Node `fetch`, outside the browser. Each device logs in on its own and keeps its own session cookie (and, in `jwt` mode, access token). This leaves the Cypress page's session untouched. Specs can then check that a logout-everywhere or password reset invalidates the other device, by seeing its refresh fail. The file has no Cypress dependency, so unit tests can cover it without a browser.
- `scripts/e2e/flaky-report.ts` — Collects and reports e2e tests that passed only after a retry. `cypress.config.ts` allows one retry in `cypress run`, which would otherwise let flaky tests go green silently. This module records those retry-passes to a shared file during the run and prints them at the end. It is deliberately fail-soft: flaky tests are surfaced as warnings and never fail the run.
- `scripts/e2e/layout-findings.ts` — Holds the browser-free rules of the layout sweep: the shape of a finding, which findings block a run, how a case accepts one, and how a failure message reads. The DOM-facing collector lives in `tests/support/e2e/layout-checks.ts`, and this file judges what it produces. The split keeps the rules unit-testable without a DOM.
- `scripts/e2e/live-rate-limit-guard.ts` — A pre-flight guard for live-profile Cypress E2E runs. The backend keeps rate-limit counters in Redis only when `NODE_RATE_LIMIT_REDIS_URL` is set. Otherwise the counters live in the backend process, where the between-spec reseed (`LIVE_RESET_COMMAND`, run via `cy.exec`) cannot clear them. `cy.exec` swallows the reseed's warning, so the failure would surface late: the seeded customer's sixth card payment gets a 429 and the journey times out waiting for `payment-status`. This guard fails fast with one clear error at the start of the run instead.
- `scripts/e2e/live-shard.ts` — Decides which spec files each CI matrix job runs in the nightly live E2E run. Live jobs can't share a database, so each job has its own services and runs its slice sequentially. This file only computes the slices. It uses the same balancing as the demo shards (`shard-balancer.ts`), so the slices finish at about the same time.
- `scripts/e2e/mail-filters.ts` — Provides predicate factories used as `matches` arguments to pick which of an address's emails a spec means. The demo outbox records the template name and locale of each send, while a live SMTP inbox only has the rendered message. Each matcher therefore defines what it does when the email lacks that metadata, so the same spec runs on both profiles. The file is pure and lives outside `tests/support/e2e/` so unit tests can cover it without a browser.
- `scripts/e2e/mail-message.ts` — Converts an email fetched from Mailpit (the SMTP inbox used in CI against a live backend) into the same shape the e2e specs already use for the demo backend's outbox. This lets one spec run against both profiles without caring which one produced the email. The module is pure and kept outside `tests/support/e2e/` so unit tests can cover the parsing without a browser.
- `scripts/e2e/module-tasks.ts` — Discovers and merges the Node-side Cypress tasks that individual modules contribute. A module that needs a task writes a tasks file at `src/modules/<name>/tests/e2e/tasks.ts` and exports `e2eTasks`. Deleting the module removes its tasks, and `cypress.config.ts` doesn't name any of them. The file doesn't import Cypress, so the unit suite can test it without a browser.
- `scripts/e2e/ports.ts` — Single source of truth for every port a local e2e run listens on. Each port comes from its own environment variable (documented in `.env-example` under "e2e ports"), with today's number as the default. Values are read at call time rather than import time, because launchers load `.env` after their imports have run.
- `scripts/e2e/print-live-shard.ts` — A CLI script (run with `tsx`) that prints one nightly live-E2E slice as a comma-separated list of spec files, suitable for Cypress's `--spec` argument. It exists so the `e2e-live.yml` matrix can feed each job its share of the functional specs (or the antibot spec set) to `npm run test:e2e:live`.
- `scripts/e2e/report-flaky.ts` — A tiny `tsx` executable script that prints the tests from the last Cypress run that passed only after a retry. It covers runs that do not go through `run-shards.ts` (the live profile, a single spec). A CI step calls it after Cypress, whatever the Cypress outcome.
- `scripts/e2e/reset-command.ts` — Turns the `LIVE_RESET_COMMAND` template into the concrete shell command that gets run to restore a scenario. The command carries a `{scenario}` placeholder where the backend takes the scenario name as a positional argument. `{backend}` and `{describeTo}` are already filled in earlier, so the scenario, which varies per call, is filled in here at restore time.
- `scripts/e2e/run-shards.ts` — Worker behind `npm run test:e2e`. It runs the Cypress e2e specs in parallel shards against one built preview server (not a dev server, which compiles routes on demand and causes timing flakes). Each shard gets its own demo backend with an in-memory Mongo, so `cy.restore()` in one shard cannot affect another. Specs are balanced by measured durations to cut wall-clock time.
- `scripts/e2e/shard-balancer.ts` — The pure, unit-testable half of `run-shards.ts`. It holds the measured-duration table and the LPT (longest-processing-time) bin-packing that assigns e2e spec files to shards. Process orchestration stays in `run-shards.ts`. This file has only the balancing logic, so tests can exercise it directly.
- `scripts/e2e/shard-process.ts` — Spawns a single E2E shard's process under a no-progress watchdog. It exists because a hung Cypress prints nothing and never exits, which once stalled the gate for over an hour. The child runs in its own process group so a kill reaches Cypress and the browser, not just the `npx` wrapper.
- `scripts/e2e/shard-verdict.ts` — Pure logic that decides whether an E2E (Cypress) shard really passed. It combines exit code, terminating signal, watchdog "hung" status, and the number of specs Cypress reported finishing into a single verdict. It exists because a shard killed externally or hung until a wrapper gave up could exit 0 with most specs never run, which previously produced a false green gate.
- `scripts/e2e/shot-size.ts` — Guard that stops a clamped or wrongly scaled screenshot from being recorded as a visual baseline. It compares a screenshot's pixel size to the page's own viewport size and reports a human-readable reason when they differ.
- `scripts/e2e/spec-durations.ts` — Supplies per-spec measured durations to the e2e shard balancer. Weights are keyed by a spec's full relative path rather than its basename, so same-named specs (e.g. the many `a11y.cy.ts` files) can have different costs. It records durations from Cypress runs, reads them back, and merges them with committed medians and the hand-written `SECONDS` table.
- `scripts/e2e/step-prefix.ts` — Defines how a `cy.step()` name is attached to a failure message: as a `[step: <name>]` prefix on the first line. It is kept pure (no Cypress dependency) so it can be unit tested. The `fail` event that calls it can't be asserted on from inside a spec, because a global handler that rethrows also ends the test.
- `scripts/e2e/totp.ts` — Computes the six-digit TOTP code an authenticator app would show, so Cypress journeys can enrol a secret and then sign in with it. It is pure of Cypress and lives outside `tests/support/e2e/`, so the unit suite can test it without a browser. Per its header comment, it runs in Cypress' Node process rather than in the browser bundle, and uses the same `otplib` major as the verifying backend.
- `scripts/e2e/touch-findings.ts` — A pure, DOM-free classifier for touch-reachability: given plain `TouchProbe` records describing a page, it reports what a finger cannot reach (hover-only or hidden controls, data only in `title` attributes, and so on). It is split from the DOM collector so the rules can be unit tested without a browser.
- `scripts/e2e/touched-specs.ts` — A CLI script that prints, as a comma-separated `--spec` value, the live Cypress specs a pull request has reason to run. It prints nothing when no spec applies. `e2e-live.yml` passes the output to `npm run test:e2e:live` when ci.yml supplies `touched-base`. The full run stays on the `e2e-live.yml` cron, and a push keeps the `@smoke` tier.
- `scripts/e2e/viewports.ts` — Single source of truth for the layout matrix: the device sizes every browser suite lays the app out at. It is pure data (no `cy`, no DOM), so Cypress support code, `cypress.config.ts`, Vitest and Node report tools can all import it. The file's module comment points to a separate document for the reasoning behind each size, but that document is not part of this page.
- `scripts/e2e/webhook-demo-secret.ts` — Exports the signing secret of the seeded demo webhook subscription as a single constant. The value mirrors the backend's `WEBHOOK_DEMO_SECRET` (in `<paired-backend>/scenarios/webhooks.ts`) and is a fixed, public demo value. Its `whsec_` half decodes to `"demo-webhook-secret-do-not-use-in-production"`.
- `scripts/e2e/webhook-sink.ts` — An HTTPS webhook receiver hosted inside the Cypress node process for the demo profile. The demo backend has no message broker, so nothing delivers webhooks on its own. However, an admin can replay a delivery, which POSTs synchronously to the subscription's URL. The seeded subscription points at the backend's `NODE_WEBHOOK_DEMO_SINK_URL`, and this sink is the listener behind that URL. Specs can read what arrived and check its signature. It is free of Cypress imports and lives outside `tests/support/e2e/` so the unit suite can test it directly.
- `scripts/e2e/webhook-tester.ts` — Reads what a `webhook-tester` session has captured for the live e2e profile. The demo profile hosts its own sink (`scripts/e2e/webhook-sink.ts`), while the live profile runs the real `tarampampam/webhook-tester` container behind a TLS proxy. This file converts the tester's HTTP API output into the same shape the sink returns, so journeys can read either receiver the same way. It has no Cypress dependency and sits outside `tests/support/e2e/` so the unit suite can test it.
- `scripts/e2e/webhook-tls.ts` — Provides the TLS material for the demo webhook sink: a test CA plus a leaf certificate for `127.0.0.1` signed by that CA. Because every webhook URL is `https://`, a loopback receiver needs a certificate the backend trusts. The file lives alone so the code that serves the certificate and the code that reads it share a single reading of the PEM files.
- `scripts/e2e/with-ports.ts` — A small CLI wrapper that runs a command with the e2e port placeholders `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` replaced by real values. `npm run` doesn't read `.env` and `package.json` scripts can't express defaults. Scripts that need a port (e.g. `start-server-and-test` URLs, `vite preview --port`) therefore write a placeholder, and this wrapper fills it in before running the command unchanged.
- `scripts/e2e/write-spec-seconds.ts` — A CLI script (run via `npm run e2e:spec-seconds -- --mode <jwt|cookie> [<durations.jsonl>]`) that refreshes one session mode's table in the per-spec seconds file, whose path is `SPEC_SECONDS_FILE` from `./spec-durations`. It builds the table from an e2e durations report. It computes the median seconds per functional spec, drops specs that no longer exist, and writes the result back. The output is meant to be committed.

---
[[target-repo_INDEX|← target-repo index]]
