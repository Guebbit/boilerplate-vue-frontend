---
type: concept
audience: [developer]
group: generic
---

# observability

::: tip At a glance
**Owns** — the observability console (service health, KPIs, the platform's own audit log), the
tenant's own audit trail, and the realtime SSE playground over the same metrics stream.
**Depends on** — [`account`](./account.md), for two links: its `profile-sections` slot, which the consultations card fills, and its `Profile` route, where the module's dev block sends 'When staff opened my data'; and the backend's `audit-logs`, whose endpoints serve the trail and the card.
**Breaks if you change** — nothing outside this folder. It is designed to be deleted.
:::

| Fact          | This module                                                         |
| ------------- | ------------------------------------------------------------------- |
| **Subdomain** | `generic` — A solved problem. Modelling effort here would be waste. |

::: info Nothing depends on it
No module depends on this one, and it imports none. Deleting the folder and its line in `src/modules.ts` costs nothing else: `account` never names it, so the profile just loses the card, and the privacy page loses its item.
:::

## Its neighbourhood

`observability` sits on one edge of [the whole map](./start.md#the-whole-map): `observability -.-> account`, the slot fill below. Nothing imports it and it imports nothing.

It also fills `account`'s `profile-sections` slot, which is a contribution and no import: `account`
never names it, and removing this module just removes the card.

The same way it fills [`site`](./site.md)'s `privacy-sections` slot: its item in the privacy page's red box
(`components/ObservabilityPrivacyItem.vue`), which asks the operator to describe the security history. A build without
this module lists no such item.

## The story

Three screens over **two backend modules**, which is the clearest asymmetry in the pairing
table: `observability` serves health, the metrics overview and the SSE stream, and `audit-logs`
owns the trail behind the audit table. Neither has a frontend module of its own beyond this one,
and this one has no backend module of its own.

**Who opened my data.** The profile page carries a fourth, small screen's worth: the person's own
list of when staff opened a record about them (`GET /account/consultations`, from `audit-logs`: the
same data as the `consultations` section of the data export, paged and newest first, the last
`windowDays` days). Each row is a date and a purpose, never the staff member; the server does not send
one. The card words the purpose by kind of record, `consultation.<targetType>` from the module that
declares the staff read (for example `users`, and on a tier that has them `orders`, `returns` and `tasks`), and falls back to the server's own
sentence for a kind this build has no words for, so a later module or the PHP twin never shows a
blank. A failed read shows an error line on the card and nothing else on the profile moves.

It imports no sibling, and reads the observability and `audit-logs` endpoints directly rather than through any
other domain's store.

::: tip That is deliberate, and the reason is blunt
**This is the first thing a downstream project without an ops dashboard deletes.** So it was built to
cost nothing on the way out: `rm -rf` the folder, drop one line of `src/modules.ts`, and nothing else
in the client notices.

A console that reached into three domains' stores to render its KPIs would not have that property.
:::

`types.ts` exists here and in no other module: the dashboard and the playground assemble shapes
that no single endpoint answers with, and those live beside the composable/store that build them
rather than in the generated types, which only describe what the API actually returns.

A row's target links to the record's staff page when a module declared one: each module lists the
route of the records it owns in `auditTargets` on its manifest, keyed by the row's `targetType`
(`users` declares `user`, `notes` declares `note`). A type nobody declares shows as plain text, and
this module names none of them. A History link's `target` becomes the filter's `audit-target` when
`/audit` opens, so the page names the record the filter is on. The audit flags work the same way: a module that raises one lists it
in `auditFlags` on its manifest (for example `orders`, on a tier that has it, declares `ownOrder`), and the tenant trail's flag filter and
row badges read that list, labelled by the module's own `audit-flag.<flag>` entry. A build whose
modules declare none has no flag filter. The overview's totals work the same way: the backend answers
`figures`, a list of `{ key, value? }` where each key is `<module>.<name>`, and the Overview tab draws
one row per item, labelled by the owning module's own `figure.<key>` entry (`inventory` labels
`inventory.lowStock`, `users` labels `users.total`). A key nobody labelled shows as it is, a total that
could not be read says "Unavailable", and a build whose backend answers none has no Totals card.
The health answer feeds three more cards: `jobs` (each scheduled job's last success and error, or
"Never succeeded"), `outbox` (`pending` and `dead`, absent from an older server, so no card) and, in
System info, the database and in-flight counters of the metrics overview.

Both trails take a time window: `since` (after) and `until` (up to and including), URL keys `audit-since`
and `audit-until`, each to the minute. The field holds minutes, so "until 10:00" stops at 10:00:00.000;
to keep 10:00:30, pick 10:01. It holds local wall time, so a link carrying one reads as another
instant in another time zone.

The tenant trail can be filtered on, and shows, the API key or personal token behind a row. The filter is `credential`
(URL key `audit-credential`), the credential's public name: `sk_` (a key) or `pat_` (a token) plus the eight characters the list
calls its prefix. The "Via key" column shows that name, or a dash for a row a person made. Both exist
on the tenant trail only: the operator's `GET /observability/audit` has no such filter, so its tab gains
neither. A whole key or token pasted or typed into the filter is cut to its public name before it reaches the
address or the request. A link that carries a whole one is cut [by the router](../understand/security.md#keys-in-an-address)
before the page opens, and the page cuts one that lost its end: both ask by the name only. A link from the `api-keys` and
`personal-tokens` revoke questions lands here, filtered, for what a key or token left behind (a webhook it made keeps
running after it is revoked).

The audit table is a read of somebody else's collection, and this client never writes to it. Every
row it shows was written server-side by a module that had no idea a dashboard existed.

**Two of the five registered endpoints are never called through the response-schema map.**
`GET /observability/events` is validated at the SSE layer instead — it feeds the realtime
playground below, not a JSON read. `GET /observability/metrics` is different in kind: its
own contract description says to use `.../metrics/overview` for a JSON summary, and it answers in
Prometheus text format — it is Prometheus's own scrape target
(Prometheus's own scrape config, on the server side), not an endpoint any
browser client should ever call. Both stay registered in `response-schemas.ts` regardless: the row
costs nothing sitting unused.

### The realtime playground

One screen, one composable and one store — `RealtimePlayground.vue`,
`use-realtime-observability.ts` and `store.ts`. The screen renders the feed itself; there is no
dedicated `components/` entry for it.

The split between the composable and the store is the thing worth understanding. The **composable
owns the connection** — a module-level `activeClient` singleton, so re-mounting the screen never
opens a second stream — and it owns the routing: each typed event is dispatched to one store
action. The **store owns the state** and nothing else: status, the two latest payload shapes kept
apart, the last heartbeat, the last error, and a feed capped at the last 100 entries so a
long-lived stream cannot grow without bound. Pure refs plus setters, with no fetching of its own.

```mermaid
sequenceDiagram
    participant V as RealtimePlayground.vue
    participant C as useRealtimeObservability
    participant S as createSseClient
    participant R as observability-realtime store

    V->>C: connect()
    C->>S: open GET /observability/events
    S-->>C: snapshot
    C->>R: setSnapshot() · setStatus('open')
    loop while connected
        S-->>C: update / heartbeat
        C->>R: setUpdate() · setHeartbeat() · addEntry()
        Note over R: feed capped at the last 100 entries
    end
    S-->>C: error
    C->>R: setError() · setStatus()
    Note over S: EventSource reconnects on its own
    V->>C: disconnect() on unmount
    C->>S: close
```

**The transport is not part of this module.** `createSseClient` is a typed wrapper over
`EventSource` that knows no domain, so it lives in `infrastructure`. What is here is the screen,
the typed subscription and the feed.

::: tip The types come from a contract, not from a hand-written interface
`asyncapi.yaml` describes the event names and payload shapes, and
`contracts/asyncapi.generated.ts` is generated from it. A payload this module misreads is a build
error rather than an empty panel.
:::

The playground route needs `['read', 'ObservabilitySnapshot']` — a PLATFORM key, so a tenant's own
unrestricted role cannot reach it and a platform operator can. A live metrics feed is an
operator's tool, and the route's `meta.can` is the only place that is declared.

## Realtime transport and events

The SSE client and the generated event types are [Realtime (SSE)](../understand/realtime.md). What this module adds:

- It demonstrates the stream in the `RealtimePlayground` view (`/:locale/playground/realtime`), through the `useObservabilityRealtimeStore` store.
- The types the contract does not describe (`RealtimeMetricsEntry`, `RealtimeConnectionStatus`) are its own, in `src/modules/observability/types.ts`; the channels are `OBSERVABILITY_CHANNELS`.
- Requires a signed-in user who can `read` `ObservabilitySnapshot` — anyone else is redirected Home by the route's `meta.access: 'auth'` and `meta.can`. The stream itself (`GET /observability/events`) needs the platform-scope `read:ObservabilitySnapshot` rule on the API side too.

### Event contract

Event names come from the `*_CHANNELS` constants, generated into `contracts/asyncapi.generated.ts` — never hardcode the strings. `createSseClient` registers one listener per name so the browser dispatches each event type individually, and `SseEventPayload<TEventName>` narrows the payload to the matching contract type.

**Server → Client**

| Event                            | Payload                       | When                              |
| -------------------------------- | ----------------------------- | --------------------------------- |
| `observability.metrics.snapshot` | `ObservabilityMetricsPayload` | Initial snapshot, sent on connect |
| `observability.metrics.updated`  | `ObservabilityMetricsPayload` | Periodic metrics update           |
| `observability.heartbeat`        | `ObservabilityMetricsPayload` | Keep-alive heartbeat              |

All three carry the same payload shape (timestamp, uptime, memory, HTTP counters, `realtime.sseClients`); the store keeps them apart so the feed can label each kind.

### Frames are checked against the contract

The types above are a compile-time promise; a frame off the wire is only a string. With
`VITE_VALIDATE_RESPONSES` on — the same switch that makes `orvalMutator` parse every REST
response, and on in the e2e build — `createSseClient` parses each frame's payload against the
schema `asyncapi.yaml` declares for its event. The generator emits those schemas as
`SSE_EVENT_PAYLOAD_SCHEMAS` (JSON Schema, every `$ref` inlined), and Zod's own `fromJSONSchema`
turns each into a validator on first use — nothing hand-written. A frame that fails is logged
with the fields that broke and, in dev, unit and e2e (`VITE_CONTRACT_THROW`), dropped, never forwarded to the store. A production build forwards it.

**Where the stream is opened:** the runtime `window.__APP_CONFIG.API_URL` (the e2e shard runner sets it), when set, wins
over the build-time `VITE_API_SSE` — the same precedence every REST call already has — so one
built bundle can stream from whichever shard's backend served the page.

## Terms

The words this module uses, as it means them.

| Term          | What it means here                                                                                    |
| ------------- | ----------------------------------------------------------------------------------------------------- |
| **KPI**       | One headline number on the console. Read from the observability endpoints, never computed here.       |
| **Audit log** | The server’s record of who did what. This module renders it and owns none of it.                      |
| **Health**    | Whether the API can serve. A liveness answer, not a correctness one.                                  |
| **Stream**    | The live SSE feed of observability metrics. Opened by this module, transported by `infrastructure`.   |
| **Frame**     | One message off the stream, shown as a metric grid or as raw JSON, so the shape is visible on demand. |

## State

State, getters and actions are exactly what the setup function of each store returns: `src/modules/observability/store.ts`.

Store `observability-realtime`, from `store.ts` — the playground's only. The console and the
audit trail hold no store of their own; whatever else these screens read belongs to a module they
depend on, or to the app-wide stores in `src/infrastructure/`.

## Screens

Paths, route names, access and permission per screen: `src/modules/observability/routes.ts`; every module's together are in the generated [sitemap](../understand/sitemap.md).

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows with `module: "observability"`). Auth is in the backend contract.

#### Navigation entries

Entries are declared in `src/modules/observability/module.ts`.

## Files

The folder is `src/modules/observability/`; each file's own `@module` header says what it is.

## Working on it

```bash
# this module's vitest suites
npm run test:unit -- observability

# this module's cypress suites
npm run test:e2e -- --spec 'src/modules/observability/tests/e2e/*.cy.ts'

# after the backend changes an endpoint this module calls
npm run regenerate
```

## Deeper in

- [The dashboard](./observability-dashboard.md)

## Related pages

- [The dashboard](./observability-dashboard.md) — what the console assembles, and from where
- [Admin Dashboard](../operate/admin-dashboard.md) — the mechanism behind the panels
- [Realtime](../understand/realtime.md) — the SSE client and its reconnection behaviour
- [Observability](../operate/observability.md) — what is measured, and by whom
- [Endpoints](../reference/endpoints.md) — the contract's rows for the reads
- [AsyncAPI Workflow](../build/asyncapi-workflow.md) — where the event types come from
- [Sitemap & Access Control](../understand/sitemap.md) — the `admin` gate on these screens
