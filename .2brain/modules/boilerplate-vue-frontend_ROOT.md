---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: / (repository root)
files: 78
updated: 2026-12-29T05:37:04.933431+00:00
---

# / (repository root)

## Purpose

The repository root holds the project-wide setup for a Vue 3 + TypeScript single-page app (`boilerplate-vue-frontend`, contract-first and modular). It has the orientation docs, the build, lint and codegen configuration, the Docker stacks, and the shared Cypress and Lighthouse test support. It has almost no application logic. That lives in `src/`, and the tooling lives in `scripts/`.

## Key parts

- **Orientation and house rules**
  - `README.md` is the introduction.
  - `ARCHITECTURE.md` maps where things live.
  - `CLAUDE.md` holds the house rules and states the project stage (pre-release).
  - `CONTRIBUTING.md` points to `CLAUDE.md` and `docs/`.
  - `INSTALL.md` covers what you must supply before the frontend is yours: a domain, a certificate and a brand.
  - `SECURITY.md` explains how to report vulnerabilities.
- **Package and release**
  - `package.json` declares the dependencies and a large set of npm scripts. They cover dev, build, lint, contract codegen, audits, and unit, E2E, visual, Lighthouse and mutation testing.
  - `release-please-config.json` automates release PRs, version bumps and changelogs.
- **Contract codegen**
  - `orval.config.ts` generates the API client from `openapi.yaml`. It has two targets: typed axios functions with TS types (`api`), and Zod schemas (`zodSchemas`). A transformer fixes operation names for endpoints that accept both JSON and multipart bodies.
- **Quality gates**
  - `eslint.config.ts` is the flat ESLint config. It enforces a module/tier dependency ladder through `eslint-plugin-boundaries`, derived largely from the module manifest and folder layout.
  - `stryker.config.json` configures mutation testing with Vitest and score thresholds.
  - `knip.config.ts` finds unused files, exports and dependencies. The `code-shape` audit reads it, and no gate does.
- **Runtime and deployment**
  - `index.html` is the entry point. It shows a static loading splash and loads the runtime config script and the app bundle.
  - `docker-compose.yml` runs the Vite dev server (`app`) and the VitePress docs site (`docs`).
  - `docker-compose.production.yml` builds the static bundle and serves it with nginx.
- **E2E configuration**
  - `cypress.config.ts` runs the same specs against a demo backend (the default) or the real API (the `liveProfile` flag). It also registers the Node-side `cy.task` handlers.
- **Shared test support (`tests/`)**
  - `tests/support/e2e/` is the domain-free Cypress toolkit:
    - Custom commands: `commands.ts`, `journey.ts`, `fixtures.ts`, `scenario.ts`.
    - Typed task wrappers: `harness.ts`, `admin-api-task.ts`.
    - Accessibility and layout checks: `a11y-sweep.ts`, `a11y-task.ts`, `layout-checks.ts`, `touch-task.ts`.
    - Design capture and viewport helpers: `design-capture.ts`, `apply-viewport.ts`.
    - Shared steps and runners: `action-table.ts`, `dialog-keyboard.ts`, `resilience.ts`.
  - `tests/lighthouse/site.ts` holds the Lighthouse cases and audit exceptions that belong to no module.
  - `tests/cross-cutting/ui-guidelines-register.schema.ts` is the Zod schema for the UI-guideline register.

## How it connects

