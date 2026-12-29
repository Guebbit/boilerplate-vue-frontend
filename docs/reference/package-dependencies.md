---
type: reference
audience: [developer]
---

# Package Dependencies

This page is the short map of `package.json` dependencies.
Groups are organised by concern, with same-namespace tools together where that helps the mental map.

## Runtime dependencies

| Group          | Packages                                                          | Why they exist here                                                                                                                                                                       | Read more                                                                                  |
| -------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Vue framework  | `vue`, `pinia`, `@vue/devtools-api`, `vue-router`, `vue-i18n`     | UI, state, navigation, localisation                                                                                                                                                       | [State & Routing](../understand/state-and-routing.md)                                      |
| HTTP client    | `axios`                                                           | single HTTP client used by the generated API client                                                                                                                                       | [Runtime](../understand/runtime.md)                                                        |
| Validation     | `zod`                                                             | form and response validation; schemas generated from `openapi.yaml`                                                                                                                       | [OpenAPI Workflow](../build/openapi-workflow.md)                                           |
| Observability  | `@grafana/faro-web-sdk`, `@grafana/faro-web-tracing`              | error monitoring + frontend tracing + web-vitals; Umami analytics loads via injected script                                                                                               | [Observability](../operate/observability.md)                                               |
| Realtime       | — (clients in `src/infrastructure/`)                              | SSE via native browser APIs                                                                                                                                                               | [Realtime](../understand/realtime.md)                                                      |
| Guebbit shared | `@guebbit/vue-toolkit`, `@guebbit/js-toolkit`                     | the REST/CRUD stores, form validation and notifications; plain-JS helpers (cookies, dates)                                                                                                | [Tools Explained](../understand/tools-explained.md)                                        |
| UI             | `vuetify`, `tailwindcss`, `lucide-vue-next`, `@fontsource/roboto` | component library and theme, utility classes, icons, the self-hosted font                                                                                                                 | [UI Kit](./src-ui.md)                                                                      |
| Permissions    | `@casl/ability`                                                   | the server's own packed rules, evaluated in the browser to decide what to render (`session.can`)                                                                                          | [Security](../understand/security.md)                                                      |
| Data           | `@tanstack/vue-query`, `lodash-es`, `qrcode`                      | the query client under every store; small collection helpers; the 2FA enrolment QR                                                                                                        | [State & Routing](../understand/state-and-routing.md)                                      |
| Guided tours   | `driver.js`                                                       | the welcome and page tours' popovers (MIT, tiny, framework-free); wrapped in one composable and loaded on first use, never in the boot bundle                                             | [Guided tours](../understand/tours.md)                                                     |
| Downloads      | `content-disposition`                                             | parses the server's `Content-Disposition` (RFC 6266, `filename*` included) so a download is saved under the name the server chose; zero dependencies, browser-safe                        | [Request Flow](../understand/request-flow-strategies.md#downloads-are-named-by-the-server) |
| Charts         | `mermaid`                                                         | for example a stats module's charts (`xychart-beta`, `pie`) drawn from text; dynamic `import()` on the stats routes only, never in the boot bundle. No chart library: see the module page | A module that draws charts                                                                 |

## Dev dependencies

