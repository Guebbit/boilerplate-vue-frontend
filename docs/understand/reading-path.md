---
type: concept
audience: [developer]
---

# Reading Path

**The first hour in the codebase.** Every other page here explains a concept; this one names the
files, in order, and says what to skip.

The repository is a large body of source across many modules. You do not need to read them. Nine
files carry the shape of the whole thing, and every module is a variation on one of them.

::: tip Before the code
If you want the tool inventory first — what Pinia, Vuetify, Cypress, Orval, Faro and the rest are doing
here and why each earns its place — read **[Tools Explained](./tools-explained.md)**. It has
the whole stack on one diagram. This page is about the code.
:::

::: warning Run it against the demo backend while you read
`npm --prefix ../boilerplate-node-backend run demo` and `npm run dev` gives you the whole app in seconds. Every
file below is easier to read with the app open beside it.
:::

---

::: tip Landed on a file instead
This page is for reading the codebase in order. If you got here from a filename you did not
recognise, the **[File Glossary](../reference/start.md)** is the other direction: look the file up, get a
sentence and a link, carry on with what you were doing.
:::

## The path

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 30, 'rankSpacing': 40}}}%%
flowchart TD
    A["1 · src/main.ts<br/><i>the bootstrap</i>"] --> B["2 · src/modules.ts<br/><i>what is enabled</i>"]
    B --> C["3 · src/kernel/registry.ts<br/><i>what a module IS</i>"]
    C --> D["4 · src/app/router/index.ts<br/><i>URLs and guards</i>"]
    D --> E["5 · modules/notes/module.ts<br/><i>one module, declared</i>"]
    E --> F["6 · modules/notes/routes.ts<br/><i>this domain's pages</i>"]
    F --> G["7 · views/ProductsList.vue<br/><i>one page</i>"]
    G --> H["8 · products/store.ts<br/><i>the state + the calls</i>"]
    H --> I["9 · infrastructure/http/<br/><i>every request, one place</i>"]

    classDef boot fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef mod fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef req fill:#ddd6fe,stroke:#7c3aed,color:#111827;
    class A,B,C boot;
    class D,E,F mod;
    class G,H,I req;
