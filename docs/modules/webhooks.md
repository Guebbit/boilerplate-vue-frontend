---
type: concept
audience: [developer]
group: supporting
---

# webhooks

::: tip At a glance
**Owns** — subscription administration (list/create/detail/edit/delete, secret rotation) and the delivery log (filtered read, replay).
**Depends on** — nothing. No sibling module's store or schema is imported.
**Breaks if you change** — nothing outside this folder. It is designed to be deleted.
:::

| Fact          | This module                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Subdomain** | `generic` — delivery, retries and signing are a solved problem; the events themselves belong to the modules that publish them. |

## Its neighbourhood

`webhooks` sits on no edge of the context map — nothing imports it and it imports nothing.

## The story

Five screens over one backend module, split by what they need rather than by CRUD verb alone:
subscriptions get the usual four (list, create, a detail page that also carries the status and
secret actions, a plain field-edit form), and the delivery log gets a fifth of its own.

**The subscriptions list sorts on the server** by creation date or address (the contract's
`WebhookSubscriptionSort`): a header click writes `sort` into the URL and searches again from page 1.

**The delivery log is a route, not a tab, on purpose.** It is read-only and unrelated to the
subscription CRUD form's own state, and — the actual reason — its `subscriptionId`/`status`
filters are mirrored into the URL query string (`useListUrlState`, like every other list), so "failed deliveries for subscription X" is a
link a support conversation can share or bookmark. A tab's state in this codebase is a local
`ref`, gone on reload; that would not survive being handed to someone else.

Each row names its event id: the id the receiver gets as `webhook-id`, so a delivery in the log and a request
in the receiver's own log can be matched. The event type links to the record the event is about: the
row's `subjectId` (the record the event is ordered by, so the order for an order, payment, return or
shipment event) opened on the page the owning module declared in `eventTargets`, the same table the
notification bell reads. The link is left out when the row has no `subjectId` (an old row, or a caller
who may not read the event), the family declares no page (`user.erased`), or the page's own access rule
refuses the visitor. The log asks the server at every opening, Search, filter and page turn,
because its rows change by themselves; its Refresh button reads the same filters and page again.

**The detail and edit pages read their own record.** `store.ts`'s `watchSubscription` is the
toolkit's `watchOne` over `GET /webhooks/subscriptions/{id}`, so an id past the list's first
page resolves, and a 404 or 403 leaves for the shell's Error page (`useMissingRecord`) instead
of sitting on placeholders. The list call that remains (`fetchAllSubscriptions`, 100 rows) only
feeds the delivery log's subscription filter.

**A subscription has three states, and the screens show all three.** The server stores
`disabledAt` and, only when its failure guard did it, `autoDisabledAt`; `enabled` on the wire is
derived. `domain/subscription-status.ts` reads them as one of three states, and
`SubscriptionStatusChip` is the only thing that words and colours them.

```mermaid
stateDiagram-v2
    [*] --> enabled
    enabled --> paused: Disable (confirm)
    enabled --> autoDisabled: server's failure guard
    paused --> enabled: Enable
    autoDisabled --> enabled: Enable
```

- The edit form has no on/off switch: whether a subscription is on is not an edit. Enable and
  disable are buttons on the detail page, each behind the record's own `actions` flag.
- The list's status filter has four choices (any, enabled, paused, auto-disabled). They are two
  server filters, `enabled` and `autoDisabled` (`filterOfStatus`/`statusOfFilter`), because a
  client-side narrowing of a server-paged list would lie about its totals.
- Every write button, and "Show" beside a secret, shows only when the record's `actions` says the
  server would accept it (`update`, `delete`, `enable`, `disable`, `createSecret`, `deleteSecret`,
  `readSecret`); a delivery's Replay follows `actions.replay`, which is false while its subscription
  is off.
- "Show" reads one living secret again. Its window closes freely, while a new secret's window asks
  for the "I have saved it" tick. The server may ask to "Confirm it's you" first, and the page keeps
  the secret nowhere once the window is closed.