| Group                          | Packages                                                                                                                                                                                                       | Why they exist here                                                                                                                                                                                                                                                              | Read more                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Build toolchain                | `vite`, `@vitejs/plugin-vue`, `vue-tsc`                                                                                                                                                                        | SFC compilation, type-check                                                                                                                                                                                                                                                      | [Runtime](../understand/runtime.md)                           |
| TypeScript                     | `typescript`                                                                                                                                                                                                   | source language                                                                                                                                                                                                                                                                  | [Runtime](../understand/runtime.md)                           |
| API codegen                    | `orval`                                                                                                                                                                                                        | generate `contracts/rest.generated/` from `openapi.yaml`                                                                                                                                                                                                                         | [OpenAPI Workflow](../build/openapi-workflow.md)              |
| AsyncAPI codegen               | `@asyncapi/modelina`                                                                                                                                                                                           | generate `contracts/asyncapi.generated.ts`                                                                                                                                                                                                                                       | [AsyncAPI Workflow](../build/asyncapi-workflow.md)            |
| HTTP interception (unit tests) | `msw`                                                                                                                                                                                                          | Node adapter running one shared server for every unit spec: it answers the specs that mock HTTP and refuses any request nobody mocked                                                                                                                                            | [Unit testing](../build/unit-testing.md)                      |
| Unit testing                   | `vitest`, `@vue/test-utils`, `jsdom`                                                                                                                                                                           | unit test runner + Vue component mounting + DOM environment                                                                                                                                                                                                                      | [Testing](../build/testing-and-docs.md)                       |
| E2E testing                    | `cypress`, `@cypress/grep`, `start-server-and-test`, `otplib`                                                                                                                                                  | browser e2e tests, filtered by `@smoke` tag for the per-push live tier and by `@visual-*` tag for a partial visual re-record (Cypress's own plugin, v7); boots Vite before running Cypress; `otplib` (same major as the backend) computes the authenticator code a journey types | [Testing](../build/testing-and-docs.md)                       |
| Lab performance                | `lighthouse`, `chrome-launcher`, `puppeteer-core`                                                                                                                                                              | the Lighthouse Node API, pinned exactly; not `@lhci/cli` (frozen on Lighthouse 12, and its defaults upload reports) and not full `puppeteer` (downloads a browser)                                                                                                               | [Testing](../build/testing-and-docs.md)                       |
| Linting                        | `eslint`, `eslint-plugin-vue`, `typescript-eslint`, `eslint-plugin-unicorn`, `eslint-plugin-regexp`, `@stylistic/eslint-plugin`, `eslint-plugin-better-tailwindcss`, `vue-eslint-parser`, `postcss`, `globals` | lint rules, Vue-aware + TS-aware parsing, regular-expression checks (ReDoS-prone and useless patterns), the blank line between declarations, Tailwind class checks against the theme, template comment rules, CSS parsing for the design specs                                   | [Testing](../build/testing-and-docs.md)                       |
| Import graph                   | `dependency-cruiser`                                                                                                                                                                                           | the one graph rule, `no-circular` over the runtime graph (`.dependency-cruiser.cjs`), run by `npm run check:architecture`; the tier walls stay in ESLint                                                                                                                         |
| CI workflows                   | `@actions/workflow-parser`                                                                                                                                                                                     | GitHub's own workflow and action parser, run by `npm run check:workflows`                                                                                                                                                                                                        |
| Formatting                     | `prettier`                                                                                                                                                                                                     | consistent code formatting                                                                                                                                                                                                                                                       | [Testing](../build/testing-and-docs.md)                       |
| Git hooks                      | `husky`, `lint-staged`                                                                                                                                                                                         | the pre-commit hook; `lint-staged` scopes lint + format to staged files only, so an unrelated dirty file in the checkout cannot fail or rewrite someone else's commit                                                                                                            | [Testing](../build/testing-and-docs.md)                       |
| Pseudo-localization            | `pseudo-localization`                                                                                                                                                                                          | the engine of the `en-XA` pseudo-locale: accents a string. Loaded by a dynamic `import()` only under a build-time flag, so never in a production bundle                                                                                                                          | [i18n](../understand/i18n.md#the-pseudo-locale)               |
| Docs                           | `vitepress`                                                                                                                                                                                                    | docs site, diagrams, offline search                                                                                                                                                                                                                                              | [Testing](../build/testing-and-docs.md)                       |
| Licence check                  | `spdx-satisfies`, `@types/spdx-satisfies`                                                                                                                                                                      | reads the SPDX licence expressions of the lock for the `licences` CI job (report only, never a gate)                                                                                                                                                                             | [Licence report](../build/dependency-audit.md#licence-report) |

## Quick take

- Runtime dependencies are intentionally lean: Vue ecosystem + axios + Zod + observability.
- Heavy tooling — codegen, testing, docs, and the Vite plugins `vite.config.ts` loads at build
  time — is in `devDependencies`. Nothing installs this repo as a library, so the split is about
  stating the runtime surface honestly rather than about what ships.
- `@vue/devtools-api` is `pinia` 4's required peer. Pinia lists it as a peer, and this repo sets `legacy-peer-deps` (see `.npmrc`), which does not install peers, so it is a direct dependency here.
- `@tanstack/vue-query` is the one client every store's resource shares (`src/infrastructure/query-client.ts`); it is also the required peer of `@guebbit/vue-toolkit`, whose composables cannot run without it.
- Grafana Faro and Umami are no-ops when their env vars are absent — safe to ship without configuring them.
- **`@asyncapi/cli` is deliberately not here.** It measured at ~446 MB transitive in this repo (and
  again in the paired backend), bundled a web app (Studio) nobody opened, and by default sent a
  telemetry event to a third party on every run, including inside the pre-commit gate. This repo
  does not lint the contract at all: the backend does, and only its identical copy lands here.
- **`altcha`** is the official widget for the backend's self-hosted `altcha` human-challenge
  provider — same project family as the backend's own `altcha-lib`, MIT-licensed, actively
  maintained, and the only npm package the human-check component depends on (see antibot): its `turnstile` branch loads
  Cloudflare's vendor script directly rather than adding a wrapper for one `render()` call.

## Browser floor

`mermaid` 12 raises the floor to Safari 17.4+ for the staff stats charts and for the docs site: the
docs diagrams load the same `mermaid` in the reader's browser. A browser below it, or a chunk that
fails to load, shows the stats chart's failed state (the table view still holds the numbers); a docs
diagram stays undrawn and the cause is logged to the console.

## Install scripts

`.npmrc` sets `strict-allow-scripts`: a package's install script runs only if `package.json`
`allowScripts` names it. Entries are by **package name**, not `name@version`
(`allow-scripts-pin=false`).

- **Why not pinned:** dependabot's grouped bumps cannot re-approve a pin, so every bump failed
  `npm ci` with `ESTRICTALLOWSCRIPTS`.
- **What still guards a version change:** the lockfile integrity hash and the human merge, except for the
  small dev-tool updates that merge by themselves (below): there it is CI and the cooldown. The
  7-day dependabot cooldown covers dependabot only; `.npmrc` `min-release-age=7` gives a local
  `npm install` the same cooldown (override once with `--min-release-age=0`).
- **What guards production:** all three images (`docker/Dockerfile`, `Dockerfile.docs`, `Dockerfile.production`) install with `--ignore-scripts`, then run `npm run regenerate` once after `COPY . .`: the one script they need.
- **Counter-view:** npm's own default and LavaMoat pin versions, so a hijacked release of an
  approved package cannot run its script. pnpm, Bun and Yarn Berry approve by name.
- **A new script is still reviewed once:** `npm view <pkg>@<version> scripts`, then
  `npm approve-scripts <pkg>`, never `--all`.
- **Deny a script that does nothing:** `@parcel/watcher` is `false` because its install step is a
  no-op without `npm_config_build_from_source`; the binaries arrive as optional dependencies.
- **`msw` and `vue-demi` are `false` too:** `msw`'s script returns early without
  `msw.workerDirectory`, and `vue-demi`'s default `lib/` is already the Vue 3 build. `msw` becomes
  needed if `msw.workerDirectory` is ever set, because the worker copy then silently stops.

The paired backend's dependency-vetting page holds the longer argument.

## Held versions

Measured 2026-11-16. Everything else is on its latest release; what is not is here, with the run
that says why. The paired backend's pending-major-upgrades page holds its own list.

| Package       | Now   | Latest | Why it waits                                                               |
| ------------- | ----- | ------ | -------------------------------------------------------------------------- |
| `cypress`     | 15.21 | 16.2   | `cypress-axe` peers 15; `cy.exec` is removed; every visual baseline moves. |
| `pixelmatch`  | 7.2   | 8.0    | Changes every diff count, which is a visual-gate decision for a person.    |
| `typescript`  | 6.0.3 | 7.0.2  | `typescript-eslint`, `ts-jest` and `vue-tsc` do not accept 7 yet.          |
| `@types/node` | 24    | 26     | Moves with the Node runtime.                                               |

`.github/dependabot.yml` holds the `cypress` and `typescript` majors for these reasons. Its npm updates come on
Tuesday at 07:35 UTC (the paired backend's are at 07:05). A release waits 7 days, an npm major 30. Two groups merge by
themselves once `ci` and `pr-title` are green: `dev-minor-patch` and `tested-images` (Node, `nginx-unprivileged`). The
others wait for a person, `build-tools` and `browser-tools` among them, and so does `cypress`: its image in
`visual.yml` and `lighthouse.yml` moves with it. The whole policy, and how to switch it off:
[the backend's Dependabot policy](https://github.com/Guebbit/boilerplate-node-backend/blob/main/docs/build/dependency-vetting.md#dependabot-policy).

`eslint-plugin-unicorn` 80 and `jsdom` 31 were released less than seven days before they were taken
(the owner's explicit exception, once). Until 2026-11-22 a plain `npm install <pkg>` fails with
`ETARGET` on `eslint-plugin-unicorn@^80`, because `min-release-age` cannot resolve it; `npm ci`
reads the lockfile and is unaffected, and `--min-release-age=0` on that one command works.

## Overrides

`package.json` `overrides` pins a **transitive** package; a direct dependency gets its own range
bumped instead. Every entry is listed here with the advisory it closes.

| Override             | Pins      | Closes                                                                                                                                                                                                      |
| -------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `jsonpath-plus`      | `^10.4.0` | CRITICAL remote code execution in 7.2.0, reached through `@asyncapi/modelina` → `@asyncapi/multi-parser`, which aliases two old `@asyncapi/parser` builds (`parserapiv1`, `parserapiv2`) pinned to `^7.2.0` |
| `vitepress` → `vite` | `^6.4.6`  | GHSA-p4f5-76q4-ffq7 and the older `vite` / `esbuild` advisories: `vitepress` 1.6.4 asks for `^5.4.14`, which gets no fix. Remove it when `vitepress` 2 is stable                                            |

Why `jsonpath-plus` is an override and not a bump: no upstream release of `multi-parser` drops the `7.x` pin.

Why that one is safe: `modelina` only builds the AsyncAPI v3 parser (`AsyncAPIInputProcessor`), which
already ran on `jsonpath-plus` 10.4.0, so the aliased v1/v2 builds are never the ones that parse
our contract. The proof is `npm run regenerate`: `contracts/asyncapi.generated.ts` comes out
unchanged. The paired backend carries the same override; its dependency-vetting page lists it
beside the others.

## Related pages

- [Package Scripts](./package-scripts.md)
- [API](../build/api-contracts.md)