```

---

### 1 · `src/main.ts` — how the app starts

~45 lines. Read `bootstrapApplication` at the bottom: merge the API's locale dictionaries →
create the app → mount → start observability.

**Take away:** modules contribute to global systems here, not by importing into them.
`registerLocaleContributors(collectModuleLocales(...))` runs **before** the app is created;
`loadResponseSchemas(collectModuleResponseSchemas(...))` runs **after** it is mounted, so the schemas
stay out of the first load.

### 2 · `src/modules.ts` — what this build ships

Re-exports the generated list: every domain, one array. Identical in spirit to the backend's file of the same name.

**Take away:** deleting a domain is `rm -rf` plus `npm run regenerate`.

### 3 · `src/kernel/registry.ts` — what a module _is_

The thesis of the repository. A module is a **typed object** declaring: `routes`, `navigation`,
`responseSchemas` and `locales`. The
`collect*` functions are how each of those reaches the system that consumes it.

**Take away:** read the `collect*` exports before the validation logic. They are the map of
everything a module can plug into.

### 4 · `src/app/router/index.ts` — URLs and guards

Module routes are children of a `/:locale` parent, which is why every URL carries a language
segment. Then three guards run in order: `localeChoice`, `tryRestoreAuth`, `enforceRouteAccess`.
(A route may add its own, as the `notes` module's edit route does.)

**Take away:** access control is declared on the route — `meta.access` for standing, `meta.can`
for the permission — and enforced centrally by `enforceRouteAccess`, never inside a component.
See [Sitemap & Access Control](./sitemap.md).

### 5 · `src/modules/notes/module.ts` — one module, declared

~70 lines. **`notes` is the reference module** — when you add a domain, copy this one.

**Take away:** everything a module contributes is either lazy (routes, locales) or eager because
the first request needs it (response schemas) — the manifest is the whole surface.

### 6 · `src/modules/notes/routes.ts` — this domain's pages

Five routes, all lazily imported, paths relative to the locale parent.

**Take away:** `meta: { access: 'auth', can: ['create', 'Note'] }` on create (and `update` on
edit) is the whole authorization declaration for those pages — the rule the API itself checks,
not a role name.

### 7 · `src/modules/notes/views/NotesList.vue` — one page

The most important single file on this list. Every list view has this shape: pull state and actions
from the store with `storeToRefs`, render, delegate everything else.

**Take away:** views hold **no** API calls and **no** business rules. If you see `axios` or a
generated client function inside a `.vue` file, that is a bug, not a pattern.

### 8 · `src/modules/notes/store.ts` — the state and the calls

A Pinia store built on `@guebbit/vue-toolkit`'s `useStructureCrudApi`, calling the **generated**
client functions imported from `@api`.

**Take away:** `@api` and `@types` are generated from `openapi.yaml` by Orval. Never edit them.
Changing an endpoint starts in the contract — see [OpenAPI Workflow](../build/openapi-workflow.md).

### 9 · `src/infrastructure/http/` — every request, one place

The axios instance (`client.ts`) and its interceptors (`interceptors.ts`): bearer token attachment, cookie forwarding, error
normalisation, and 401 → refresh → replay.

**Take away:** `orvalMutator` in `index.ts` is what the generated client calls, which is how
generated code inherits all of the above without knowing it exists.

---

## Then: pick your next question

| You want to…                                  | Go to                                                      |
| --------------------------------------------- | ---------------------------------------------------------- |
| Follow a request from click to render         | [Request Flow](./request-flow.md)                          |
| Know what may show a spinner                  | [Loading State](./loading-state.md)                        |
| Understand what may import what               | [Layers](./layers.md)                                      |
| Add or delete a domain                        | [Adding & Removing a Module](../build/module-lifecycle.md) |
| Work against the demo backend                 | [The demo profile](../build/demo-profile.md)               |
| Change an endpoint's contract                 | [OpenAPI Workflow](../build/openapi-workflow.md)           |
| Know which tool does what, and why it is here | [Tools Explained](./tools-explained.md)                    |
| Know what is planned but unbuilt              | [Roadmap](./roadmap.md)                                    |

---

## What to skip on a first pass

| Skip                                                           | Until                                                                                                          |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `src/ui/**` (molecules, organisms, vuetify)                    | You are building a screen. Presentational only, no domain knowledge.                                           |
| `src/i18n/index.ts`                                            | You are adding a language. It is the densest file in the repo and explains nothing about the architecture.     |
| `src/infrastructure/observability/store.ts`                    | You are adding tracking. See [Observability](../operate/observability.md).                                     |
| `src/modules/account/**`                                       | It is the biggest and least typical module (auth, sessions, addresses, password flows). Read `products` first. |
| `src/modules/observability/**`                                 | It is a demonstration of a capability (an ops console, a live feed), not part of the core shape.               |
| `src/modules/notes/**`                                         | It demonstrates the shape of a module and anchors the core tests. It stays standalone.                         |
| `eslint.config.ts`, `stryker.config.json`, `cypress.config.ts` | You are changing the gate itself.                                                                              |

---

## The five rules the code assumes you know

1. **A module is a value.** One typed object per domain, listed in `src/modules.ts` (generated from the folders).
2. **Six tiers, pointing downward.** `i18n` and `ui` know nothing of the domain; `infrastructure` and `kernel` know no
   domain; `modules/*` know each other only through a sibling's public barrel; `app` assembles.
3. **The contract is an output.** `@api` and `@types` are generated from `openapi.yaml`. Never edit
   generated files, and never hand-write a request type.
4. **Views render, stores call, interceptors cross-cut.** No layer does two of those.
5. **Every URL carries a locale.** Routes live under `/:locale`; link with named routes, never with
   hand-built strings.

---

## The backend is the other half

This repo is paired with
[`boilerplate-node-backend`](https://github.com/Guebbit/boilerplate-node-backend),
which has a **Reading Path page of the same shape**. The two share `openapi.yaml`, the response
response shapes, the module-registry idea and the analytics event names — so an hour spent here is most of
an hour saved there.