- **`src/modules/`, `src/ui/organisms/`, `src/ui/vuetify/`, `src/infrastructure/http/`, `src/infrastructure/utils/`:** The root configs apply to this code. ESLint boundaries enforce the tier ladder over it. Modules call the shared sweep and resilience helpers from their own `tests/e2e/` specs. The a11y sweep takes each module's `routes.ts` routes, and a coverage spec checks that every route is visited. The `src/infrastructure/` and `src/ui/` directories supply the HTTP, utility, Vuetify and organism code the app and its tests use.
- **`shared/`:** This is a listed dependency of the root. The evidence given does not describe how it is used.
- **`scripts/`, `scripts/audit/`, `scripts/e2e/`, `scripts/eslint/`, `scripts/lighthouse/`, `scripts/mutation/`, `scripts/pairing/`:** The npm scripts and configs hand work to these tool directories.
  - `scripts/e2e/` holds the logic behind `tests/support/e2e/harness.ts`.
  - `scripts/audit/` holds the audit skills and registers, such as `code-shape` for knip and the `ui-guidelines` register.
  - `scripts/eslint/`, `scripts/lighthouse/` and `scripts/mutation/` pair with the ESLint, Lighthouse and Stryker setups.
  - `scripts/pairing/` appears as a dependency, but the evidence does not describe its role.
- **`openapi.yaml`:** This is the contract. `orval.config.ts` generates from it, and `tests/support/e2e/envelope.ts` guards stubbed error statuses against it.

## Where to start

- `ARCHITECTURE.md`: a map of where things live, written for a first-time reader.
- `CLAUDE.md`: the house rules that `CONTRIBUTING.md` defers to.
- After those, skim `package.json` for the available scripts.

## Connected modules
```mermaid
flowchart LR
    m_root["/ (repository root)"]
    m_scripts["scripts/<br/>9 files"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_eslint["scripts/eslint/<br/>16 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_scripts_pairing["scripts/pairing/<br/>4 files"]
    m_shared["shared/<br/>3 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>20 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src_modules["src/modules/<br/>36 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_src_ui_vuetify["src/ui/vuetify/<br/>5 files"]
    m_root --- m_scripts
    m_root --- m_scripts_audit
    m_root --- m_scripts_e2e
    m_root --- m_scripts_eslint
    m_root --- m_scripts_lighthouse
    m_root --- m_scripts_mutation
    m_root --- m_scripts_pairing
    m_root --- m_shared
    m_root --- m_src_infrastructure_http
    m_root --- m_src_infrastructure_utils
    m_root --- m_src_modules
    m_root --- m_src_ui_organisms
    m_root --- m_src_ui_vuetify
    style m_root stroke-width:3px
```

[[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_scripts_eslint|scripts/eslint/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_scripts_pairing|scripts/pairing/]] · [[boilerplate-vue-frontend_shared|shared/]] · [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules|src/modules/]] · [[boilerplate-vue-frontend_src_ui_organisms|src/ui/organisms/]] · [[boilerplate-vue-frontend_src_ui_vuetify|src/ui/vuetify/]]

