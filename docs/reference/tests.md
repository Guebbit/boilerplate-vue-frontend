---
type: reference
audience: [developer]
---

# Tests

Every file here is a distinct guarantee, which is why this page names them one at a time: knowing
_which_ test covers a rule is most of the value of having it.

Tests live in two places, and the split is by scope. A test about **one module** lives inside that
module. A test about **the system** — infrastructure, the kernel, the app shell, or a rule that
holds across every module — lives in `tests/`.

---

## The suites, and what runs them

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 35, 'rankSpacing': 45}}}%%
flowchart TD
    U["tests/unit<br/><i>jsdom · Vitest</i>"] --> X["tests/cross-cutting<br/><i>a rule across every module</i>"]
    Sup["tests/support<br/><i>harness, no assertions</i>"] -.-> U
    Mod["co-located module suites"] -.-> U

    classDef fast fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef help fill:#ede9fe,stroke:#7c3aed,color:#111827;
    class U,X,Mod fast;
    class Sup help;
```

**Vitest** owns everything that runs in jsdom: pure functions, stores, composables, and single
components mounted with `@vue/test-utils`. The empty tier has no browser suite.

### What earns a test {#what-earns-a-test}

A documented rule gets a test when all three hold:

1. **A line of our own code enforces it today** — a branch, comparison, sort, constant, guard,
   emitted event, route registration or storage write, so a change to existing code can break it.
    - Skip a rule that holds **by absence** (no code path writes it, no second caller, no storage
      call) or **by construction** (a value read back from the server's answer, or a check the
      server makes and the client only renders). Breaking it means writing new code on purpose.
    - Exception: a security stop that a **dependency** provides (the router guard, Zod's strict
      parse) gets one learning test. Dependabot bumps dependencies weekly, unasked.
2. **A break would be silent** — nothing fails at build, no type error, no other suite goes red.
3. **Someone is hurt by the break** — a wrong price or total shown, data leaked into browser
   storage, an accessibility block for a user, a broken journey, a state or precedence rule, a
   promise to the server (retry and idempotency semantics included). A styling slip nobody can
   act on is not hurt.

How to build what passes:

- If a sweep already owns the family, extend the sweep in `tests/cross-cutting/`; do not add a per-view copy.
- Put the logic a test must see in a `.ts` file, not in a `.vue` script: Stryker mutates the
  first and never the second. Write the test in a suite Stryker runs (unit, cross-cutting or a
  co-located module spec)..
- Read [Mutation Testing](../build/mutation-testing.md) for what a surviving or `NoCoverage`
  mutant means.

---

## `tests/cross-cutting/` — rules that hold across every module

One file per architectural rule, asserted over every module at once. A new module is
covered the day it is added.

Module coupling is not among them: which module may import which is a generated ESLint rule
(`dependsOn` in each `module.yaml`, read by `eslint.config.ts`), enforced at the import on every `npm run lint` rather than
reconciled against a manifest field here. See
[Strategic DDD](../understand/strategic-ddd.md) §2 and §4.

| File                                                | What it guarantees                                                                                                                                                             | Read next                                            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `tests/cross-cutting/registry.spec.ts`              | Every enabled module's manifest satisfies the invariants any module must — routes named, navigation pointing at a real route.                                                  | [Modules](../understand/modules.md)                  |
| `tests/cross-cutting/form-idiom.spec.ts`            | Every form supplies the toolkit's three answers (`useStructureFormValidation`), hands it an element to focus into, and guards every record-editing page against a lossy leave. | [UI Kit](./src-ui.md)                                |
| `tests/cross-cutting/schemas-i18n.spec.ts`          | Every validation message resolves to a real dictionary key, so a form never renders a raw key at a user.                                                                       | [App, Kernel & Types](./src-app.md)                  |
| `tests/cross-cutting/viewport-matrix.spec.ts`       | Device sizes are typed in one module (`scripts/e2e/viewports.ts`) ; `index.html`'s meta viewport never blocks zoom.                                                            | —                                                    |
| `tests/cross-cutting/mutate-scope.spec.ts`          | The Stryker `mutate` scope still matches the code that exists, so it never silently stops measuring a directory.                                                               | [Mutation Testing](../build/mutation-testing.md)     |
| `tests/cross-cutting/mutation-safe-imports.spec.ts` | No import pattern that would break under Stryker's instrumentation.                                                                                                            | [Mutation Testing](../build/mutation-testing.md)     |
| `tests/cross-cutting/module-coupling.spec.ts`       | A module's `@api` calls stay inside its declared `dependsOn` coupling — the contract-level twin of the import boundary.                                                        | [Strategic DDD](../understand/strategic-ddd.md)      |
| `tests/cross-cutting/module-file-shapes.spec.ts`    | A form schema writes no size bound as a number: a generated contract constant says it.                                                                                         | [Modules](../understand/modules.md)                  |
| `tests/cross-cutting/module-groups.spec.ts`         | Every enabled module has a `module.yaml` with exactly one `tier:` tag.                                                                                                         | [Modules](../understand/modules.md)                  |
| `tests/cross-cutting/route-name-coupling.spec.ts`   | A module naming a sibling's route is either a declared edge or guarded by `router.hasRoute`.                                                                                   | [Modules](../understand/modules.md)                  |
| `tests/cross-cutting/sitemap-document.spec.ts`      | The route table on the sitemap page is exactly what the enabled modules contribute; also regenerates it.                                                                       | [Sitemap & Access Control](../understand/sitemap.md) |
| `tests/cross-cutting/badge-name.spec.ts`            | Every count the app renders is announced as a count, not as "Badge".                                                                                                           | —                                                    |
| `tests/cross-cutting/entry-chunk-budget.spec.ts`    | The entry chunk stays under its byte budget — a real production build is inspected.                                                                                            | [Runtime](../understand/runtime.md)                  |
| `tests/cross-cutting/utility-collisions.spec.ts`    | The class names Vuetify and Tailwind both generate mean the same, except the listed ones; no radius name collides; Tailwind scans `src/` only.                                 |

## `tests/unit/`

| File                                                    | What it guarantees                                                                                                                                               | Read next                                                                                              |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `tests/unit/kernel/registry.spec.ts`                    | The registry's route- and navigation-collecting functions behave correctly on synthetic modules.                                                                 | [Modules](../understand/modules.md)                                                                    |
| `tests/unit/app/router/navigation.spec.ts`              | The navigation model: what the shell renders, and where an unauthenticated visitor is sent.                                                                      | [Sitemap & Access Control](../understand/sitemap.md)                                                   |
| `tests/unit/app/guards/authentications.spec.ts`         | A route's declared requirement is enforced, and a public route stays public.                                                                                     | [Sitemap & Access Control](../understand/sitemap.md)                                                   |
| `tests/unit/app/guards/authentications-restore.spec.ts` | The guard asks the session credential to restore on every navigation, and resolves when none exists or it fails.                                                 | [Security](../understand/security.md)                                                                  |
| `tests/unit/app/tours.spec.ts`                          | Tour steps assemble in order, drop absent anchors, have copy in both languages, and the popover is accessible.                                                   | [Guided tours](../understand/tours.md)                                                                 |
| `tests/unit/app/tour-host.spec.ts`                      | The welcome tour opens once after the first sign-in; `?tour=` opens a known tour and is stripped.                                                                | [Guided tours](../understand/tours.md)                                                                 |
| `tests/unit/app/app-navigation.spec.ts`                 | The shell's navigation renders from the registry rather than a hand-written list.                                                                                | [App, Kernel & Types](./src-app.md)                                                                    |
| `tests/unit/app/app-without-modules.spec.ts`            | The app with `enabledModules: []`: the home page renders, no module is asked for anything, there is no sign-in entry or operator line, an unknown path is a 404. | [Modules: adding and deleting](../understand/modules-adding-and-deleting.md#a-build-with-zero-modules) |

### `tests/unit/infrastructure/`

| File                                                          | What it guarantees                                                                                                                         | Read next                                               |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `tests/unit/infrastructure/browser-storage.spec.ts`           | The inventory of cookies and storage keys: one row per named item, translated cells in both languages, optional rows left out.             | [Cookies and storage](../understand/browser-storage.md) |
| `tests/unit/infrastructure/http/client.spec.ts`               | The axios instance's base URL, credentials and timeouts.                                                                                   | [Infrastructure](./src-infrastructure.md)               |
| `tests/unit/infrastructure/http/http.spec.ts`                 | The transport's public surface — what a caller gets back, and in what shape.                                                               | [Endpoints](./endpoints.md)                             |
| `tests/unit/infrastructure/http/http-request.spec.ts`         | Request assembly, including the JSON-or-multipart duality the generated clients hand over.                                                 | [OpenAPI Workflow](../build/openapi-workflow.md)        |
| `tests/unit/infrastructure/http/url.spec.ts`                  | Query strings, absolute URLs and the leading slash — the normalisation both the schema table and the refresh exclusion list match against. | [Contracts](./contracts.md)                             |
| `tests/unit/infrastructure/observability.spec.ts`             | Faro and Umami are wired behind one surface, and a disabled back end is a no-op rather than a crash.                                       | [Observability](../operate/observability.md)            |
| `tests/unit/infrastructure/utils/errors.spec.ts`              | A human-readable message out of any thrown value, so a `catch` never renders `[object Object]`.                                            | [Endpoints](./endpoints.md)                             |
| `tests/unit/infrastructure/utils/formatters.spec.ts`          | Date, money (places read off the amount text) and fallback rendering.                                                                      | [UI Kit](./src-ui.md)                                   |
| `tests/unit/infrastructure/utils/money.spec.ts`               | Decimal-string money: exact sums and line totals (EUR, JPY, KWD), `"71"` equals `"71.00"`, padding a typed amount.                         | Notes                                                   |
| `tests/unit/infrastructure/utils/formatters.property.spec.ts` | The same, as **properties** over generated inputs rather than examples.                                                                    | [Property Testing](../build/property-testing.md)        |
| `tests/unit/infrastructure/utils/logger.spec.ts`              | The one module allowed to touch `console` behaves as the rest of the app assumes.                                                          | [Observability](../operate/observability.md)            |

### `tests/unit/i18n/` — the extractable runtime

| File                                     | What it guarantees                                                            | Read next                           |
| ---------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------- |
| `tests/unit/i18n/i18n.spec.ts`           | Dictionary resolution, including the array messages `tm()` and `rt()` render. | [App, Kernel & Types](./src-app.md) |
| `tests/unit/i18n/language-label.spec.ts` | A language's display name, falling through translated → native → `Intl` name. | [App, Kernel & Types](./src-app.md) |

### `tests/unit/ui/` and `tests/unit/scripts/`

| File                                                     | What it guarantees                                                                                                                                                                                                                                   | Read next                                                                            |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `tests/unit/ui/form-image-upload.spec.ts`                | File selection, preview and the limits it enforces.                                                                                                                                                                                                  | [UI Kit](./src-ui.md)                                                                |
| `tests/unit/ui/list-pagination.spec.ts`                  | Page maths and the events a parent listens for.                                                                                                                                                                                                      | [UI Kit](./src-ui.md)                                                                |
| `tests/unit/ui/use-media-query.spec.ts`                  | The ref starts at the current answer, follows a change, asks for the query it was given, and lets go of its listener with its scope.                                                                                                                 | [Pointer vs touch](../understand/design-system-touch-and-layout.md#pointer-vs-touch) |
| `tests/unit/ui/use-touch-friendly-size.spec.ts`          | A row action is `large` (44 px) below `sm` or on a coarse pointer, and `small` only with both off; it follows the viewport.                                                                                                                          | [Pointer vs touch](../understand/design-system-touch-and-layout.md#pointer-vs-touch) |
| `tests/unit/ui/use-copy-to-clipboard.spec.ts`            | A copy toasts the success text, or the caller's own failure text as a danger toast when the clipboard refuses.                                                                                                                                       | [Pointer vs touch](../understand/design-system-touch-and-layout.md#pointer-vs-touch) |
| `tests/unit/ui/use-leave-guard.spec.ts`                  | Dirty form asks before a leave; clean, saved or signed-out forms do not; the unload prompt follows the same rule; a `commit` step that leaves nothing unsaved leaves silently, and Stay gives the focus back.                                        | [UI Kit](./src-ui.md)                                                                |
| `tests/unit/scripts/design-lint-config.spec.ts`          | The design lint run for real on snippets: the theme is read, refusals fire, a reasoned disable is accepted, an unused one fails.                                                                                                                     |
| `tests/unit/scripts/eslint/stylesheet-classes.spec.ts`   | The app's own classes are read from CSS and SFC style blocks; a scoped class stays in its file.                                                                                                                                                      |
| `tests/unit/scripts/eslint/mobile-strategy.spec.ts`      | A dialog without `fullscreen`, a data table outside the wrapper and an unnamed `v-table` are reported.                                                                                                                                               |
| `tests/unit/scripts/eslint/no-hover-only.spec.ts`        | A hover with no tap, `open-on-hover` alone, a gesture-only handler and a `title` on clipped text are reported.                                                                                                                                       |
| `tests/unit/scripts/audit/design-stitch.spec.ts`         | The fixed bands appear once, every content row lands where the page has it, tiles overlap by exactly the overlap, and the size limits are pinned.                                                                                                    | [AI Auditing](../build/ai-auditing.md)                                               |
| `tests/unit/scripts/audit/design-manifest.spec.ts`       | The parts of one capture merge in run order; two shots with one id are refused.                                                                                                                                                                      | [AI Auditing](../build/ai-auditing.md)                                               |
| `tests/unit/scripts/audit/plan-batches.spec.ts`          | Batches group by module, split at the token or tile budget, never split a case, and an empty capture is a problem, not a pass.                                                                                                                       | [AI Auditing](../build/ai-auditing.md)                                               |
| `tests/unit/scripts/audit/check-report.spec.ts`          | An invented tile, line, item, severity or empty fix fails; a mangled table cannot pass quietly.                                                                                                                                                      | [AI Auditing](../build/ai-auditing.md)                                               |
| `tests/unit/scripts/audit/capture-matrix.spec.ts`        | A plain case is four shots, a size- or theme-only case none, a prepared case one or two; ids are unique and stable; the locale prefix is rewritten and nothing else; an action-table row is shot in the states its kind names, at phone and desktop. | [Design Review](../build/design-review.md)                                           |
| `tests/unit/scripts/audit/unused-locale-keys.spec.ts`    | The unused-locale-key audit reads leaf paths, dynamic prefixes and literal uses correctly.                                                                                                                                                           | [Design Review](../build/design-review.md)                                           |
| `tests/unit/scripts/audit/capture-task.spec.ts`          | A page is stitched into tiles under the size limit and written where the manifest says; a retried shot replaces its row instead of duplicating it.                                                                                                   | [Design Review](../build/design-review.md)                                           |
| `tests/unit/scripts/pairing/spec-identity.spec.ts`       | The cross-repo shared-file list, and that this checkout matches the sibling.                                                                                                                                                                         | [Contracts](./contracts.md)                                                          |
| `tests/unit/scripts/pairing/paired-backend-path.spec.ts` | Sibling-checkout resolution, including the empty-value case an `??` would get wrong.                                                                                                                                                                 | [Scripts & Hooks](./scripts.md)                                                      |
| `tests/unit/scripts/mutation/baseline.spec.ts`           | The ratchet reads a Stryker report into per-file scores correctly.                                                                                                                                                                                   | [Mutation Testing](../build/mutation-testing.md)                                     |
| `tests/unit/scripts/mutation/overlay.spec.ts`            | A partial run laid over the whole report: its files replaced, the rest kept, test ids still pointing at the right test.                                                                                                                              | [Mutation Testing](../build/mutation-testing.md#which-file-is-what)                  |
| `tests/unit/scripts/testing/github-artifacts.spec.ts`    | Which uploaded artifact a pull takes: the newest unexpired one from a run on `main`, by name.                                                                                                                                                        | [Mutation Testing](../build/mutation-testing.md)                                     |
| `tests/unit/docker/runtime-config-entrypoint.spec.ts`    | `index.html` loads `config.js` from the base (a cold deep link boots with it), and the generator writes under `NGINX_HTML_ROOT`, omits a blank key, escapes a value.                                                                                 | [Environment](../operate/environment.md)                                             |

## `tests/support/` — the harness

No assertions live here.

| File                                                | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Read next                                                                         |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `tests/support/unit/setup.ts`                       | Vitest's per-run bootstrap: global plugins, and the state reset between cases.                                                                                                                                                                                                                                                                                                                                                                                                              | [Unit Testing](../build/unit-testing.md)                                          |
| `tests/support/unit/expect-warning.ts`              | The `[Vue warn]` watcher: fails a test on a warning it did not declare with `expectWarning`.                                                                                                                                                                                                                                                                                                                                                                                                | [Unit Testing](../build/unit-testing.md#what-the-harness-enforces-for-every-spec) |
| `tests/support/unit/axe.ts`                         | `axeViolations`: the one unit accessibility audit, with the jsdom options in one place.                                                                                                                                                                                                                                                                                                                                                                                                     | [Unit Testing](../build/unit-testing.md#what-the-harness-enforces-for-every-spec) |
| `tests/support/unit/knobs.ts`                       | `PROPERTY_RUNS`, from `TEST_PROPERTY_RUNS`.                                                                                                                                                                                                                                                                                                                                                                                                                                                 | [Property-Based Testing](../build/property-testing.md#running-budget)             |
| `tests/support/unit/contract-data.ts`               | Valid and one-field-broken request bodies, generated from a Zod schema.                                                                                                                                                                                                                                                                                                                                                                                                                     | [Unit Testing](../build/unit-testing.md#what-the-harness-enforces-for-every-spec) |
| `tests/support/unit/fixtures.ts`                    | `aProblem`, the problem details a failed call rejects with, typed on the generated `Problem`. A fork's module-owned entity factories (`anAccount`, `aUser`, `aTask`) are `fixtures-<module>.ts`: each parses what it builds through the generated response schema, so a value the contract refuses fails at the factory, and each carries a `requires-module` header, so a strip takes it with the module. A fork of `boilerplate-node-backend/tests/support/body-of.ts`, not kept in step. |
| `tests/support/unit/orval-fixture-schema.ts`        | `parseOrvalFixture`, `contractResponse`, `contractBody`, `contractRequest`: prove a mocked response or sent body against its contract schema and hand back the ORIGINAL data, never Zod's parse.                                                                                                                                                                                                                                                                                            |
| `tests/support/unit/wire-modules.ts`                | Builds a router and registry from a chosen set of modules, so a test can exercise one domain without booting every module.                                                                                                                                                                                                                                                                                                                                                                  | [Modules](../understand/modules.md)                                               |
| `tests/support/unit/jsdom-quiet-css.environment.ts` | Silences jsdom's unparseable-CSS noise, which Vuetify's stylesheets otherwise emit on every mount.                                                                                                                                                                                                                                                                                                                                                                                          | [Unit Testing](../build/unit-testing.md)                                          |
| `tests/support/stub.ts`                             | The one sanctioned cast for a hand-built stub, and the reason double casts can be banned everywhere else.                                                                                                                                                                                                                                                                                                                                                                                   | [Repository Root](./root.md)                                                      |

## Co-located module tests

| Pattern                         | What it is                                                                              | Read next                                |
| ------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------- |
| `src/modules/*/tests/*.spec.ts` | The module's own unit suites — one per subject, most commonly its store and its routes. | [Unit Testing](../build/unit-testing.md) |
