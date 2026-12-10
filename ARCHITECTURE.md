# Architecture

A map of the repository for someone opening it for the first time. It names where things live and
what must stay true. The reasons and the diagrams are in [`docs/`](docs/index.md); each section
links the page that owns its topic.

## Codemap

| Path                     | What it is                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| `src/main.ts`, `App.vue` | The composition root: creates the app, installs plugins, mounts the router.                       |
| `src/app/`               | App-wide shell: layouts, router and guards, error handler, tours, views that belong to no module. |
| `src/kernel/`            | The small shared vocabulary modules speak: registry, route access, slots, link helpers.           |
| `src/infrastructure/`    | Adapters to the outside world: HTTP client, SSE, session, storage, config, observability.         |
| `src/ui/`                | Presentation building blocks with no domain: molecules, organisms, composables, Vuetify theme.    |
| `src/modules/<name>/`    | One folder per domain. Its routes, store, views, components, schemas and locales live inside it.  |
| `contracts/`             | The backend's contract and the code generated from it. Arrives by sync; never edited here.        |
| `shared/`                | Rules that data files own, for this app and for any other reader of the YAML.                     |
| `tests/`                 | Tests about the app as a whole: cross-cutting sweeps and the browser suites.                      |
| `docs/`                  | The documentation. A page owns each topic; this file only points.                                 |
| `scripts/`               | Generators, audits and the repo's own ESLint rules.                                               |

Read [Layers](docs/understand/layers.md) for the folder order and
[Request flow](docs/understand/request-flow.md) for one call from a click to the screen.

## How a module plugs in

A module is a folder with a small public surface. Nothing outside it reaches into its files.

- **Manifest** (`module.ts`, `module.yaml`): its name, what it depends on, its routes and slots.
  [`npm run regenerate`](docs/build/module-lifecycle.md) discovers it into `src/modules.generated.ts`.
- **Barrel** (`index.ts`): the only door another module may use.
- **Routes, store, views** (`routes.ts`, `store.ts`, `views/`): its screens and their state.
- **Schemas and locales** (`schemas.ts`, `locales/`): parsed responses and the module's own words.
- **Tests** (`tests/`): the module's own rules, run through the real code.

The generated list of modules is [`docs/reference/src-modules.md`](docs/reference/src-modules.md);
this file lists none, so it cannot go stale. [Modules](docs/understand/modules.md) explains the model,
and [`notes`](docs/modules/notes.md) is the module to copy.

## Invariants

Each line holds in every change. The page linked says why.

- **The backend owns the contract.** Never hand-edit a synced or generated contract file; the change
  starts in the backend. [OpenAPI workflow](docs/build/openapi-workflow.md)
- **Layers point one way.** `ui` and `infrastructure` never import a module; a module reaches another
  only through its barrel. ESLint refuses the rest; see [Layers](docs/understand/layers.md).
- **Responses are parsed, not trusted.** Data from the server passes a generated schema before a
  store or view reads it. [Request flow](docs/understand/request-flow.md)
- **One home per rule.** A table or number this app's data needs lives in `shared/rules/*.yaml`; a backend-owned rule arrives under `contracts/`, never edited here.
  [Shared rules](docs/understand/shared-rules.md)
- **Colours come from the theme.** No raw colour or ad-hoc class in a view; the design lint refuses it.
  [Design system](docs/understand/design-system.md)
- **State is explicit.** A screen shows loading, empty and error on purpose.
  [Loading state](docs/understand/loading-state.md)
- **Presentation may bend, security may not.** Authorization and standards are held by the backend;
  the client mirrors them for the user's sake only.
  [Security](docs/understand/security.md)

## Boundaries

- Generated files (`*.generated.ts`, `contracts/rest.generated/`) are rebuilt, never merged by hand.
- A new dependency is written down in the same change.
  [Dependency vetting](docs/build/dependency-vetting.md)
- This repository edits only itself; the backend's `npm run sync:frontend` is the one way in.

## Where to go next

- [Architecture](docs/understand/architecture.md): the big blocks and their boundaries.
- [Reading path](docs/understand/reading-path.md): the order to read the docs in.
- [Run it locally](docs/build/run-locally.md) and [Testing quickstart](docs/build/testing-quickstart.md).
- [CONTRIBUTING.md](CONTRIBUTING.md) for how to submit a change, [CLAUDE.md](CLAUDE.md) for the house rules.
