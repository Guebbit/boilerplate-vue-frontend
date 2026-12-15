---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/e2e/
files: 33
updated: 2026-12-14T12:51:58.335253+00:00
---

# scripts/e2e/

## Purpose

`scripts/e2e/` holds the Node-side support code for the project's Cypress end-to-end suite. It covers three areas. The first is sharded test orchestration (balancing specs, running shards, judging results, reporting flaky tests). The second is configuration shared by Cypress, Vitest and CI (ports, viewports, spec globs, demo-backend flags). The third is pure helpers for the specs themselves (mail parsing, TOTP, webhook receivers, layout and touch rules). Most files avoid Cypress and DOM imports so unit tests can cover them without a browser.

## Key parts

- **Shard orchestration**
  - `run-shards.ts` is the worker behind `npm run test:e2e`. It runs specs in parallel against one built bundle, with one demo backend per shard.
  - `shard-balancer.ts` does the LPT bin-packing. `spec-durations.ts` and `write-spec-seconds.ts` supply the measured durations and refresh the committed medians.
  - `shard-process.ts` runs each shard under a no-progress watchdog. `shard-verdict.ts` combines exit code, signal, hang flag and finished-spec count into one pass/fail verdict.
- **Live (nightly) profile**
  - `live-shard.ts` computes the CI matrix slices, and `print-live-shard.ts` prints them for `--spec`.
  - `live-rate-limit-guard.ts` is a pre-flight check that `NODE_RATE_LIMIT_REDIS_URL` is set.
  - `reset-command.ts` expands the `LIVE_RESET_COMMAND` template for scenario restores.
- **Run configuration**
  - `ports.ts` reads each port from an env var with a default. `with-ports.ts` substitutes `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` in command arguments.
  - `antibot-backend.ts` sets the env and flag that boot the demo backend with the self-hosted `altcha` antibot provider.
  - `cypress-spec-globs.ts` defines where specs live: `tests/e2e/specs` and `src/modules/*/tests/e2e`.
  - `module-tasks.ts` merges the `e2eTasks` that modules export from `src/modules/<name>/tests/e2e/tasks.ts`.
  - `browser-launch.ts` holds the launch-option tweaks that `cypress.config.ts` composes in its single handler.
- **Failure and quality reporting**
  - `flaky-report.ts` and `report-flaky.ts` record and print tests that passed only on a retry.
  - `contract-mismatch.ts` flags the app's contract-mismatch `console.error`. `declared-statuses.ts` reads the OpenAPI YAML to check stubbed statuses. `step-prefix.ts` formats the `[step: <name>]` failure prefix.
- **Layout and visual checks**
  - `viewports.ts` is the layout matrix of device sizes.
  - `layout-findings.ts` and `touch-findings.ts` are the browser-free rules for the layout and touch sweeps. `shot-size.ts` rejects screenshots that don't match their viewport.
- **Journey helpers**
  - `device-session.ts` creates a second-device login via `fetch`. `totp.ts` generates TOTP codes with `otplib`.
  - `mail-filters.ts` and `mail-message.ts` make demo-outbox emails and Mailpit emails look the same to specs.
  - `webhook-sink.ts` and `webhook-tls.ts` are the demo profile's HTTPS receiver and its certificates. `webhook-tester.ts` reads the live profile's `webhook-tester` into the same shape. `webhook-demo-secret.ts` holds the demo signing secret.

## How it connects

- The repository root's `cypress.config.ts` is the main consumer. It composes `browser-launch.ts` and the task, spec-glob and viewport modules. The `e2e-live.yml` workflow and the `package.json` scripts call the CLI files (`print-live-shard.ts`, `report-flaky.ts`, `with-ports.ts`, `write-spec-seconds.ts`).
- Per-module specs and tasks under `src/modules/*/tests/e2e` are discovered through `cypress-spec-globs.ts` and `module-tasks.ts`. Deleting a module removes its specs and tasks without edits here. The mail, TOTP, device-session and webhook helpers support journeys for the `account`, `users` and `locales` modules.
- The `tests/support/e2e/` support code imports the pure helpers here. The DOM collectors stay there, and the judging rules (`layout-findings.ts`, `touch-findings.ts`) live here.
- Several files mirror backend behavior: `webhook-demo-secret.ts` mirrors the backend's `WEBHOOK_DEMO_SECRET`, `totp.ts` uses the same `otplib` major version as the verifying backend, and `declared-statuses.ts` reads the OpenAPI contract. `src/infrastructure/http/` is a connected module in the graph, but the evidence here doesn't say which files link to it.
- `scripts/` sibling directories such as `audit/` and `lighthouse/` appear in the graph. `viewports.ts` is described as importable by Node report tools, which may account for that link.

