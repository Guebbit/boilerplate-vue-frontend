---
type: task
audience: [developer]
---

# Unit Testing

The layer that answers: **does this one piece of logic — a component, a store, a plugin — behave correctly in isolation?** Fast (whole suite runs in a few seconds), deterministic, and the only layer that stubs the network at all — every layer above it runs against the real API.

## Tools

| Tool                                                         | Role                                                                                                                                                                                                               |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Vitest](https://vitest.dev/)                                | Test runner — same Vite config and transforms the app itself uses, so no separate build step                                                                                                                       |
| [@vue/test-utils](https://test-utils.vuejs.org/)             | Mounts components, drives props/emits/slots                                                                                                                                                                        |
| [jsdom](https://github.com/jsdom/jsdom)                      | DOM implementation Vitest runs component tests against (via `tests/support/unit/jsdom-quiet-css.environment.ts` — see that file for why it's a thin wrapper around plain `jsdom` rather than the string `'jsdom'`) |
| [Pinia](https://pinia.vuejs.org/) (`createPinia()` per test) | Stores under test get a fresh instance every time — no state leaks between tests                                                                                                                                   |
| `vi.mock()`                                                  | Replaces `@api` (the generated client), `@/infrastructure/observability`, etc. with hand-written stubs                                                                                                             |
| [msw/node](https://mswjs.io/docs/integrations/node)          | One shared server for every unit spec: an unmocked request is refused, and the transport specs mock HTTP for real instead of stubbing a module, see below                                                          |

## Where it sits

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 50, 'rankSpacing': 65}}}%%
flowchart TB
    Source["src/**\ncore · ui · platform · modules"] --> Unit["Vitest\ntests/unit/**/*.spec.ts"]
    Unit --> ModuleMock["vi.mock('@api', ...)\nhand-written return values"]
    Unit --> NodeMSW["msw/node\none shared server, real interceptor chain\nunmocked requests refused"]
    Unit --> Mutation["Stryker\nmutation-tests THIS layer\nsee Mutation Testing"]

    classDef src fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef test fill:#ddd6fe,stroke:#7c3aed,color:#111827;
    classDef mock fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef out fill:#dcfce7,stroke:#16a34a,color:#111827;
    class Source src;
    class Unit test;
    class ModuleMock,NodeMSW mock;
    class Mutation out;
```

Everything below this layer (components, Pinia stores, `src/infrastructure/http`, `src/infrastructure`) is exercised **without** a browser and **without** an API. That is enforced: `tests/support/unit/setup.ts` starts one shared MSW server (`tests/support/unit/msw-server.ts`) with `onUnhandledFrame: 'error'`, so a request no spec mocked is refused and logged as `[MSW] Error: intercepted a request without a matching request handler` instead of reaching whatever listens on `localhost:3000`. `VITE_API_URL` is pinned to `''` in `vitest.config.ts`, so a local `.env` cannot change a result. The refusal is not a test failure on its own: a spec that ignores the failed read still passes, so read the log. A spec that needs a real loopback listener adds `server.use(http.all(/^https:\/\/127\.0\.0\.1:\d+\//, () => passthrough()))` for that origin only (see `webhook-tester.spec.ts`) — a real browser talking to a real backend starts one layer up, in [The demo profile](./demo-profile.md).

## Patterns

### Component tests — mount + Vuetify plugin

Components that use Vuetify components internally (`v-number-input`, etc.) must be mounted with the app's real Vuetify plugin instance, otherwise Vuetify's own child components don't resolve:

```ts
import { mount } from '@vue/test-utils';
import vuetify from '@/ui/vuetify';

const mountSelect = (props = {}) =>
    mount(PageSizeSelect, { props, global: { plugins: [vuetify] } });
```

`tests/unit/ui/page-size-select.spec.ts` and `tests/unit/app/app-navigation.spec.ts` are the two examples.

### Store tests — stubbing the network boundary

A domain store is tested by stubbing where the network starts, not by hitting one: most store specs mock `@api` (the generated client, as below), and the rest mock `orvalMutator` so the real generated client and request/response validation still run:

```ts
vi.mock('@api', () => ({
    getNoteById: vi.fn(() => Promise.resolve(NOTE)),
    publishNote: vi.fn(() => Promise.resolve(NOTE))
}));
```

`createPinia()` + `setActivePinia()` in a `beforeEach` gives every test a clean store. This is the layer that catches a store forgetting to fire (or over-firing) an analytics event, or mishandling a not-yet-fetched empty state.

### The exception — a real HTTP server for the transport specs

a module's session spec (and, on the same approach, the two `http-validate-*.spec.ts`) is deliberately **not** stubbed at the module boundary. The 401 handling (the sign-in module's session answers it) lives entirely inside axios's interceptor chain (registered by `src/infrastructure/http/install.ts`, which each of these specs calls through `tests/support/unit/install-interceptors.ts`), so a hand-rolled stub would never actually exercise it — there'd be nothing to intercept. It registers handlers on the shared `msw/node` server and asserts on the request sequence. Any spec mocks an API read the same way, and the handlers are dropped after each test:

```ts
import { http, HttpResponse } from 'msw';
import { server } from '../../../support/unit/msw-server.ts';

beforeEach(() => {
    server.use(
        http.get(`${API}/notes`, ({ request }) => /* 401 unless Authorization matches */ )
    );
});
```

`tests/unit/infrastructure/http/http.spec.ts` covers the same module's error-normalisation logic with plain stubs — the two are complementary, not overlapping.

### Response-validation and mock-transport tests

the response-validation spec unit-tests the load-bearing piece behind both e2e profiles: `orvalMutator`'s contract check, which parses every response through its OpenAPI-derived Zod schema and rejects a 2xx that violates it.

### Same-origin by default

Every unit spec runs with the page at the API's own origin (`https://api.test/`, set in `vitest.config.ts`), because jsdom's `XMLHttpRequest` enforces CORS and a mocked MSW answer carries no CORS headers. A spec therefore cannot exercise a cross-origin call; only the session spec does, by echoing the CORS headers itself.

## What the harness enforces for every spec

`tests/support/unit/setup.ts` and `vitest.config.ts` carry the rules no spec varies.

**A Vue warning fails the test that caused it.** Vue, and Vuetify's deprecations through it, report misuse as `[Vue warn]` on the console, and a green run hides it. A watcher (`tests/support/unit/expect-warning.ts`) wraps `console.warn` and `console.error` around every test and fails it on a message that starts with `[Vue warn]` and was not declared. A test that provokes one on purpose says so:

```ts
import { expectWarning } from '../../../../tests/support/unit/expect-warning.ts';

expectWarning('after-enter'); // the warning must fire, or the test fails: a stale declaration cannot linger
```

Only the `[Vue warn]` prefix counts. Not every `console.warn`: the app's logger writes there, and an error-path spec would fail for doing its job. `[intlify]` is left out for the same reason. It is a hand-written watcher, not `vitest-fail-on-console`, whose last release predates Vitest 4.

**Mocks, env, globals and mounts reset on their own.** `mockReset`, `restoreMocks`, `unstubEnvs` and `unstubGlobals` are on in `vitest.config.ts`, so a spec never calls `vi.resetAllMocks()`, `vi.restoreAllMocks()`, `vi.unstubAllEnvs()` or `vi.unstubAllGlobals()` in a hook. They run BEFORE each test, so create a spy or a stub, and give a `vi.fn()` its `mockResolvedValue`/`mockImplementation`, in `beforeEach` (or in the test), never at module scope or in `beforeAll`: it would be undone before the first test. `setup.ts` also calls `enableAutoUnmount(afterEach)`, so every wrapper is unmounted when its test ends; a spec neither tracks its wrappers nor calls `enableAutoUnmount` again (it throws). Unmount by hand only to assert something after the unmount.

**One accessibility helper.** `tests/support/unit/axe.ts` exports `axeViolations(root?, options?)`: axe-core with the two rules jsdom cannot judge (`color-contrast`, `region`) off, returning one `rule: first node html` line per violation. A spec asserts `expect(await axeViolations()).toEqual([])`. The real-browser half is the Cypress sweep: see [Accessibility Testing](./accessibility-testing.md).

**Generated payloads and depth knobs.** `tests/support/unit/contract-data.ts` builds a valid body, and one body per broken field, from a generated Zod schema in `contracts/rest.generated/schemas.zod.ts`. `TEST_PROPERTY_RUNS` and `RANDOM_DATA_SEED` (`.env`, or the shell, which wins) set the fast-check depth and the seed: see [Property-Based Testing](./property-testing.md#running-budget).

**Declared forks.** `contract-data.ts`, `pattern-samples.ts`, `knobs.ts` and `expect-warning.ts` are forks of backend files. Each header says so; nothing keeps them in step.

## File map

| Path                                                                        | Contents                                                                                                                                                              |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/unit/ui/**`, `tests/unit/app/*.spec.ts`                              | Component mount tests                                                                                                                                                 |
| `src/modules/*/tests/**`                                                    | A domain's own specs, co-located so `rm -rf` takes them with it                                                                                                       |
| `tests/unit/infrastructure/http/**`                                         | `orvalMutator`, the refresh flow, response validation, the URL→pathname rule                                                                                          |
| `tests/unit/app/**`, `tests/unit/kernel/**`, `tests/unit/infrastructure/**` | Route guards, router config, session store, formatters/error helpers, the SSE client                                                                                  |
| `tests/unit/scripts/**`                                                     | The repo's own tooling — the shared-file identity check, the mutation ratchet, the backend path, the Cypress spec globs. Scripts nobody runs by hand until they break |
| `tests/cross-cutting/**`                                                    | The architectural invariants. See below — this is a layer, not a folder                                                                                               |
| `tests/support/unit/setup.ts`                                               | Global Vitest setup (runs before every file)                                                                                                                          |
| `tests/support/unit/expect-warning.ts`                                      | The `[Vue warn]` watcher `setup.ts` runs around every test, and `expectWarning` to declare one                                                                        |
| `tests/support/unit/axe.ts`                                                 | `axeViolations`: the one unit accessibility audit                                                                                                                     |
| `tests/support/unit/knobs.ts`                                               | `PROPERTY_RUNS`, from `TEST_PROPERTY_RUNS`                                                                                                                            |
| `tests/support/unit/contract-data.ts`                                       | `validPayload` / `invalidPayloads` over a Zod schema (fork of the backend's generator)                                                                                |
| `tests/support/stub.ts`                                                     | `asStub`, for reading a `vi.fn()` back with its type intact                                                                                                           |
| `tests/support/unit/wire-modules.ts`                                        | Registers the modules' response schemas and dictionaries into `infrastructure`, as `src/main.ts` does. Any spec touching either subsystem needs it                    |
| `tests/support/unit/jsdom-quiet-css.environment.ts`                         | Custom environment: plain jsdom with one class of CSS-parser noise filtered — see the file's own comment                                                              |
| `tests/support/e2e/**`                                                      | Cypress's, not Vitest's — the sweeps, the custom commands, the snapshot task                                                                                          |
| `vitest.config.ts`                                                          | Test runner config (environment, setup files)                                                                                                                         |
| `vitest.config.mutation.ts`                                                 | Narrower variant Stryker drives — see [Mutation Testing](./mutation-testing.md)                                                                                       |

## The cross-cutting layer

`tests/cross-cutting/` runs in this suite and on this runner, but it answers a different question.
Every other spec here asks _does this behave correctly_. These eight ask _is the repository still the
shape it claims to be_ — and they fail on a **file that was never written**, which no behavioural
test can do, because a spec that does not exist runs no assertions and reports nothing.

Module coupling is **not** in this list, deliberately. Which module may import which is a generated
ESLint rule — `dependsOn` in each `module.yaml`, read by `eslint.config.ts` — enforced structurally at the import on every
`npm run lint`, rather than reconciled against a manifest field on a separate run. A rule that
reads the real imports cannot disagree with them. The same rule lets a spec reach a listed sibling's `tests/**` (the doubles its siblings seed with). See
[Strategic DDD](../understand/strategic-ddd.md) §2 and §4.

| Spec                            | Refuses                                                                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `registry.spec.ts`              | A module whose manifest breaks an invariant every enabled module must satisfy                                                 |
| `form-idiom.spec.ts`            | A form reaching the toolkit directly, leaving a page form with nothing to focus, or a record-editing page with no leave guard |
| `schemas-i18n.spec.ts`          | A Zod message that stops following the active locale                                                                          |
| `mutate-scope.spec.ts`          | A Stryker `mutate` pattern that matches no file                                                                               |
| `mutation-safe-imports.spec.ts` | An import specifier a mutant could rewrite into something that still runs                                                     |

They belong to no module and must never name one — see the rule below. A spec here iterates the
registry; the moment it writes `notes`, deleting that domain breaks a test that is not about it.

Two of them (`cypress-spec-globs`, `spec-identity`) answer the same kind of question about the repo's
tooling rather than its modules, and live in `tests/unit/scripts/` for that reason.

## Random order

Every run shuffles the spec files and the tests inside each. The seed is the commit's (`GITHUB_SHA` in
CI, `git rev-parse HEAD` locally) and is printed first (`order seed: <n>`), so one commit is one order
and a red run is replayed with `npx vitest run --sequence.seed=<n>`. A new commit is a new order: a test
that only passes after its neighbour fails on the commit that makes it lean, in the pull request, not in
a weekly job nobody reads. The setup is `tests/support/unit/order-seed.ts`; the backend does the same
for its jest runs.

## Commands

| Command                 | Effect                                        |
| ----------------------- | --------------------------------------------- |
| `npm run test:unit`     | Full suite, CI mode                           |
| `npx vitest run <path>` | One file, for fast iteration while editing it |

## Related pages

- [Testing](./testing-and-docs.md) — suite overview
- [The demo profile](./demo-profile.md) — where the stubs stop and the real API starts
- [Live E2E](./live-e2e.md) — `VITE_VALIDATE_RESPONSES`, unit-tested here, does its real work there
- [Mutation Testing](./mutation-testing.md) — mutates this layer's source and checks these tests notice

## Where a spec lives

Two homes, and the rule is ownership rather than kind:

| Spec is about…                                 | Lives in                                              |
| ---------------------------------------------- | ----------------------------------------------------- |
| one domain                                     | `src/modules/<name>/tests/` — deleted with the module |
| core, ui, platform                             | `tests/unit/<tier>/`                                  |
| a script in `scripts/`                         | `tests/unit/scripts/`                                 |
| every domain at once, or the shape of the repo | `tests/cross-cutting/`                                |
| nothing — it is shared machinery               | `tests/support/{unit,e2e}/`                           |

**The rule that decides it:**

> A spec outside a module may **iterate** the registry. It may never **name** a domain.

A platform spec asserting `navigation.label-notes-list` is the same coupling the manifest
removed from `src/`, just moved into `tests/` — deleting a domain then breaks a test that is not
about that domain at all. So mechanism tests use invented domains (`public-domain`, `/widgets`) and
invented schemas, per-domain facts live with their module, and `tests/cross-cutting/registry.spec.ts`
sweeps every enabled module for invariants without naming one.

`vitest.config.ts` collects the first three; the fourth is never collected, only imported.

E2E stays central in `tests/e2e/` regardless: every spec there is cross-app by construction —
a journey walks several modules and belongs to none of them.