## Files
- `ARCHITECTURE.md` — A map of the repository for someone opening it for the first time. It names where things live and
- `CLAUDE.md` — Stage: pre-release
- `CONTRIBUTING.md` — The house rules are in [CLAUDE.md](CLAUDE.md); the docs are in [`docs/`](docs/index.md). This page is
- `INSTALL.md` — What this frontend needs from outside the code before it is yours: a domain, a certificate, a brand,
- `README.md` — > Vue 3 + TypeScript SPA. Contract-first and modular.
- `SECURITY.md` — Please report security vulnerabilities through GitHub's private
- `cypress.config.ts` — The Cypress configuration for every suite that needs a real browser. The same specs run in two profiles: the demo backend (the default) and the real API (the `liveProfile` flag, which `cy.restore()` branches on). The config pins the viewport, sets retry and memory behavior, wires up the tag filter, and registers the Node-side tasks that specs call through `cy.task`.
- `docker-compose.production.yml` — Production stack for the frontend. It builds the static Vite bundle with `docker/Dockerfile.production` and serves it with nginx. The development stack in `docker-compose.yml` is separate; it bind-mounts the working tree and runs the Vite dev server. Run it with `docker compose -f docker-compose.production.yml up -d --build`.
- `docker-compose.yml` — Docker Compose configuration for the frontend project. It defines two services: `app`, a Vue/Vite dev server, and `docs`, a VitePress static site served by Nginx.
- `eslint.config.ts` — The flat ESLint configuration for the front-end project. It composes the base JS, TypeScript, Vue, accessibility, Vitest, Cypress, JSDoc, regexp, unicorn and stylistic configs, and adds project-specific architecture enforcement. The main addition is a module/tier dependency ladder built with `eslint-plugin-boundaries`. Much of that policy is derived from the module manifest and the folder layout, so adding a domain doesn't mean editing this file.
- `index.html` — The HTML entry point for a Vue 3 boilerplate app (accounts, notes, languages). It sets up head metadata, shows a static loading splash before any JavaScript runs, and loads the runtime config script and the app bundle.
- `knip.config.ts` — Configuration for [knip](https://knip.dev), which reports unused files, exports and dependencies by walking imports from entry points. It is read by the `code-shape` audit (see `scripts/audit/code-shape/SKILL.md`), not by a gate. Knip's output is a list of candidates for the audit to judge, not a verdict. The file only declares what knip cannot discover on its own.
- `orval.config.ts` — Orval configuration that generates the project's API client from `openapi.yaml`. It defines two generation targets, `api` (typed axios functions and TS types) and `zodSchemas` (Zod schemas), and includes a transformer that fixes operation naming for endpoints that accept both JSON and multipart bodies.
- `package.json` — npm manifest for `boilerplate-vue-frontend` (v2.0.0, private, ESM, AGPL-3.0-or-later). It defines the project's dependencies and a large set of npm scripts for development, building, linting, contract code generation, auditing, and unit, E2E, visual, Lighthouse and mutation testing.
- `release-please-config.json` — Configuration for [release-please](https://github.com/googleapis/release-please), the tool that automates release PRs, version bumps, and changelog generation. It declares how this repository's releases are managed.
- `stryker.config.json` — Configuration for Stryker mutation testing. It sets which source files get mutated, which test runner (Vitest) checks the mutants, how results are reported, and the score thresholds that decide pass or fail.
- `tests/cross-cutting/ui-guidelines-register.schema.ts` — Defines the zod schema for `scripts/audit/ui-guidelines/register.yaml`. That file has one row per UI-guideline check, or per rule the app deliberately does not apply. The schema sits beside the spec that reads the register, since that spec is the register's only reader in code. The audit's Step 0 reads the YAML directly by path.
- `tests/lighthouse/site.ts` — Declares the Lighthouse cases and audit exceptions that belong to no module: the shell's landing page, plus the exceptions applied to every case. Per its header, the rationale is in `docs/understand/tours.md`.
- `tests/support/e2e/a11y-sweep.ts` — Provides the shared Cypress "sweep" used by each module's e2e a11y spec. A sweep audits a set of routes at one authentication level with axe, and also runs the layout, touch and focus checks. It knows no domain. Callers pass their own routes, so deleting a module also deletes its accessibility coverage and leaves no orphaned central route list. A cross-cutting a11y-coverage spec checks that every route in each module's `routes.ts` is visited by some sweep.
- `tests/support/e2e/a11y-task.ts` — The Node half of `cy.checkPageA11y()`. The browser-side command only fails on `serious`/`critical` axe findings and merely logs the rest, and those logs are effectively lost in `cypress run`. This task persists every finding to disk (one JSON file per spec under `reports/a11y/`, uploaded by CI as an artifact) so a later decision to tighten the threshold can start from data. It has to be a `cy.task` because the browser cannot write files.
- `tests/support/e2e/action-table.ts` — A single Cypress runner for "this control, answered with a failure or an empty list" rows. Modules declare rows next to their own code (`src/modules/<m>/tests/e2e/actions.cy.ts`), and this file owns the steps and assertions, so it names no domain. It runs for the jwt session mode only, because a stubbed answer never reaches the session layer. With `E2E_DESIGN_CAPTURE=true` the same rows are photographed instead of asserted (the loading state with the request held open, then the resulting error or empty state).
- `tests/support/e2e/admin-api-task.ts` — Node-side Cypress tasks for making backend API calls outside the browser. Because a plain `fetch` shares nothing with the page, it leaves the key the page holds in `sessionStorage` untouched. It exists so fixtures can provision spec subjects with the shared admin key, and so "guest" checks can truly carry no credential.
- `tests/support/e2e/apply-viewport.ts` — Provides a single Cypress helper, `applyViewport`, that lays the app out at a named device size and configures touch input to match. It exists as the one seam for viewport changes, so specs and sweeps don't each set size and input mode themselves. It also verifies the page actually received the requested size.
- `tests/support/e2e/commands.ts` — Registers the project's custom Cypress commands for end-to-end specs and declares their types by augmenting Cypress's global `Chainable` interface. The commands cover resetting backend data, signing in, waiting for network idle, visual and accessibility checks, reading mailed emails, navigating the app bar, and skipping tests by profile (demo or live). Specs get one shared vocabulary that works against either backend profile.
- `tests/support/e2e/design-capture.ts` — Defines the Cypress custom command `cy.captureDesign()`. It photographs a page in viewport-sized pieces so a reviewer, human or AI, can read the result as PNGs. The command only gathers evidence and never asserts on the design. Node tasks in `capture-task.ts` stitch and tile the pieces afterwards. The module doc says the flow is: freeze the page, measure it, scroll and shoot it in pieces, check each piece is the viewport's size, read what a picture cannot show, then hand the pieces to Node. It points to `docs/build/design-review.md` for reading the output.
- `tests/support/e2e/dialog-keyboard.ts` — A Cypress e2e helper that asserts the keyboard contract of a modal dialog in a single call, following the WAI-ARIA Authoring Practices "Dialog (Modal)" pattern: focus moves in on open, Tab stays inside, Escape closes, and focus returns to the opener. It uses real key presses (`cypress-real-events`) because a focus trap is native browser behaviour that synthetic `Tab` events can't reproduce.
- `tests/support/e2e/e2e.ts` — Cypress e2e support entry point. It loads plugins and the project's support modules, registers tag filtering, and sets global per-test defaults (uncaught-exception handling, clean cookies/storage, analytics consent denied) so every spec starts from the same neutral state.
- `tests/support/e2e/envelope.ts` — Cypress e2e helper for tests that stub error responses. It guards against stubbing a status the API contract (`openapi.yaml`) doesn't declare for an operation, and re-exports the error-envelope building blocks so specs can import them from one place.
- `tests/support/e2e/fixtures.ts` — Registers Cypress custom commands that let end-to-end specs reach demo data by property rather than by a specific record id or title. Ids are deliberately format-free in the shared contract, so specs shouldn't hard-code a backend's private choices. This file covers the "make one" route: arrange state through the API before the page opens. The "ask the backend" route is a separate lookup command, described in the file's header comment.
- `tests/support/e2e/harness.ts` — Typed, promise-style wrappers over Cypress `cy.task` calls for the E2E harness's Node-side capabilities. These include a second device session, API calls made with an API key or no credential, TOTP codes, and the webhook receiver (the demo profile's sink or the live profile's `webhook-tester`). Specs call plain functions such as `loginDevice('user').then((device) => …)`, so the compiler knows what each one returns. The underlying logic lives in `scripts/e2e/`.
- `tests/support/e2e/images.ts` — Shared Cypress helper for e2e specs that upload an image. Because a RabbitMQ broker digests the image off the request, a page's first paint may still show the pre-digest `src`, and neither app pushes the update. This file provides a reload-and-poll helper that waits for the final `src`.
- `tests/support/e2e/journey.ts` — Cypress custom commands for long "journey" specs, where one `it` walks a whole story. It lets a spec name its phases (`cy.step`) so failures say where in the story they happened. It also gives specs levers on the demo backend's clock and jobs, plus two browser helpers (clipboard, `window.open`). Importing the file registers the commands and the global `fail` and `beforeEach` hooks.
- `tests/support/e2e/layout-checks.ts` — Cypress support module holding the layout checks for the a11y sweep: what a phone, tablet or short screen does to a page that looked fine on desktop. Because Vuetify sets `html { overflow-x: hidden }`, a too-wide element is clipped rather than scrolled to, so the checks read element geometry and name the offending element instead of waiting for a scrollbar. It runs inside `a11y-sweep.ts` at each size of the viewport matrix.
- `tests/support/e2e/layout-task.ts` — The Node-side half of `cy.checkLayout()`. The browser half fails only on blocking findings, and the Cypress log is not read during `cypress run`. This file therefore persists every layout finding (accepted and advisory ones included) to `reports/a11y/<spec>.layout.json`, next to the axe report that CI already uploads. It is exposed as a `cy.task` because browser code cannot write files.
- `tests/support/e2e/resilience.ts` — Shared Cypress helpers that apply two data-independent health assertions to any route: the page logs no unexpected console errors or warnings, and it fits its screen (no overflow, nothing clipped). The central resilience spec and each shop module's own spec both use them, so every route is held to the same checks without naming specific values. The checks use no random data, because a console spy and a geometry check work against any dataset, and generated data would make failures hard to reproduce.
- `tests/support/e2e/scenario.ts` — Gives Cypress specs a way to learn what the running backend actually seeded: the login accounts, the admin key, and one row id per named guarantee (e.g. `order.paid`, `product.rich`). Specs ask for rows by published name instead of hard-coding backend-specific ids. It is also the only way to reach an order, because the paired backend mints order ids when it builds the shop.
- `tests/support/e2e/spec-report.ts` — Read-merge-write helper for per-spec JSON report files used by Cypress tasks. Each spec gets one file, with one entry per audited state keyed by its label. A retried test overwrites its own entry instead of adding a duplicate. CI shards run different specs, so no two processes write the same file.
- `tests/support/e2e/statistics.ts` — Cypress helper that turns on Umami usage statistics for a single test. A build with no Umami configured never asks for consent, so a spec about the consent question would have nothing to check. This helper configures Umami at test time and stubs the tracker script so no real network call is made.
- `tests/support/e2e/sweep-state.ts` — Shared helper that brings a page into the state a sweep audits: route, viewport size, theme and a `prepare` step. The a11y sweep, layout checks, visual cases and design capture all start from the same place, so these steps live here once.
- `tests/support/e2e/touch-task.ts` — The Node-side half of the touch-reachability check. It writes every touch finding, including non-failing hints, to disk under `reports/touch/<spec>.json`. Cypress logs are only seen in `cypress open`, so without this the hints would scroll past once. CI uploads the reports, as it does for the a11y reports. It has to be a `cy.task` because the browser cannot write files.
- `tests/support/e2e/touch.ts` — Touch emulation for Cypress e2e specs, exposed as typed custom commands. Headless Chromium has no touch screen, so a phone-sized viewport alone still lays out for a mouse. This file uses a Chrome DevTools Protocol call (`Emulation.setTouchEmulationEnabled`) to flip `(hover: none)`, `(pointer: coarse)` and `ontouchstart` so Vuetify's touch-only CSS applies. `applyViewport` enables it for viewports marked `touch`, so specs rarely call it directly.
- `tests/support/e2e/unique.ts` — Provides a single helper that generates a name fragment no other test run can have used. E2E specs share one backend, and that backend keeps whatever a run created. Names therefore have to be unique across runs.
- `tests/support/e2e/visual-sweep.ts` — Provides `sweepVisual`, a shared Cypress helper that runs a visual-regression sweep over a group of screens at one authentication level. It lives under `tests/support/` so every module's visual spec can import it, and it deliberately names no domain or screen list. Baselines stay beside each calling spec (`__snapshots__`), so a module's screenshots are removed with the module. The file's header comment also explains that this suite is kept outside `npm run complete`, because fonts and antialiasing shift pixels between machines.
- `tests/support/e2e/visual-task.ts` — Implements the image comparison behind `cy.compareSnapshot()`. It runs in Cypress' Node process, registered as a task in `cypress.config.ts`, because the browser cannot read the committed baseline files. It is a hand-rolled wrapper around `pixelmatch` and `pngjs`, so the tolerance and the missing-baseline behaviour are visible and editable instead of hidden behind plugin options.
- `tests/support/lighthouse/case.ts` — Defines the type shape of one Lighthouse audit case: which route to load, who views it, and which audit failures are known and accepted. Cases live alongside their module (`src/modules/<name>/tests/lighthouse.ts`) so deleting a module removes its cases; `tests/lighthouse/site.ts` holds cases belonging to no module. The file contains only types, with no runtime code.
- `tests/support/problem-stub.ts` — Builds stubbed failure responses for Cypress tests that match what the backend's `rejectResponse` produces (RFC 9457 problem details). A hand-typed stub can drift from the real shape, so a page could pass against a body the backend never sends. Building every stub here, typed on the contract's error-code list, keeps them honest.
- `tests/support/scenario-description.ts` — Defines the Cypress-free types that describe what a running backend says it seeded: the logins and one row id per guarantee name. The Cypress support code (`tests/support/e2e/scenario.ts`) and the Node Lighthouse runner (`scripts/lighthouse/`, which reads `GET /__test/scenario`) share this one shape. The file contains types only and no runtime code.
- `tests/support/stub.ts` — Provides the single sanctioned cast for hand-built test stubs. A stub rarely satisfies a framework type such as `RouteLocationNormalized` or `AxiosError`, so a cast is unavoidable. This file keeps that cast in one named, searchable helper instead of `as unknown as T` scattered across suites.
- `tests/support/unit/account-view.ts` — A unit-test fixture that builds the "account view" the server returns for `GET /account` and after sign-in: the account record, its packed permission rules, and an idle-activity timestamp. Fixtures are kept in packed form because the session store unpacks them with CASL's own reader, so an unpacked fixture would be unusable by a real client.
- `tests/support/unit/axe.ts` — A single helper that runs one axe-core accessibility audit against a rendered DOM in the unit specs and returns the violations as readable lines. Every unit a11y spec goes through it so the jsdom-specific axe options live in one place. jsdom computes no layout, so some rules can only give false answers there.
- `tests/support/unit/badge-host.ts` — Test helper that mounts a badge's setup the way the shell runs it: inside a Vue component, under a `vue-router` instance. This gives route-change triggers a real route to watch. It also provides a helper for simulating tab visibility changes.
- `tests/support/unit/config-answer.ts` — A test fixture that builds a `GET /config` response body. It returns a complete, contract-shaped answer with sensible defaults, so each test overrides only the parts it cares about.
- `tests/support/unit/contract-data.ts` — A Zod 4 schema-driven test-data generator. It's a fork of the backend's contract-data helper and is not kept in sync with it. It is pointed at the generated REST Zod schemas. The form property specs use it to check that a form accepts every legal body and rejects each body that has exactly one broken field. It walks Zod 4's own definition introspection itself, because generator libraries lag behind Zod major versions.
- `tests/support/unit/expect-warning.ts` — Makes any `[Vue warn]` emitted during a unit test fail that test, unless the test explicitly declared it expected. Vue and Vuetify deprecations surface only as console warnings, which a green run would otherwise hide. The file provides the watcher and the one function specs call, `expectWarning`.
- `tests/support/unit/fake-session.ts` — Lets unit tests sign in and out without the module that owns sign-in. The core's `isAuth` is `hasSession && viewer`, and `hasSession` answers to whichever `SessionCredential` is registered. A spec outside `account` registers a fake credential instead of writing a token into a store it doesn't depend on.
- `tests/support/unit/fixtures-notes.ts` — A typed test-data factory for the `notes` module's contract entity, `Note`. Specs call it to get a valid note and override only the fields they care about. The file is tied to the `notes` module (header `// requires-module: notes`) and is deleted along with it.
- `tests/support/unit/fixtures.ts` — Provides a typed factory for the one contract shape the shell's own unit specs build: `aProblem`, the RFC 9457 problem details a failed HTTP call rejects with. It is typed against the generated `Problem`, so a member the contract adds or requires becomes a compile error here instead of unnoticed drift. It is a fork of the paired backend's `tests/support/body-of.ts` and is not kept in step with it.
- `tests/support/unit/human-check-stub.ts` — A test helper that stands in for the real `human-check` slot widget in specs of forms that host it. The stub emits `solved` with a fixed token as soon as it mounts, mimicking the real widget after a visitor passes. The real widget's branching is tested separately in `src/modules/<name>/tests/human-check.spec.ts`.
- `tests/support/unit/install-interceptors.ts` — A unit-test helper that registers the app's axios interceptors on the shared HTTP instance. In production `src/main.ts` does this at boot, and the http tier no longer does it on import. Specs that exercise the real shared instance therefore have to install the interceptors themselves.
- `tests/support/unit/jsdom-quiet-css.environment.ts` — A custom Vitest environment named `jsdom-quiet-css`. It is Vitest's built-in jsdom environment with one change: jsdom's "Could not parse CSS stylesheet" errors are suppressed. Vuetify's stylesheets nest `@media` inside `@layer`, which jsdom's CSS parser can't read. The error is harmless, because jsdom keeps every rule it can parse, but it floods test output. CSS stays fully enabled, so specs can still assert on computed styles, which `css: false` would not allow.
- `tests/support/unit/keyed-write-cases.ts` — A shared Vitest helper that registers the standard test cases every idempotent write must pass. These are writes that send an `Idempotency-Key` header through `sendKeyed`. It runs against the calling store spec's own mocked `orvalMutator`, so each store doesn't have to re-implement the key-reuse rules.
- `tests/support/unit/knobs.ts` — Defines environment-driven "depth knobs" that control how hard the generative unit specs push, such as how many cases a property test runs. It is a fork of the paired backend's knobs file and is not kept in sync with it. Lowering a knob changes what a spec asks, never what the code under test answers. Nothing under `src/` reads these values.
- `tests/support/unit/mounted-vm.ts` — Two small test helpers that wrap `wrapper.vm` (the `@vue/test-utils` handle to a mounted component instance). The `ComponentPublicInstance` cast lives here once, because TypeScript-ESLint cannot fully resolve a `.vue` SFC's instance type in a `VueWrapper`. That keeps unsafe `wrapper.vm.$nextTick()` and `.vm.$emit(...)` calls out of the specs.
- `tests/support/unit/msw-server.ts` — Defines the single shared MSW (Mock Service Worker) server used by all unit specs. It is created with no handlers, so any request a spec has not mocked is refused instead of being sent. It imports only `msw/node`, which keeps `setup.ts` free of the app graph.
- `tests/support/unit/order-seed.ts` — Provides the shuffle seed for the unit test suite, derived from the commit SHA. One commit always gets one test order, so anyone on that commit can replay a red run with `npx vitest run --sequence.seed=<seed>`. A new commit gives a new order, so a test that depends on its neighbour fails on the commit that introduces the dependency. The backend derives its seed the same way in its own `order-seed.ts`.
- `tests/support/unit/orval-fixture-schema.ts` — Test helpers that prove hand-typed mock data matches the generated API contract. A spec that mocks `orvalMutator` (or a generated `@api` function) bypasses the app's own response validation, so a fixture can drift from the contract unnoticed. These helpers parse the fixture or request body through the contract's Zod schema and fail if it doesn't match.
- `tests/support/unit/pattern-samples.ts` — A single lookup table of known-good sample strings for regex `pattern`s that the API contract (`openapi.yaml`) declares but that a generator can't build a value for on its own. Every generator that walks the contract shares it, so a tricky pattern is registered once. A generator that finds no entry fails loudly instead of emitting a value the contract forbids. It is a fork of a backend file and is not kept in step with it.
- `tests/support/unit/setup.ts` — Vitest setup file for unit specs. It polyfills browser APIs that jsdom lacks (needed by Vuetify), resets shared state between tests, and wires in the MSW server, fast-check defaults, and Vue-warning enforcement. It has no exports. It works through side effects and global hooks.
- `tests/support/unit/watch-handle.ts` — Provides a shared test helper that builds a stand-in `IWatchHandle` for specs that mock a store's `watchTarget`/`watchOne` (e.g. `useX`, `watchProduct`). With it, the component under test never sets up a real TanStack watcher. In vue-toolkit 5, watchers return the watched `data` and its fetch state alongside `{ stop, refetch, suspense, error }`, not a bare stop function. This factory replaces several specs that each hand-rolled the same shape.
- `tests/support/unit/wire-modules.ts` — Test helper that wires the enabled modules into the core runtime the same way `src/main.ts` does at boot. `infrastructure` is the bottom tier and cannot import `@/modules`, so the composition root hands down locale dictionaries, audit/event targets and response-schema rows. Specs that exercise those subsystems outside the app must do the same. Otherwise translation keys render as their own names and unmapped responses go unvalidated, with no crash. This helper prevents that silent pass.
- `tsconfig.app.json` — TypeScript project config for the application code (Vue source plus the generated API client and contracts). It extends the Vue DOM base config and deliberately excludes test support code, which lives in separate projects with their own ambient types (Cypress for e2e, Vitest for unit).
- `tsconfig.cypress.json` — TypeScript project config for the Cypress end-to-end specs, their support code, and the Node-side scripts that `cypress.config.ts` pulls in. It extends `tsconfig.app.json` but swaps in Cypress' ambient types. It is the only project that claims the per-module e2e specs, because the app project excludes `src/modules/*/tests/**`.
- `tsconfig.json` — Root TypeScript configuration that acts as a solution-style entry point. It compiles no files itself and delegates to four project-specific configs via project references.
- `tsconfig.node.json` — TypeScript project config for Node-executed code: build/tool configs, scripts, and Node-side test support. It is type-check only (`noEmit`) and sits apart from the browser/app tsconfig so these files get Node types and bundler-style module resolution.
- `tsconfig.vitest.json` — TypeScript project config used to type-check the unit-test side of the codebase (Vitest specs, test support code, and the sources they import). It extends a base app config and adds the test files, DOM/Node/jsdom typings, and incremental-build settings.
- `vite.config.ts` — Vite configuration for the Vue 3 app. It exports a mode-aware `defineConfig` that sets the base URL, dev server, plugins, path aliases, and build and chunking behaviour. It also bakes in several environment-driven and dev-only conveniences.
- `vitest.config.mutation.ts` — Vitest config used only by Stryker (`npm run test:mutation`). It is the base `vitest.config.ts` with `test.root` removed and a few test-pool and exclusion overrides. Stryker runs vitest inside a copied `.stryker-tmp/sandbox-*` directory. There, the base config's `root` resolves to the sandbox directory itself, and the dry run fails with `ERR_LOAD_URL`.
- `vitest.config.ts` — Vitest configuration for the unit and component suite, which runs in jsdom. It takes the app's resolved Vite config and deep-merges the test settings over it. Browser, service-worker and navigation tests belong to Cypress. Vitest does not type-check, so `npm run type-check-only` is the real compile check.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