## Where to start

- `run-shards.ts`, with `shard-balancer.ts` beside it, shows how a local `npm run test:e2e` run is assembled and balanced.
- `cypress-spec-globs.ts` and `ports.ts` are short, and the rest of the directory depends on their definitions of where specs live and which ports are used.

## Connected modules
```mermaid
flowchart LR
    m_scripts_e2e["scripts/e2e/"]
    m_scripts["scripts/<br/>27 files"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_modules_users["src/modules/users/<br/>34 files"]
    m_scripts_e2e --- m_scripts
    m_scripts_e2e --- m_scripts_audit
    m_scripts_e2e --- m_scripts_lighthouse
    m_scripts_e2e --- m_src_infrastructure_http
    m_scripts_e2e --- m_src_infrastructure_utils
    m_scripts_e2e --- m_src_modules_account
    m_scripts_e2e --- m_src_modules_locales
    m_scripts_e2e --- m_src_modules_users
    style m_scripts_e2e stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account|src/modules/account/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_users|src/modules/users/]]

## Files
- `scripts/e2e/antibot-backend.ts` — Defines the environment and CLI flag for booting the demo backend with its human-challenge (antibot) provider switched on. It uses the self-hosted `altcha` proof-of-work provider, so no vendor or network is needed. It exists so the demo shard, the single-process demo backend, and the live workflow's antibot matrix entry all boot the same configuration.
- `scripts/e2e/browser-launch.ts` — Holds the pure functions that adjust a browser's launch options for Cypress e2e runs. Cypress keeps only the last `before:browser:launch` handler registered, so all launch tweaks live here and `cypress.config.ts` composes them inside its single handler. There are two seams: the window size and the pointer a headless Chromium reports.
- `scripts/e2e/contract-mismatch.ts` — Holds the pure predicate that decides whether a single `console.error` call is the app's contract-mismatch diagnostic. The global Cypress hook turns that line into a failed test. The file has no Cypress or `window` dependency, so a unit test can cover the edge cases directly.
- `scripts/e2e/cypress-spec-globs.ts` — Single definition of where Cypress specs live, shared by everything that must agree on it. A glob that is too shallow or outside `specPattern` fails silently (Cypress intersects `--spec` with `specPattern`), so the sets are centralized here. Specs live in two homes: the cross-cutting suite under `tests/e2e/specs` and per-domain specs under `src/modules/*/tests/e2e`, so deleting a module takes its specs with it.
- `scripts/e2e/declared-statuses.ts` — Determines which HTTP statuses the OpenAPI contract declares for a single operation. It guards stubbed failure rows in e2e tests: a stub that answers a status the contract never lists for that operation exercises a branch the server cannot produce, which is spec drift. It is pure over the YAML text, so it can be unit-tested without a browser.
- `scripts/e2e/device-session.ts` — Creates a "second device" server-side for Cypress E2E journeys: a login with its own session cookie (and, in `jwt` mode, access token), made via plain Node `fetch` (no cookie jar), so the browser page's own session is untouched. The kept cookie is what lets specs prove that a logout-everywhere or password reset revokes a session, by showing a later refresh fails. It is Cypress-free so unit tests can cover it without a browser.
- `scripts/e2e/flaky-report.ts` — Collects and reports e2e tests that passed only after a retry. Cypress is configured to allow one retry in `cypress run`, which would otherwise let flaky tests go green silently. This module records each retry-pass to a shared file and prints the list at the end of the run. It is deliberately fail-soft: it surfaces warnings but never fails the run.
- `scripts/e2e/layout-findings.ts` — Holds the browser-free rules of the layout sweep: what a layout finding is, which findings block a run, how a test case can accept a finding, and how a failure message reads. The DOM-facing collector lives elsewhere. Keeping the judging here makes the rules unit-testable without a DOM.
- `scripts/e2e/live-rate-limit-guard.ts` — A pre-flight guard for the live Cypress E2E profile. It refuses to start a live run unless `NODE_RATE_LIMIT_REDIS_URL` is set in the current shell. Without that variable, the backend keeps rate-limit counters in its own process memory, where the between-spec reseed (`LIVE_RESET_COMMAND`, run via `cy.exec`) cannot clear them. The reseed warns about this, but `cy.exec` swallows the warning. The run then fails later, when the seeded customer's sixth card payment gets a 429 and the journey times out waiting for `payment-status`. The guard replaces that late failure with one clear error at the start of the run.
- `scripts/e2e/live-shard.ts` — Decides which spec files one CI matrix job runs in the nightly live E2E run. Live shards cannot share a database, so each job has its own services and runs its slice sequentially. This file only computes the slices, using the same balancing as the demo shards so the slices finish at about the same time.
- `scripts/e2e/mail-filters.ts` — Defines the matchers passed to `cy.emailTo(address, matches)` to pick which of an address's emails a spec means. The demo outbox records the template name and language of each send, while a live SMTP inbox only has the rendered message. Each matcher therefore defines a fallback for when the email lacks that metadata, so the same spec runs on both profiles. The file is pure and lives outside `tests/support/e2e/` so unit tests can cover it without a browser.
- `scripts/e2e/mail-message.ts` — Converts a message fetched from Mailpit (the SMTP inbox used in CI with a live backend) into the same shape the demo backend's outbox already provides: `lines` (`code: …`, `linkUrl: …`) and a `token`. This lets one e2e spec run against both profiles. The module is pure and lives outside `tests/support/e2e/` so the unit suite can test the parsing without a browser.
- `scripts/e2e/module-tasks.ts` — Discovers and merges the Node-side Cypress tasks that individual modules contribute. A module that needs a task writes `src/modules/<name>/tests/e2e/tasks.ts` and exports `e2eTasks`. Deleting the module removes its tasks too, so `cypress.config.ts` never names them. The file has no Cypress dependency, so the unit suite can test it without a browser.
- `scripts/e2e/ports.ts` — Single source of truth for every port a local e2e run listens on. Each port comes from its own environment variable (documented in `.env-example` under "e2e ports"), with today's number as the default. Values are read at call time, not import time, because launchers load `.env` after their imports have run.
- `scripts/e2e/print-live-shard.ts` — A CLI script (run with `tsx`) that prints one nightly live-E2E slice as a comma-separated list of spec files, suitable for Cypress's `--spec` argument. It is used by the `e2e-live.yml` matrix, which passes the output to `npm run test:e2e:live`.
- `scripts/e2e/report-flaky.ts` — A small `tsx` executable that prints the tests from the last Cypress run that passed only on a retry (flaky tests). It exists for runs that do not go through `run-shards.ts`, such as the live profile or a single spec. A CI step calls it after Cypress, whatever the Cypress outcome.
- `scripts/e2e/reset-command.ts` — Turns the `LIVE_RESET_COMMAND` template into the concrete command to run for a scenario restore. The command carries a `{scenario}` placeholder where the backend expects the scenario name as a positional argument. `{backend}` and `{describeTo}` are filled in earlier, so the scenario, which varies per call, is substituted here at restore time.
- `scripts/e2e/run-shards.ts` — Worker behind `npm run test:e2e`. It runs the Cypress e2e specs in parallel shards against one built (`vite preview`) bundle instead of a dev server, so shard count doesn't affect timing. Each shard gets its own demo backend with an in-memory Mongo, so shards can't reset each other's data. Specs are balanced across shards by measured durations to cut wall-clock time.
- `scripts/e2e/shard-balancer.ts` — The pure, unit-testable half of `run-shards.ts`: a table of measured per-spec durations and an LPT (longest-processing-time) bin-packing routine that assigns e2e spec files to shards. It is split out so the balancing logic can be tested directly, separate from the process orchestration in `run-shards.ts`.
- `scripts/e2e/shard-process.ts` — Runs a single E2E shard's process under a no-progress watchdog. It exists because a hung Cypress prints nothing and never exits, which once left the gate stuck for over an hour. The child is spawned in its own process group so a kill reaches Cypress and the browser, not just the `npx` wrapper.
- `scripts/e2e/shard-verdict.ts` — Pure logic that decides whether an E2E (Cypress) shard really passed. It combines exit code, terminating signal, watchdog "hung" flag, and the number of specs Cypress reported finishing into a single verdict. It exists because a shard killed externally, or hung until a wrapper gave up, can exit 0 with most specs never run, so trusting the exit code alone produced a green gate.
- `scripts/e2e/shot-size.ts` — Guards against recording a screenshot that doesn't match its viewport as an e2e baseline. It compares the PNG's dimensions with the page's own `innerWidth` × `innerHeight` and returns a human-readable reason when they differ. The check runs before any baseline logic, including update mode, so a bad shot can never be recorded.
- `scripts/e2e/spec-durations.ts` — Supplies per-spec measured durations to the e2e shard balancer so each spec is weighed by its real cost, keyed by full relative path rather than basename (so the many `a11y.cy.ts` files no longer share one weight). It records durations from Cypress runs to an append-only JSONL report, computes committed medians per session mode, and resolves the final weight table for the balancer.
- `scripts/e2e/step-prefix.ts` — Defines how a `cy.step()` name is attached to a failure message: as a `[step: <name>]` prefix on the first line. It is kept pure (no Cypress dependency) so it can be unit-tested. The Cypress `fail` event that calls it can't be asserted on from inside a spec, because a global handler that rethrows also ends the test.
- `scripts/e2e/totp.ts` — Generates the six-digit TOTP codes an authenticator app would show, so Cypress journeys can enrol a TOTP secret and then sign in with it. It has no Cypress dependency and lives outside `tests/support/e2e/`, so unit tests can cover it without a browser. It runs in Cypress' Node process, which keeps the crypto library out of the browser bundle. It uses `otplib`, the same library and major version as the verifying backend.
- `scripts/e2e/touch-findings.ts` — A pure, DOM-free classifier for touch reachability: it takes plain `TouchProbe` records describing a page's elements and returns findings for things a finger cannot reach (no hover on touch). The collector that reads the live page lives in `tests/support/e2e/touch.ts`. Splitting the two keeps the rules unit-testable.
- `scripts/e2e/viewports.ts` — Single source of truth for the "layout matrix": the device sizes every browser suite lays the app out at. It is pure data (no `cy`, no DOM), so Cypress support code, `cypress.config.ts`, Vitest and Node report tools can all import it. The file's header says the reasoning behind each size and the band it stands for is documented separately.
- `scripts/e2e/webhook-demo-secret.ts` — Exports the signing secret of the seeded demo webhook subscription as a single constant. It mirrors the backend's `WEBHOOK_DEMO_SECRET` (defined in the paired backend's webhooks scenario), which is a fixed, public demo value. It sits in its own file so browser-run journeys can import it without pulling in Node-only code.
- `scripts/e2e/webhook-sink.ts` — An HTTPS webhook receiver hosted inside the Cypress node process for the demo profile. The demo backend has no message broker, but an admin can replay a delivery, which POSTs synchronously to the subscription URL (`NODE_WEBHOOK_DEMO_SINK_URL`). This file is the listener behind that URL, so specs can read what arrived and check its signature. It exists because the demo profile runs without Docker, so the live profile's `webhook-tester` is not available. It is free of Cypress imports and sits outside `tests/support/e2e/` so the unit suite can test it.
- `scripts/e2e/webhook-tester.ts` — Reads what a `webhook-tester` session has captured, which is the live profile's webhook receiver. The demo profile hosts its own sink (`webhook-sink.ts`). The live profile runs the real `tarampampam/webhook-tester` container behind a TLS proxy. This file converts the tester's HTTP API output into the same shape the sink returns, so a journey can read either receiver the same way. It does not depend on Cypress, so the unit suite can test it directly.
- `scripts/e2e/webhook-tls.ts` — Holds the TLS material for the demo webhook sink: a test CA and a leaf certificate for `127.0.0.1` signed by that CA. Webhook URLs are always `https://`, so a loopback receiver needs a certificate the backend trusts. The file reads the PEM files once and exports them in the shape `node:https` options expect, so the serving code and the reading code share one reading of the files.
- `scripts/e2e/with-ports.ts` — A small CLI wrapper that runs another command after substituting the e2e port placeholders `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` in its arguments. `npm run` doesn't read `.env` and `package.json` scripts can't express defaults. This script lets scripts such as `start-server-and-test` URLs or `vite preview --port` name a port through a placeholder, and the real number is filled in at run time.
- `scripts/e2e/write-spec-seconds.ts` — A `tsx` CLI script that refreshes one session mode's table in the spec-seconds JSON file (`SPEC_SECONDS_FILE`, exported by `spec-durations.ts`) from an E2E durations report. It is the worker behind `npm run e2e:spec-seconds`. Run it as `npm run e2e:spec-seconds -- --mode <jwt|cookie> [<durations.jsonl>]`. The report defaults to this checkout's `reports/e2e/durations.jsonl`, or can be the nightly's `e2e-durations-*-<mode>` artifacts concatenated into one file. The result is meant to be committed.

---
[[target-repo_INDEX|← target-repo index]]
