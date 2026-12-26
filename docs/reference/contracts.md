---
type: reference
audience: [developer]
---

# Contracts

The contract is the source of truth, and **this repo does not author it.** `openapi.yaml` and
`asyncapi.yaml` are produced in the paired backend from its per-module fragments and copied here
byte-for-byte; everything under `contracts/` is generated from them.

That is the whole shape: the backend decides what the API is, this repo generates a client from
the answer, and `npm run check:pairing` fails the build on the commit that forks the two
copies.

---

## What is generated from what

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 35, 'rankSpacing': 45}}}%%
flowchart LR
    BE["paired backend<br/><i>authors both specs</i>"] --> O["openapi.yaml"]
    BE --> A["asyncapi.yaml<br/><i>the public half</i>"]
    O --> Orval["npm run gen:api"]
    Orval --> C["contracts/rest.generated/"]
    A --> Gen["npm run gen:asyncapi"]
    Gen --> T["contracts/<br/>asyncapi.generated.ts"]
    C --> Map["response-schema-map.ts"]

    classDef ext fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef spec fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef gen fill:#dbeafe,stroke:#2563eb,color:#111827;
    class BE ext;
    class O,A spec;
    class Orval,Gen,C,T,Map gen;
```

::: warning None of this is hand-edited
Not the specs — they are the backend's output. Not `contracts/` — Orval rewrites the directory.
Not the generated realtime types. Editing any of them survives exactly until the next
regeneration, and the diff will look like the backend broke something.
:::

## The specs

| File                                                  | What it is                                                                                                                                                                                                                                                              | Read next                                          |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `openapi.yaml`                                        | The REST contract, byte-identical with the backend's. Every generated client, every response schema and every mock example comes from it.                                                                                                                               | [OpenAPI Workflow](../build/openapi-workflow.md)   |
| `asyncapi.yaml`                                       | The realtime contract — and only the **public half** of the backend's. The channels a browser can legitimately observe; the internal queues stay over there, which is why this file is shorter than its counterpart and is not a copy of it.                            | [AsyncAPI Workflow](../build/asyncapi-workflow.md) |
| `authorization-keys.generated.yaml` (in `contracts/`) | The backend's permission-key document, byte-identical. Read for one thing: its `actions:` list (the ones some rule carries), which `gen:permission-vocabulary` turns into `contracts/permission-vocabulary.generated.ts` — the `PermissionAction` type `can()` accepts. | [Contracts](./contracts.md)                        |
| `cookies.yaml` (in `contracts/`)                      | Every cookie the backend sets, byte-identical. Merged with `shared/rules/browser-storage.yaml` into the browser-storage inventory; the build fails when a row has no place in that file's order.                                                                        | [Shared rules](../understand/shared-rules.md)      |

## The generated client

Gitignored: `postinstall` (`npm run regenerate`) rebuilds all of it on `npm install` and `npm ci`.

| File                                      | What it is                                                                                                                                                                                                                                                                                                     | Read next                                                                                    |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `contracts/rest.generated/index.ts`       | **Generated** by `npm run gen:api`. One typed function per operation, each routed through the shared axios instance rather than calling the network itself.                                                                                                                                                    | [OpenAPI Workflow](../build/openapi-workflow.md) · [Infrastructure](./src-infrastructure.md) |
| `contracts/rest.generated/schemas.zod.ts` | **Generated.** A Zod schema per contract shape — what `response-schema-map.ts` points every call site at, so a response that does not match the contract is caught here rather than three components later.                                                                                                    | [Infrastructure](./src-infrastructure.md)                                                    |
| `contracts/rest.generated/routes.ts`      | **Generated.** One row per operation: method, URL pattern, schema names, owning module. It grows with the API, so it is loaded after mount, with the response checks.                                                                                                                                          | [Infrastructure](./src-infrastructure.md)                                                    |
| `contracts/rest.generated/route-hints.ts` | **Generated.** The few facts the app needs at once: the operations whose 401 must not renew the sign-in (`x-no-refresh`), and the values a redirect puts in its query (`x-redirect-query`). In the first load. A tier without a sign-in has both empty.                                                        | [Infrastructure](./src-infrastructure.md)                                                    |
| `orval.config.ts`                         | Tells Orval what to generate and how to route it. Its non-obvious job: an operation that accepts the same payload as either JSON or multipart (anything with an optional image) is split here, so a caller does not have to pick; the empty tier's contract has none, `replaceNoteCover` being multipart only. | [Regenerating](../build/openapi-workflow.md)                                                 |

## Operations this app does not call

The contract is the backend's, so it carries operations no screen here has a use for. These are
generated into `contracts/rest.generated/index.ts` and deliberately unused:

| Operation                          | Why it sits unused                                               |
| ---------------------------------- | ---------------------------------------------------------------- |
| `getLivez`, `getReadyz`            | Probes for an orchestrator or a load balancer, not for a screen. |
| `getSecurityTxt`                   | The production container writes that file itself, at start.      |
| `searchNotes`                      | The notes list reads `listNotes`.                                |
| `replaceNoteById`                  | The edit screen sends `updateNoteById`.                          |
| `updateNoteByIdWithMergePatchJson` | The same patch as `updateNoteById`, in the other body form.      |

They are the backend's operations; no screen here has a use for them.

## Keeping the pair in step

`scripts/pairing/spec-identity.ts` holds the files that must be byte-identical in both checkouts, and
`npm run check:pairing` is what enforces it. The membership test is not "are these the same
today" but **"does a fork cause a silent bug?"** — everything on the list fails quietly, with both
sides building and passing their own suites.

Both entries are produced in the backend and arrive here as outputs, so a fork has one correct
resolution: the backend's copy is right, and `npm run sync:frontend` **over there** applies it.
Editing this side's copy is the failure the list is worst at describing and best at catching.

There is no third entry for analytics event names: the business facts are the backend's, reported by
the handler that decided them, and this app's own browser events are listed in
[`umami.md`](../operate/umami.md#browser-events) — so there is no catalogue to publish and nothing
to keep in step. See [Observability](../operate/observability.md#event-taxonomy).

**Which backend the spec-identity check compares against is `.env`'s `BACKEND_PATH`, not whichever
one synced last.** This repo pairs with one backend at a time (`boilerplate-node-backend` or
`boilerplate-php-laravel-backend`), and `BACKEND_PATH` says which — unset, it defaults to the Node
one. Switching which backend you mean to work against means flipping that variable, not just
running its `sync:frontend`: the check reads it fresh every time, so a sync from the "wrong" side
of `BACKEND_PATH` still reports a fork even though the files really did just get copied.

The two backends' bundles are NOT function-identical — the PHP twin trails the Node one by dozens
of operations at any given time — and are not byte-identical either: different bundlers, and the
PHP one is not byte-stable run to run. `spec-identity`
compares `.yaml` files parsed and normalised rather than as raw bytes for exactly that reason
(mirrors the PHP backend's own `SharedContract::normalise()`), so reformatting alone never reports
as a fork; a real content difference still does.

See [Scripts & Hooks](./scripts.md) for the tooling, and the backend's own Contracts page for how
the specs are assembled in the first place.