- A save that lost a race (`412`) shows a warning and offers "reload latest" (`useStaleRecord`, see
  [Request Flow](../understand/request-flow-strategies.md#conditional-writes)); the subscription forms also disable
  the event types the caller may not read.
- "All events" (`*`) is one entry of the events field, never preselected. It excludes names and they
  exclude it, and it is disabled for whoever may not read every event. Where `*` is stored beside
  names, the form and the pages show "All events" alone.
- The edit form never replaces typed words: when a field of it changes on the server under them,
  Save locks until "reload latest" ([Forms and late answers](../understand/request-flow-strategies.md#forms-and-late-answers)).
  A save that was stored while its answer was lost is told as saved.
- A delete, a secret removal, enable and disable sent twice end as done: the record is read again
  before the refusal is believed.
- A superseded secret shows when it stops signing (`retiringSecrets`); the page never restates
  the server's overlap window.
- A rotation that was refused or got no answer may still have made a secret that nobody saw, so the
  page reads the ring again before "Rotate" can be pressed: the list must show it first.
- A create answered without its secret (a repeat) opens the webhook's page and says to read the
  secret there with "Show". When the create page is gone before the answer, the same person is told
  the same, and is not moved. A delete answered after its page was left moves nobody.
- "Create" sends an `Idempotency-Key`: pressed again after a lost answer, it finds the webhook
  already made instead of making a second one.

**The secret ring gets its own hand-written store actions, not the generic `createOne`/
`updateOne`.** Creating a subscription, rotating its secret and reading one again all receive a
plaintext secret in the response, shown through the shared
`src/ui/organisms/SecretRevealModal.vue` (promoted out of this module when `api-keys` needed the
same mechanism; modeled on the two-factor backup-codes screen). The toolkit's generic create/update
path caches whatever the API call resolves to, verbatim, which would leave that plaintext sitting
in this store's reactive state, readable by anything with `getRecord(id)`. So the three run through
`fetchAny`:

- `createSubscription` and `createSecret` strip the secret field by hand and cache the rest, while
  the view still gets the full response for the reveal. `readSecret` touches no record at all.
- The query cache keeps none of it: Create runs unkeyed, "Rotate" and the reading are keyed, for the
  busy flag, and kept for zero minutes.

`tests/store.spec.ts` asserts that no plaintext stays in the store or the query cache.

**A subscription is never kept.** The store's `staleTime` is 0, and so is the detail page's watcher:
a subscription's health (the failure streak, the auto-disable) is written by deliveries, not by an
edit, so nothing on this side could tell a kept copy it is old. Every open and every list read asks
again, and the server answers a 304 while nothing moved.

::: tip Deleting this module
Nothing outside `src/modules/webhooks/` references it — no store, no schema. `rm -rf` the folder
and its line in `src/modules.ts`; `src/ui/organisms/SecretRevealModal.vue` stays (`api-keys` and
`personal-tokens` use it too). The backend module is unaffected, since this client never wrote to it beyond what any
HTTP client could.
:::

## Seeing a delivery arrive in the demo profile

The Cypress process hosts a receiver over TLS (the backend's test certificate, `scripts/e2e/tls/`).
Each demo backend boots with `NODE_WEBHOOK_DEMO_SINK_URL` pointing at its `https://` address and
trusts the certificate itself, so a replayed delivery lands there. The other half of the harness is in
[The demo profile](../build/demo-profile.md) and [Live E2E](../build/live-e2e.md).

## Re-reading after a secret is removed

Removing a ring secret (`removeSecret` in `store.ts`) answers no new tag, so the store reads the subscription back with a plain `GET` and the next edit goes out checked ([Request flow](../understand/request-flow-strategies.md)).

## Terms

The words this module uses, as it means them.

| Term             | What it means here                                                                         |
| ---------------- | ------------------------------------------------------------------------------------------ |
| **Subscription** | Who gets notified of what: an endpoint plus the events it wants.                           |
| **Secret ring**  | The signing secrets of a subscription. A living one can be read again by whoever may.      |
| **Delivery**     | One attempt to send an event to a subscription's endpoint. The delivery log can replay it. |

---

## State

State, getters and actions are exactly what the setup function of each store returns: `src/modules/webhooks/store.ts`. Beside the main store, `badge-store.ts` holds the nav badge's number (the auto-disabled list's total).

## Screens

Paths, route names, access and permission per screen: `src/modules/webhooks/routes.ts`; every module's together are in the generated [sitemap](../understand/sitemap.md).

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows with `module: "webhooks"`). Auth is in the backend contract.

#### Navigation entries

Entries are declared in `src/modules/webhooks/module.ts`. Badges: `WebhooksList` — subscriptions the failure guard switched off (its own list total).

Two entries from one manifest — the same split the `tasks` module uses for its public form vs. its admin tasks page: subscriptions and the delivery log are different jobs an operator reaches for at different times.

## Files

The folder is `src/modules/webhooks/`; each file's own `@module` header says what it is.

## Working on it

```bash
# this module's vitest suites
npm run test:unit -- webhooks

# this module's cypress suites
npm run test:e2e -- --spec 'src/modules/webhooks/tests/e2e/*.cy.ts'

# after the backend changes an endpoint this module calls
npm run regenerate
```

## Deeper in

Nothing in this domain needs a page of its own — the story above is the whole of it.

## Related pages

- `tasks` — the other module with two navigation entries from one manifest
- [OpenAPI Workflow](../build/openapi-workflow.md) — where the generated request schemas come from
- [Sitemap & Access Control](../understand/sitemap.md) — the `admin` gate on every route here
- [State & Routing](../understand/state-and-routing.md) — the store behind the five screens
