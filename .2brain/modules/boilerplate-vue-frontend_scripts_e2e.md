---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/e2e/
files: 34
updated: 2026-12-29T06:22:12.704328+00:00
---

# scripts/e2e/

## Purpose

`scripts/e2e/` holds the Node-side support code for the project's Cypress end-to-end tests. It has three jobs. It runs the specs in balanced, watchdog-guarded parallel shards. It supplies shared configuration such as ports, viewports, spec globs and the antibot backend flags. It provides pure, browser-free helpers that Cypress support code and `cypress.config.ts` import. The helpers are kept free of Cypress and DOM dependencies so the unit suite can test them directly.

## Key parts

- **Shard orchestration**
  - `run-shards.ts` is the worker behind `npm run test:e2e`. It runs specs in parallel shards against one built `vite preview` bundle, with a demo backend per shard.
  - `shard-balancer.ts` does the LPT bin-packing of specs into shards.
  - `spec-durations.ts` supplies the measured per-spec durations. `write-spec-seconds.ts` refreshes the committed weights from a durations report.
  - `shard-process.ts` runs one shard under a no-progress watchdog.
  - `shard-verdict.ts` decides from exit code, signal, hung flag and finished-spec count whether a shard really passed.
- **Live (nightly/PR) profile**
  - `live-shard.ts` and `print-live-shard.ts` compute and print each CI matrix job's spec slice.
  - `touched-specs.ts` prints the specs a pull request should run.
  - `live-rate-limit-guard.ts` is a pre-flight check that `NODE_RATE_LIMIT_REDIS_URL` is set.
  - `reset-command.ts` expands `LIVE_RESET_COMMAND` for a scenario restore.
