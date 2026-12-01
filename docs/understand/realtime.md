---
type: concept
audience: [developer]
---

# Realtime (SSE)

How the app receives server-pushed events, and where the mechanism ends and a module begins.

::: tip Mechanism here, domain on its module page
The SSE client, its reconnection behaviour and the generated event types are here. What the
`observability` **module** is — the realtime playground screen, its store, and why the transport
is not part of it — is on [its module page](../modules/observability.md).
:::

The boilerplate exposes one realtime transport — Server-Sent Events — driven by contracts in `asyncapi.yaml` and demonstrated in the `RealtimePlayground` view (`/:locale/playground/realtime`).

`asyncapi.yaml` here is the SHARED half of the backend's async contract:
`boilerplate-node-backend/asyncapi.public.yaml`, copied over verbatim. The backend's own document also declares RabbitMQ worker queues, and those
never reach this repo — a browser cannot open a broker connection, so their payload types would be a
contract this app carries and cannot honour. See [AsyncAPI Workflow](../build/asyncapi-workflow.md).

Requires a signed-in user who can `read` `ObservabilitySnapshot` — anyone else is redirected Home by the route's
`meta.access: 'auth'` and `meta.can`, not by a check inside the component. See [Sitemap & Access Control](./sitemap.md). The gate exists
because the stream itself (`GET /observability/events`) needs the platform-scope `read:ObservabilitySnapshot` rule on the
API side too — see
[Admin Dashboard](../operate/admin-dashboard.md).

## Transport at a glance

| Transport | URL env var                      | Direction            | Use case                              |
| --------- | -------------------------------- | -------------------- | ------------------------------------- |
| **SSE**   | `VITE_API_SSE`                   | server → client only | Live metrics / observability stream   |
| **SSE**   | none: derived from the REST base | server → client only | The signed-in visitor's notifications |

SSE is the only realtime transport: nothing on the FE needs to push over a persistent
connection, so everything client → server goes through the REST API instead.

The contract has one constant per stream (`NOTIFICATIONS_CHANNELS`, `OBSERVABILITY_CHANNELS`, ... in
`contracts/asyncapi.generated.ts`), and the union of all event names is `SseEventName`. Each consumer subscribes to its
own endpoint's events with `Object.values(<STREAM>_CHANNELS)`, which also narrows the payload types
its handler sees. The notifications stream is documented in
[`notifications`](../modules/notifications.md).

## Where the code lives

| Concern                         | File                                                           |
| ------------------------------- | -------------------------------------------------------------- |
| SSE client factory              | `src/infrastructure/create-sse-client.ts`                      |
| SSE event names per stream      | `contracts/asyncapi.generated.ts` (`*_CHANNELS`)               |
| SSE composable                  | `src/modules/observability/use-realtime-observability.ts`      |
| Notifications stream composable | `src/modules/notifications/composables/use-inbox-lifecycle.ts` |
| Observability SSE store + state | `src/modules/observability/store.ts`                           |
| Generated realtime types        | `contracts/asyncapi.generated.ts` (DO NOT edit)                |
| Module-level type helpers       | `src/modules/observability/types.ts`                           |
| Route                           | `src/modules/observability/views/RealtimePlayground.vue`       |
| Route definition                | `src/modules/observability/routes.ts`                          |

## SSE client lifecycle

```mermaid
sequenceDiagram
    participant S as Store\n(realtimeObservability)
    participant C as createSseClient
    participant E as EventSource
    S->>C: connect(url)
    C->>E: new EventSource(url)
    E-->>C: onopen
    C-->>S: connected = true
    loop server pushes
        E-->>C: onmessage (event)
        C-->>S: update metrics snapshot
    end
    opt browser closed the source for good (401, 429, 503 on reconnect)
        E-->>C: error, readyState CLOSED
        C->>C: wait 1s, 2s, 4s, 8s, 16s, then 30s
        C->>E: new EventSource(url)
        E-->>C: onopen resets the wait to 1s
    end
    S->>C: disconnect()
    C->>E: eventSource.close()
```

The browser reconnects a dropped stream by itself, but never one the server refused: a `401`, `429` or `503` on reconnect closes the source for good. `createSseClient` then opens a new source after a growing wait (1s, 2s, 4s, 8s, 16s, then 30s), and a successful open resets the wait. `close()` cancels any pending reopen, so a closed client never comes back.

## Observability event contract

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

## AsyncAPI workflow

Regenerate types after editing `asyncapi.yaml`:

```bash
npm run gen:asyncapi
```

→ [AsyncAPI Workflow](../build/asyncapi-workflow.md)

## Dev strategy

- HTTP goes to the same demo backend as everything else.
- SSE connects to a real URL (`VITE_API_SSE`) — a running backend is required to test it, or a lightweight fake `EventSource` in unit tests. `src/modules/observability/tests/e2e/realtime.cy.ts` drives the real stream in the demo profile.
- Keep realtime logic in stores; keep the `RealtimePlayground` view thin.

## External references

- [EventSource / SSE (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/EventSource)
- [AsyncAPI specification](https://www.asyncapi.com/docs/reference/specification/latest)

## Related pages

- [AsyncAPI Workflow](../build/asyncapi-workflow.md)
- [State & Routing](./state-and-routing.md)
- [Sitemap & Access Control](./sitemap.md)
