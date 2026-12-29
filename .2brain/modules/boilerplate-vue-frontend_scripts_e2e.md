---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/e2e/
files: 34
updated: 2026-12-29T05:17:33.202693+00:00
---

# scripts/e2e/

## Purpose

`scripts/e2e/` holds the Node-side support code for the Cypress end-to-end suite. That covers sharded and live test runs, shard balancing and verdicts, flaky-test reporting, port handling, mail and webhook helpers, and the pure rules that specs and support code share. Most files are deliberately free of Cypress and DOM dependencies, so the unit suite can test them without a browser.

## Key parts

- **Run orchestration (demo profile):**
  - `run-shards.ts` is the worker behind `npm run test:e2e`. It runs specs in parallel shards against one built preview server, and each shard gets its own demo backend.
  - `shard-balancer.ts` does the LPT bin-packing.
  - `spec-durations.ts` records, reads and resolves per-spec timing weights. `write-spec-seconds.ts` refreshes the committed seconds table.
  - `shard-process.ts` spawns a shard under a no-progress watchdog.
  - `shard-verdict.ts` decides whether a shard really passed.
- **Live profile and CI:**
  - `live-shard.ts` and `print-live-shard.ts` compute and print the nightly slices.
  - `touched-specs.ts` picks the specs a pull request has reason to run.
  - `live-rate-limit-guard.ts` is a pre-flight check.
  - `reset-command.ts` builds the per-scenario restore command from `LIVE_RESET_COMMAND`.
  - `antibot-backend.ts` defines the antibot (`altcha`) backend configuration.
- **Config helpers for `cypress.config.ts`:**
  - `cypress-spec-globs.ts` defines where specs live.
  - `module-tasks.ts` merges the per-module `tests/e2e/tasks.ts` tasks.
  - `browser-launch.ts` holds the browser-launch tweaks.
  - `viewports.ts` is the layout-matrix source of truth.
  - `ports.ts` defines the e2e ports, read from env at call time.
  - `with-ports.ts` fills port placeholders into command arguments and refuses to run if a port is already answering.
- **Flake and failure reporting:**
  - `flaky-report.ts` records tests that passed only after a retry. `report-flaky.ts` prints them.
  - `step-prefix.ts` adds the `[step: <name>]` prefix to failure messages.
  - `contract-mismatch.ts` detects the app's contract-mismatch `console.error`.
  - `declared-statuses.ts` reads the HTTP statuses the OpenAPI contract declares for an operation.
- **Test-data helpers (mail, webhooks, auth):**
  - `mail-message.ts` converts Mailpit messages into the demo outbox shape. `mail-filters.ts` provides matchers that work on both profiles.
  - `webhook-sink.ts`, `webhook-tls.ts` and `webhook-demo-secret.ts` provide the demo HTTPS webhook receiver, its TLS material and the seeded signing secret.
  - `webhook-tester.ts` reads the live `webhook-tester` session in the same shape.
  - `device-session.ts` simulates a second device with server-side login.
  - `totp.ts` generates TOTP codes.
- **Visual and layout rules:**
  - `layout-findings.ts` holds the layout-sweep finding rules.
  - `touch-findings.ts` classifies touch-reachability.
  - `shot-size.ts` stops wrongly sized screenshots from becoming baselines.

## How it connects

The listed dependencies tell us the module sits under `scripts/` alongside `scripts/demo/`, `scripts/pairing/`, `scripts/audit/` and `scripts/lighthouse/`. The file descriptions support these relationships:

- The demo backend and its scenarios are the paired backend that `run-shards.ts` boots per shard. `webhook-demo-secret.ts` mirrors that backend's `WEBHOOK_DEMO_SECRET`.
- `cypress.config.ts` at the repository root consumes the spec globs, module tasks, browser-launch tweaks, viewports and flaky-report hooks.
- `tests/support/e2e/` (the DOM-facing collectors and the global hooks in `commands.ts`) calls the pure predicates and rules here.
- `src/modules/<name>/tests/e2e/tasks.ts` files are discovered by `module-tasks.ts`.
- The CI workflow `e2e-live.yml` and `package.json` scripts call the CLI entry points here.

I could not confirm from the evidence how `src/infrastructure/http/`, `src/infrastructure/utils/` and the other `scripts/` siblings are used.

## Where to start

- `run-shards.ts` shows how a local `npm run test:e2e` run is assembled. It ties together the balancer, durations, shard process and verdict files.
- `cypress-spec-globs.ts` and `ports.ts` are small shared definitions that most other parts depend on.

