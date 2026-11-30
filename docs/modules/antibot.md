---
type: concept
audience: [developer]
---

# antibot

::: tip At a glance
**Owns** — the human-challenge widget (`HumanCheck.vue`), the one call it makes for a challenge, the read of which provider the deployment runs (`fetchAntibotConfig`), and the Turnstile note on the privacy page.
**Depends on** — nothing.
**Breaks if you change** — the `human-check` slot's contract (the widget emits `solved(token)` and receives nothing). Five forms render it: signup, login, password reset, the payment panel and the contact form.
:::

| Fact          | This module                                           |
| ------------- | ----------------------------------------------------- |
| **Subdomain** | `generic` — A solved problem. No modelling effort.    |
| **Publishes** | `HumanCheck` and `fetchAntibotChallenge` (`index.ts`) |

## The story

The backend's antibot rung is off by default and an operator can turn it on
([Security](../understand/security.md#the-human-challenge-widget-rung-3)). Once on, some forms must
send an `antibot-challenge-token` header. This module is the widget that gets the token.

When the provider is Cloudflare Turnstile, Cloudflare becomes a third party on those forms, which the
privacy page's cookies table must name. `components/TurnstileStorageNote.vue` does it, as a row under the
table, contributed to the `privacy-storage` slot: it reads the same `fetchAntibotConfig` as the
widget and draws nothing for any other provider.

The forms never import it. Each renders `useSlot('human-check')` and listens for the `solved` event
(`antibotToken = $event`), then sends the token through `withAntibotToken`
(`infrastructure/http/antibot.ts`). `module.ts` contributes the widget to that slot, lazily, so the
vendor script (`altcha`) stays out of the entry chunk.

```mermaid
flowchart LR
    M["antibot/module.ts"] -->|"human-check slot"| F["a form: useSlot('human-check')"]
    F -->|"renders"| H["HumanCheck.vue"]
    H -->|"solved(token)"| F
    F -->|"withAntibotToken(token)"| X["antibot-challenge-token header"]
```

**Without this module the slot is empty**: no widget renders, no token is sent, and a backend with a
provider set refuses signup and password reset. `account` therefore needs `antibot` in a build, and
`tests/cross-cutting/account-needs-antibot.spec.ts` fails a build that enables the one without the
other.

## State

None. The widget holds the solved token for the form that renders it, and emits it.

## Screens

None. The module has no routes.

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows with `module: "antibot"`). Auth is in the backend contract.

#### Slots

Contributes `human-check` (declared in `src/kernel/slots.ts`) and `privacy-storage` (declared by [`site`](./site.md) in its `module.ts`). It owns no slot.

## Libraries

**ALTCHA** (`altcha`), the web component for the backend's self-hosted `altcha` provider. Same
project family as the backend's `altcha-lib`, MIT-licensed, maintained and typed, and its `Challenge`
type matches the backend's `AntibotChallenge` field for field, so `challenge.ts` hands the generated
client's answer straight to the widget. Only `HumanCheck.vue` imports it.

**Turnstile gets no wrapper**: it is one vendor `<script>` and one `window.turnstile.render()` call.
See [Package dependencies](../reference/package-dependencies.md).

## Files

The folder is `src/modules/antibot/`; each file's own `@module` header says what it is.

## Working on it

```bash
# this module's vitest suites
npm run test:unit -- antibot

# after the backend changes an endpoint this module calls
npm run regenerate
```

## Related pages

- [Security](../understand/security.md#the-human-challenge-widget-rung-3)
- [account](./account.md)