- **Run configuration**
  - `ports.ts` is the single source of e2e ports, read from env at call time.
  - `with-ports.ts` substitutes the `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders in a command and refuses to start if a port is already in use.
  - `cypress-spec-globs.ts` holds the shared spec globs.
  - `viewports.ts` defines the layout matrix.
  - `browser-launch.ts` holds the launch-option tweaks that `cypress.config.ts` composes in its single handler.
  - `antibot-backend.ts` defines the env and flag that boot the demo backend with the `altcha` provider.
  - `module-tasks.ts` discovers each module's `tests/e2e/tasks.ts` and merges the exported `e2eTasks`.
- **Failure and flakiness reporting**
  - `flaky-report.ts` and `report-flaky.ts` record and print tests that passed only after a retry. They warn but never fail the run.
  - `contract-mismatch.ts` is the predicate that spots the app's contract-mismatch `console.error`.
  - `step-prefix.ts` adds the `[step: <name>]` prefix to failure messages.
  - `shot-size.ts` rejects screenshots whose size doesn't match the viewport.
  - `layout-findings.ts` and `touch-findings.ts` are the browser-free rules for the layout and touch-reachability sweeps. The DOM collectors live in `tests/support/e2e/`.
- **Journey helpers**
  - `device-session.ts` makes a server-side "second device" login with its own cookie.
  - `totp.ts` mints TOTP codes through `cy.task('totpCode')`.
  - `mail-message.ts` and `mail-filters.ts` give specs one view of demo-outbox and Mailpit emails.
  - `declared-statuses.ts` reads the OpenAPI YAML to check which statuses an operation declares, so stubbed failure rows can't drift from the contract.
  - `reset-command.ts` and `live-rate-limit-guard.ts` (listed above) also serve live journeys.
- **Webhook receivers**
  - `webhook-sink.ts` is the demo profile's HTTPS receiver. It uses the certificates from `webhook-tls.ts` and checks request signatures with the secret from `webhook-demo-secret.ts`.
  - `webhook-tester.ts` reads the live profile's `webhook-tester` captures into the same shape as the sink.

## How it connects

- It sits under `scripts/`, next to sibling tooling such as `scripts/audit/` and `scripts/lighthouse/`. The evidence only says these are dependency-graph neighbours, so no specific interaction is claimed.
- `shard-balancer.ts` mirrors the pure-logic and orchestration split that `scripts/mutation/baseline.ts` uses.
- The repository root is where the e2e entry points live. `cypress.config.ts` imports the browser-launch, module-task, spec-glob and viewport helpers. `.env-example` documents the "e2e ports" variables. The `package.json` scripts (`test:e2e`, `test:e2e:live`, `e2e:spec-seconds`) and the CI workflows (`ci.yml`, `e2e-live.yml`) call the CLI scripts here.
- The DOM and Cypress side lives in `tests/support/e2e/` (`commands.ts`, `layout-checks.ts`, `touch.ts`). It imports the pure logic from this directory.
- The demo backend and the OpenAPI contract that `declared-statuses.ts` reads belong to the paired backend. The shard scripts only boot the backend and read the contract.
- The dependency graph also lists `src/infrastructure/http/` and `src/infrastructure/utils/`. The module descriptions don't say how these are used, so this page doesn't claim a specific relationship.

## Where to start

- `run-shards.ts` shows how a local e2e run is assembled. Read it with `shard-balancer.ts` and `shard-verdict.ts` for the balancing and pass/fail rules.
- `ports.ts` and `cypress-spec-globs.ts` are the small shared-configuration files that many other pieces depend on.

## Connected modules
```mermaid
flowchart LR
    m_scripts_e2e["scripts/e2e/"]
    m_scripts["scripts/<br/>26 files"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>20 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_scripts_e2e --- m_scripts
    m_scripts_e2e --- m_scripts_audit
    m_scripts_e2e --- m_scripts_lighthouse
    m_scripts_e2e --- m_src_infrastructure_http
    m_scripts_e2e --- m_src_infrastructure_utils
    style m_scripts_e2e stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `scripts/e2e/antibot-backend.ts` — Defines the environment and CLI flag for booting the demo backend with its human-challenge (antibot) provider switched on. It uses `altcha`, a self-hosted proof-of-work provider that needs no vendor or network. It exists so the demo shard, the single-process `backend:demo --antibot`, and the live workflow's antibot matrix entry all boot the same backend.
- `scripts/e2e/browser-launch.ts` — Holds the pure functions that adjust a browser's launch options for Cypress e2e runs. Cypress keeps only the last `before:browser:launch` handler registered, so all launch tweaks live here and `cypress.config.ts` composes them inside its single handler. There are two seams: the window size and the pointer a headless Chromium reports.
- `scripts/e2e/contract-mismatch.ts` — Holds the pure predicate that decides whether a single `console.error` call is the app's contract-mismatch diagnostic. The global Cypress hook turns that line into a failed test. The file has no Cypress or `window` dependency, so a unit test can cover the edge cases directly.
- `scripts/e2e/cypress-spec-globs.ts` — Single source of truth for where Cypress specs live. Several consumers must agree on the spec set but can't import from each other's world, so they share these glob constants. A wrong glob fails silently. Cypress intersects `--spec` with `specPattern`, so a spec outside the pattern can't be run even when named explicitly. A glob that is too shallow schedules fewer specs than expected and the run still passes.
- `scripts/e2e/declared-statuses.ts` — Answers which HTTP statuses the OpenAPI contract declares for a single operation. It guards stubbed failure rows in the e2e tests. A stub that returns a status the contract never lists for that operation would test a branch the server can't produce, which is spec drift. The function is pure over the YAML text, so unit tests can cover it without a browser.
- `scripts/e2e/device-session.ts` — Creates a "second device" server-side for end-to-end journeys: a login made with plain Node `fetch` that keeps its own session cookie (and, in `jwt` mode, its access token). Because there is no cookie jar, the Cypress page's own session is untouched. The kept cookie lets a spec prove that logout-everywhere or a password reset revoked a session, because a later refresh with it fails. The file is stateless and has no Cypress dependency, so the unit suite can test it without a browser.
- `scripts/e2e/flaky-report.ts` — Collects and reports e2e tests that passed only after a retry. Cypress is configured to allow one retry in `cypress run`, which would otherwise let flaky tests go green silently. This module records each retry-pass to a shared file and prints the list at the end of the run. It is deliberately fail-soft: it surfaces warnings but never fails the run.
- `scripts/e2e/layout-findings.ts` — Holds the layout sweep's rules that need no browser. These rules cover what a finding is, which findings block a run, how a case accepts one, and how a failure message reads. The DOM-facing collector (`collectLayoutFindings` in `tests/support/e2e/layout-checks.ts`) produces findings, and this file judges them. The split keeps the rules unit-testable without a DOM.
- `scripts/e2e/live-rate-limit-guard.ts` — A pre-flight guard for the live Cypress E2E profile. It refuses to start a live run unless `NODE_RATE_LIMIT_REDIS_URL` is set in the current shell. Without that variable, the backend keeps rate-limit counters in its own process memory, where the between-spec reseed (`LIVE_RESET_COMMAND`, run via `cy.exec`) cannot clear them. The reseed warns about this, but `cy.exec` swallows the warning. The run then fails later, when the seeded customer's sixth card payment gets a 429 and the journey times out waiting for `payment-status`. The guard replaces that late failure with one clear error at the start of the run.
- `scripts/e2e/live-shard.ts` — Decides which spec files each CI matrix job runs in the nightly live E2E run. Live shards can't share a database, so each job has its own services and runs its slice sequentially. This file only computes the slices. It balances them with the same logic as the demo shards (`shard-balancer.ts`) so the slices finish at about the same time.
- `scripts/e2e/mail-filters.ts` — Provides matcher factories for `cy.emailTo(address, matches)`, which pick out the email a spec means from those sent to an address. The demo outbox records each send's template and language. A live SMTP inbox records neither, only the rendered message. Each matcher therefore defines what it does when that data is missing, so one spec runs on both profiles. The file is pure and sits outside `tests/support/e2e/`, so unit tests can cover the rules without a browser.
- `scripts/e2e/mail-message.ts` — Converts a rendered email fetched from Mailpit (the SMTP inbox used in CI) into the same shape the e2e specs already use for the demo backend's outbox (`lines` and `token`). This lets one spec run against both the demo and live profiles. It is pure code with no Cypress or browser dependency, so unit tests can cover the parsing directly. The Cypress commands that fetch from Mailpit live in `tests/support/e2e/commands.ts`.
- `scripts/e2e/module-tasks.ts` — Discovers and merges the Node-side Cypress tasks that individual modules contribute. A module that needs one adds `src/modules/<name>/tests/e2e/tasks.ts` and exports `e2eTasks`. Deleting the module removes its tasks, and `cypress.config.ts` never names them. The file is free of Cypress imports, so the unit suite can test it without a browser.
- `scripts/e2e/ports.ts` — Single source of truth for every port a local e2e run listens on. Each port comes from its own environment variable (documented in `.env-example` under "e2e ports"), with today's number as the default. Values are read at call time, not import time, because launchers load `.env` after their imports have run.
- `scripts/e2e/print-live-shard.ts` — A CLI script (run with `tsx`) that prints one nightly live-E2E slice as a comma-separated list of spec files, suitable for Cypress's `--spec` argument. It is used by the `e2e-live.yml` matrix, which passes the output to `npm run test:e2e:live`.
- `scripts/e2e/report-flaky.ts` — A small `tsx` executable that prints the tests from the last Cypress run that passed only on a retry (flaky tests). It exists for runs that do not go through `run-shards.ts`, such as the live profile or a single spec. A CI step calls it after Cypress, whatever the Cypress outcome.
- `scripts/e2e/reset-command.ts` — Turns the `LIVE_RESET_COMMAND` template into the concrete command to run for a scenario restore. The command carries a `{scenario}` placeholder where the backend expects the scenario name as a positional argument. `{backend}` and `{describeTo}` are filled in earlier, so the scenario, which varies per call, is substituted here at restore time.
- `scripts/e2e/run-shards.ts` — Worker behind `npm run test:e2e`. It runs the Cypress e2e specs in parallel shards against one built (`vite preview`) bundle instead of a dev server, so shard count doesn't affect timing. Each shard gets its own demo backend with an in-memory Mongo, so shards can't reset each other's data. Specs are balanced across shards by measured durations to cut wall-clock time.
- `scripts/e2e/shard-balancer.ts` — The pure, unit-testable half of `run-shards.ts`. It holds the measured per-spec duration table and the LPT (longest-processing-time) bin-packing that assigns e2e spec files to shards. The balancing logic is separated from the process orchestration in `run-shards.ts` so it can be tested directly, the same shape `scripts/mutation/baseline.ts` uses for its pure ratchet logic.
- `scripts/e2e/shard-process.ts` — Runs a single E2E shard's process under a no-progress watchdog. It exists because a hung Cypress prints nothing and never exits, which once left the gate stuck for over an hour. The child is spawned in its own process group so a kill reaches Cypress and the browser, not just the `npx` wrapper.
- `scripts/e2e/shard-verdict.ts` — Pure logic that decides whether an E2E (Cypress) shard really passed. It combines exit code, terminating signal, watchdog "hung" flag, and the number of specs Cypress reported finishing into a single verdict. It exists because a shard killed externally, or hung until a wrapper gave up, can exit 0 with most specs never run, so trusting the exit code alone produced a green gate.
- `scripts/e2e/shot-size.ts` — Guards against recording a screenshot that doesn't match its viewport as an e2e baseline. It compares the PNG's dimensions with the page's own `innerWidth` × `innerHeight` and returns a human-readable reason when they differ. The check runs before any baseline logic, including update mode, so a bad shot can never be recorded.
- `scripts/e2e/spec-durations.ts` — Supplies real per-spec-path durations to the e2e shard balancer. Cypress runs append measured timings to a JSONL report, and this module reads them back. It also manages committed median weights per session mode (`jwt`/`cookie`) and resolves the final seconds-per-spec table. Weights are keyed by full relative path rather than basename, so same-named specs (e.g. the many `a11y.cy.ts`) can have different weights.
- `scripts/e2e/step-prefix.ts` — Defines how a `cy.step()` name is attached to a failure message: as a `[step: <name>]` prefix on the first line. It is kept pure (no Cypress dependency) so it can be unit-tested. The Cypress `fail` event that calls it can't be asserted on from inside a spec, because a global handler that rethrows also ends the test.
- `scripts/e2e/totp.ts` — Mints the six-digit TOTP code an authenticator app would show for a base32 secret, so Cypress journeys can enrol a secret and then sign in with it. It has no Cypress dependency and lives outside `tests/support/e2e/`, so the unit suite can test it without a browser. It runs in Cypress' Node process, reached via `cy.task('totpCode')`, so the browser bundle carries no crypto library. It uses `otplib` at the same major version as the verifying backend.
- `scripts/e2e/touch-findings.ts` — A pure, DOM-free classifier for touch reachability: it takes plain `TouchProbe` records describing a page's elements and returns findings for things a finger cannot reach (no hover on touch). The collector that reads the live page lives in `tests/support/e2e/touch.ts`. Splitting the two keeps the rules unit-testable.
- `scripts/e2e/touched-specs.ts` — A CLI script that prints, as a comma-separated `--spec` value, the live Cypress specs a pull request has reason to run. It prints nothing when no spec applies. `e2e-live.yml` passes the output to `npm run test:e2e:live` when ci.yml supplies `touched-base`. The full run stays on the `e2e-live.yml` cron, and a push keeps the `@smoke` tier.
- `scripts/e2e/viewports.ts` — Defines the layout matrix: the device sizes every browser suite lays the app out at. It is pure data, with no `cy` and no DOM, so Cypress support code, `cypress.config.ts`, Vitest and Node report tools can all import it. Sizes are defined here and nowhere else. The reasoning behind each band is documented in `docs/build/visual-regression.md`.
- `scripts/e2e/webhook-demo-secret.ts` — Exports the signing secret of the seeded demo webhook subscription as a single constant. It mirrors the backend's `WEBHOOK_DEMO_SECRET` (defined in the paired backend's webhooks scenario), which is a fixed, public demo value. It sits in its own file so browser-run journeys can import it without pulling in Node-only code.
- `scripts/e2e/webhook-sink.ts` — An HTTPS webhook receiver hosted by the Cypress node process for the demo profile. The demo backend has no message broker, so webhooks are never delivered automatically. An admin can replay a delivery, though, and that POSTs synchronously to the seeded subscription's URL (`NODE_WEBHOOK_DEMO_SINK_URL`). This sink is the listener behind that URL. It records what arrives and checks each request's signature, so specs can assert on both. It exists because the demo profile runs without Docker, so the `webhook-tester` used by the live profile isn't available.
- `scripts/e2e/webhook-tester.ts` — Reads what a `webhook-tester` session has captured, which is the live profile's webhook receiver. The demo profile hosts its own sink (`webhook-sink.ts`). The live profile runs the real `tarampampam/webhook-tester` container behind a TLS proxy. This file converts the tester's HTTP API output into the same shape the sink returns, so a journey can read either receiver the same way. It does not depend on Cypress, so the unit suite can test it directly.
- `scripts/e2e/webhook-tls.ts` — Holds the TLS material for the demo webhook sink: a test CA and a leaf certificate for `127.0.0.1` signed by that CA. Webhook URLs are always `https://`, so a loopback receiver needs a certificate the backend trusts. The file reads the PEM files once and exports them in the shape `node:https` options expect, so the serving code and the reading code share one reading of the files.
- `scripts/e2e/with-ports.ts` — A CLI wrapper that runs a command after substituting the e2e port placeholders `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` in its arguments. `npm run` does not read `.env` and `package.json` scripts cannot define defaults, so scripts such as `start-server-and-test` URLs and `vite preview --port` use placeholders. This wrapper fills them in. Before running, it also refuses to start if a port it would fill in is already in use.
- `scripts/e2e/write-spec-seconds.ts` — A `tsx` CLI script that refreshes one session mode's table in the spec-seconds JSON file (`SPEC_SECONDS_FILE`, exported by `spec-durations.ts`) from an E2E durations report. It is the worker behind `npm run e2e:spec-seconds`. Run it as `npm run e2e:spec-seconds -- --mode <jwt|cookie> [<durations.jsonl>]`. The report defaults to this checkout's `reports/e2e/durations.jsonl`, or can be the nightly's `e2e-durations-*-<mode>` artifacts concatenated into one file. The result is meant to be committed.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