## Connected modules
```mermaid
flowchart LR
    m_scripts_e2e["scripts/e2e/"]
    m_scripts["scripts/<br/>9 files"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_demo["scripts/demo/<br/>2 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>20 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_scripts_e2e --- m_scripts
    m_scripts_e2e --- m_scripts_audit
    m_scripts_e2e --- m_scripts_demo
    m_scripts_e2e --- m_scripts_lighthouse
    m_scripts_e2e --- m_scripts_pairing
    m_scripts_e2e --- m_src_infrastructure_http
    m_scripts_e2e --- m_src_infrastructure_utils
    style m_scripts_e2e stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_demo|scripts/demo/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_pairing|scripts/pairing/]] · [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `scripts/e2e/antibot-backend.ts` — Defines the environment and CLI flag that make the demo backend boot with its human-challenge (antibot) provider enabled. It keeps one definition of the "antibot backend" so every place that boots it gets the same configuration. The provider is `altcha`, a self-hosted proof-of-work check that needs no vendor or network access.
- `scripts/e2e/browser-launch.ts` — Holds the logic for what the single `before:browser:launch` handler in `cypress.config.ts` does to a browser. Cypress keeps only the last handler registered for that event, so each launch tweak is written here as a pure function and the config composes them. There are two tweaks: the window size, and the pointer a headless Chromium reports.
- `scripts/e2e/contract-mismatch.ts` — Holds the pure predicate that decides whether a single `console.error` call is the app's contract-mismatch diagnostic. The global Cypress hook in `tests/support/e2e/commands.ts` uses it to turn that line into a failed test. It has no Cypress or window dependency, so unit tests can cover the cases directly.
- `scripts/e2e/cypress-spec-globs.ts` — Single definition of where the Cypress specs live, so every consumer that must agree about the spec set reads the same constants. A wrong glob fails silently: Cypress intersects `--spec` with `specPattern`, so a spec outside the pattern can't be run even when named explicitly. A glob that is too shallow just schedules fewer specs under a green run.
- `scripts/e2e/declared-statuses.ts` — Determines which HTTP status codes the OpenAPI contract declares for a single operation. It guards stubbed failure rows in e2e tests: a stub that returns a status the contract never lists for that operation exercises a branch the server cannot produce, which is spec drift. The function is pure over the YAML text, so unit tests can cover it without a browser.
- `scripts/e2e/device-session.ts` — Simulates a "second device" for E2E journeys by logging in server-side with plain Node `fetch`. The device keeps its own session cookie (and, in `jwt` mode, its access token), so the page's own session in the browser is untouched. Specs use it to prove that logout-everywhere or a password reset invalidates other sessions, by showing the device's refresh failing afterwards. It has no Cypress dependency, so the unit suite can test it without a browser.
- `scripts/e2e/flaky-report.ts` — Collects and reports e2e tests that passed only after a retry. `cypress.config.ts` allows one retry in `cypress run`, which would otherwise let flaky tests go green silently. This module records those retry-passes to a shared file during the run and prints them at the end. It is deliberately fail-soft: flaky tests are surfaced as warnings and never fail the run.
- `scripts/e2e/layout-findings.ts` — Holds the browser-free rules of the layout sweep: the shape of a finding, which findings block a run, how a case accepts one, and how a failure message reads. The DOM-facing collector lives in `tests/support/e2e/layout-checks.ts`, and this file judges what it produces. The split keeps the rules unit-testable without a DOM.
- `scripts/e2e/live-rate-limit-guard.ts` — A pre-flight guard for live-profile Cypress E2E runs. The backend keeps rate-limit counters in Redis only when `NODE_RATE_LIMIT_REDIS_URL` is set. Otherwise the counters live in the backend process, where the between-spec reseed (`LIVE_RESET_COMMAND`, run via `cy.exec`) cannot clear them. `cy.exec` swallows the reseed's warning, so the failure would surface late: the seeded customer's sixth card payment gets a 429 and the journey times out waiting for `payment-status`. This guard fails fast with one clear error at the start of the run instead.
- `scripts/e2e/live-shard.ts` — Decides which spec files each CI matrix job runs in the nightly live E2E run. Live jobs can't share a database, so each job has its own services and runs its slice sequentially. This file only computes the slices. It uses the same balancing as the demo shards (`shard-balancer.ts`), so the slices finish at about the same time.
- `scripts/e2e/mail-filters.ts` — Provides predicate factories used as `matches` arguments to pick which of an address's emails a spec means. The demo outbox records the template name and locale of each send, while a live SMTP inbox only has the rendered message. Each matcher therefore defines what it does when the email lacks that metadata, so the same spec runs on both profiles. The file is pure and lives outside `tests/support/e2e/` so unit tests can cover it without a browser.
- `scripts/e2e/mail-message.ts` — Converts an email fetched from Mailpit (the SMTP inbox used in CI against a live backend) into the same shape the e2e specs already use for the demo backend's outbox. This lets one spec run against both profiles without caring which one produced the email. The module is pure and kept outside `tests/support/e2e/` so unit tests can cover the parsing without a browser.
- `scripts/e2e/module-tasks.ts` — Discovers and merges the Node-side Cypress tasks that individual modules contribute, so `cypress.config.ts` doesn't have to name them. A module that needs a task writes a `tests/e2e/tasks.ts` file inside its own folder under `src/modules/<name>/` and exports `e2eTasks`. Deleting the module removes its tasks too. The file has no Cypress dependency, so unit tests can exercise it without a browser.
- `scripts/e2e/ports.ts` — Single source of truth for every port a local e2e run listens on. Each port comes from its own environment variable (documented in `.env-example` under "e2e ports"), with today's number as the default. Values are read at call time rather than import time, because launchers load `.env` after their imports have run.
- `scripts/e2e/print-live-shard.ts` — A CLI script (run with `tsx`) that prints one nightly live-E2E slice as a comma-separated list of spec files, suitable for Cypress's `--spec` argument. It exists so the `e2e-live.yml` matrix can feed each job its share of the functional specs (or the antibot spec set) to `npm run test:e2e:live`.
- `scripts/e2e/report-flaky.ts` — A tiny `tsx` executable script that prints the tests from the last Cypress run that passed only after a retry. It covers runs that do not go through `run-shards.ts` (the live profile, a single spec). A CI step calls it after Cypress, whatever the Cypress outcome.
- `scripts/e2e/reset-command.ts` — Turns the resolved `LIVE_RESET_COMMAND` into the command that `cy.restore(scenario)` actually executes. The command carries a `{scenario}` placeholder where the backend takes the scenario name as a positional argument. `{backend}` and `{describeTo}` are already filled in earlier, and the scenario is a per-call value, so it is filled in here at restore time.
- `scripts/e2e/run-shards.ts` — Worker behind `npm run test:e2e`. It runs the Cypress e2e specs in parallel shards against one built preview server (not a dev server, which compiles routes on demand and causes timing flakes). Each shard gets its own demo backend with an in-memory Mongo, so `cy.restore()` in one shard cannot affect another. Specs are balanced by measured durations to cut wall-clock time.
- `scripts/e2e/shard-balancer.ts` — The pure, unit-testable half of `run-shards.ts`. It holds the measured-duration table and the LPT (longest-processing-time) bin-packing that assigns e2e spec files to shards. Process orchestration stays in `run-shards.ts`. This file has only the balancing logic, so tests can exercise it directly.
- `scripts/e2e/shard-process.ts` — Spawns a single E2E shard's process under a no-progress watchdog. It exists because a hung Cypress prints nothing and never exits, which once stalled the gate for over an hour. The child runs in its own process group so a kill reaches Cypress and the browser, not just the `npx` wrapper.
- `scripts/e2e/shard-verdict.ts` — Pure logic that decides whether an E2E (Cypress) shard really passed. It combines exit code, terminating signal, watchdog "hung" status, and the number of specs Cypress reported finishing into a single verdict. It exists because a shard killed externally or hung until a wrapper gave up could exit 0 with most specs never run, which previously produced a false green gate.
- `scripts/e2e/shot-size.ts` — Guard that stops a clamped or wrongly scaled screenshot from being recorded as a visual baseline. It compares a screenshot's pixel size to the page's own viewport size and reports a human-readable reason when they differ.
- `scripts/e2e/spec-durations.ts` — Supplies per-spec timing data for the e2e shard balancer. It records measured Cypress spec durations to an append-only JSONL report, reads them back, computes medians, and resolves the final weight table the balancer uses. Weights are keyed by a spec's full repo-relative path, not its basename, so same-named specs (e.g. the many `a11y.cy.ts` files) get their own weights.
- `scripts/e2e/step-prefix.ts` — Defines how a `cy.step()` name is attached to a failure message: as a `[step: <name>]` prefix on the first line. It is kept pure (no Cypress dependency) so it can be unit tested. The `fail` event that calls it can't be asserted on from inside a spec, because a global handler that rethrows also ends the test.
- `scripts/e2e/totp.ts` — Generates the six-digit TOTP codes an authenticator app would show, so Cypress journeys can enrol a secret and sign in with it. It has no Cypress dependency and sits outside `tests/support/e2e/`, so the unit suite can test it without a browser. It runs in Cypress' Node process (`cy.task('totpCode')`), which keeps the crypto library out of the browser bundle. It uses `otplib`, the same library and major version as the backend that verifies the codes.
- `scripts/e2e/touch-findings.ts` — A pure, DOM-free classifier for touch-reachability: given plain `TouchProbe` records describing a page, it reports what a finger cannot reach (hover-only or hidden controls, data only in `title` attributes, and so on). It is split from the DOM collector so the rules can be unit tested without a browser.
- `scripts/e2e/touched-specs.ts` — A CLI script that prints, as a comma-separated `--spec` value, the live Cypress specs a pull request has reason to run. It prints nothing when no spec applies. `e2e-live.yml` passes the output to `npm run test:e2e:live` when ci.yml supplies `touched-base`. The full run stays on the `e2e-live.yml` cron, and a push keeps the `@smoke` tier.
- `scripts/e2e/viewports.ts` — Single source of truth for the "layout matrix": the device sizes every browser suite lays the app out at. It is pure data (no `cy`, no DOM), so Cypress support code, `cypress.config.ts`, Vitest and Node report tools can all import it. Rationale for each size is documented in `docs/build/visual-regression.md`.
- `scripts/e2e/webhook-demo-secret.ts` — Exports the signing secret of the seeded demo webhook subscription as a single constant. The value mirrors the backend's `WEBHOOK_DEMO_SECRET` (in `<paired-backend>/scenarios/webhooks.ts`) and is a fixed, public demo value. Its `whsec_` half decodes to `"demo-webhook-secret-do-not-use-in-production"`.
- `scripts/e2e/webhook-sink.ts` — An HTTPS webhook receiver hosted inside the Cypress node process for the demo profile. The demo backend has no message broker, so nothing delivers webhooks on its own. However, an admin can replay a delivery, which POSTs synchronously to the subscription's URL. The seeded subscription points at the backend's `NODE_WEBHOOK_DEMO_SINK_URL`, and this sink is the listener behind that URL. Specs can read what arrived and check its signature. It is free of Cypress imports and lives outside `tests/support/e2e/` so the unit suite can test it directly.
- `scripts/e2e/webhook-tester.ts` — Reads what a `webhook-tester` session has captured for the live e2e profile. The demo profile hosts its own sink (`scripts/e2e/webhook-sink.ts`), while the live profile runs the real `tarampampam/webhook-tester` container behind a TLS proxy. This file converts the tester's HTTP API output into the same shape the sink returns, so journeys can read either receiver the same way. It has no Cypress dependency and sits outside `tests/support/e2e/` so the unit suite can test it.
- `scripts/e2e/webhook-tls.ts` — Provides the TLS material for the demo webhook sink: a test CA plus a leaf certificate for `127.0.0.1` signed by that CA. Because every webhook URL is `https://`, a loopback receiver needs a certificate the backend trusts. The file lives alone so the code that serves the certificate and the code that reads it share a single reading of the PEM files.
- `scripts/e2e/with-ports.ts` — A small CLI wrapper that runs a command after substituting the e2e port placeholders (`{E2E_APP_PORT}`, `{E2E_BACKEND_PORT}`) in its arguments with values from `.env`. `npm run` doesn't read `.env` and `package.json` scripts can't express defaults, so scripts such as `start-server-and-test` URLs and `vite preview --port` use placeholders. The wrapper also refuses to run if a port it is about to use is already answering, so specs don't silently hit another checkout's server.
- `scripts/e2e/write-spec-seconds.ts` — A CLI script (run via `npm run e2e:spec-seconds -- --mode <jwt|cookie> [<durations.jsonl>]`) that refreshes one session mode's table in the per-spec seconds file, whose path is `SPEC_SECONDS_FILE` from `./spec-durations`. It builds the table from an e2e durations report. It computes the median seconds per functional spec, drops specs that no longer exist, and writes the result back. The output is meant to be committed.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
