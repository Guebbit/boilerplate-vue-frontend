---
type: concept
audience: [developer]
group: generic
---

# antibot

::: tip At a glance
**Owns** — the human-challenge widget (`HumanCheck.vue`), the read of which provider the deployment runs (`fetchAntibotConfig`), and the Turnstile note on the privacy page.
**Depends on** — nothing.
**Breaks if you change** — the `human-check` slot's contract: the widget emits `solved(token)`, and takes an optional `resetSignal` number, raised once a try has spent the check (`useAntibotToken`); on a raise it empties itself. Its forms here: signup, login and password reset.
:::

| Fact          | This module                                        |
| ------------- | -------------------------------------------------- |
| **Subdomain** | `generic` — A solved problem. No modelling effort. |
| **Publishes** | `HumanCheck` and `fetchAntibotConfig` (`index.ts`) |

## The story

The backend's antibot rung is off by default and an operator can turn it on
([Security](#the-human-challenge-widget-rung-3)). Once on, some forms must
send an `antibot-challenge-token` header. This module is the widget that gets the token.

When the provider is Cloudflare Turnstile, Cloudflare becomes a third party on those forms, which the
privacy page's cookies table must name. `components/TurnstileStorageNote.vue` does it, as a row under the
table, contributed to the `privacy-storage` slot: it reads the same `fetchAntibotConfig` as the
widget and draws nothing for any other provider.

The forms never import it. Each renders `useSlot('human-check')`, keeps the token with `useAntibotToken`
(`infrastructure/http/antibot.ts`) and sends it through `withAntibotToken`, from the same file.
`module.ts` contributes the widget to that slot, lazily, so the vendor script (`altcha`) stays out of
the entry chunk.

```mermaid
flowchart LR
    M["antibot/module.ts"] -->|"human-check slot"| F["a form: useSlot('human-check')"]
    F -->|"renders, raises resetSignal after a try"| H["HumanCheck.vue"]
    H -->|"solved(token)"| F
    F -->|"withAntibotToken(token)"| X["antibot-challenge-token header"]
```

**Without this module the slot is empty**: no widget renders, no token is sent, and a backend with a
provider set refuses signup and password reset. `account` therefore needs `antibot` in a build, and
`tests/cross-cutting/account-needs-antibot.spec.ts` fails a build that enables the one without the
other.

## State

None. The widget emits the solved token; the form that renders it holds it until a try spends it.

## Screens

None. The module has no routes.

## Wiring

#### Endpoints called

The ALTCHA widget itself calls `GET /antibot/challenge`, at each tick: the address is `parameters.challengeUrl`
on `GET /config`, under this app's API address. No generated client is involved.

#### Slots

Contributes `human-check` (declared in `src/kernel/slots.ts`) and `privacy-storage` (declared by [`site`](./site.md) in its `module.ts`). It owns no slot.

## Libraries

**ALTCHA** (`altcha`), the web component for the backend's self-hosted `altcha` provider. Same
project family as the backend's `altcha-lib`, MIT-licensed, maintained and typed. It is handed the
address of the challenge and fetches it itself when the box is ticked, so a challenge's short life
starts at the tick. Only `HumanCheck.vue` imports it.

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

## The human-challenge widget (rung 3)

The backend's antibot rung is off by default (`NODE_ANTIBOT_PROVIDER=none`) but an operator can
turn it on. Once on, `POST /account/signup`, `POST /account/password/reset` and `POST /tasks`
always require an `antibot-challenge-token` header; `POST /account/login` and
`POST /payments/:id/confirm` only require it after a prior failure.

`src/modules/antibot/components/HumanCheck.vue` is the one provider-neutral component every gated form
renders. The `antibot` module contributes it to the `human-check` slot, and each form renders what the
slot holds (`useSlot('human-check')`) and listens for its `solved` event, so a form never imports the
widget:

```mermaid
flowchart TD
    A[HumanCheck mounts] --> B[GET /config]
    B -->|provider: none| C[Renders nothing]
    B -->|provider: altcha| D[altcha-widget web component]
    B -->|provider: turnstile| E[Cloudflare vendor script + render]
    D --> F[Solved token emitted as the solved event]
    E --> F
    F --> G["Hosting form: withAntibotToken(token, options)"]
    G --> H[antibot-challenge-token header on submit]
    H --> I["The try is over: the form forgets the token and raises resetSignal"]
    I --> J["The widget's own reset, and the line 'Tick the check again'"]
```

**A solved check works once.** The server uses it up before it looks at anything else, so a try that
carried one spends it, whether it succeeded or not. The box is emptied by the vendor's own reset, which
keeps the same element, so the focus stays; the line beside it is a `role="status"` region, so a screen
reader hears it. It also appears when a solved ALTCHA check expires. Turnstile renews an expired check
by itself.

| Concern                                       | File                                                                                                 |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| The widget itself                             | `src/modules/antibot/components/HumanCheck.vue`                                                      |
| Header attach + 403 detection                 | `src/infrastructure/http/antibot.ts`                                                                 |
| Always-guarded forms (signup, reset, contact) | Render the `human-check` slot unconditionally                                                        |
| Conditionally-guarded forms (login, payment)  | Render the slot only after `ANTIBOT_VERIFICATION_FAILED`, then let the visitor retry the same submit |

**Why `altcha` is the one npm dependency.** It is the official web component for the backend's
self-hosted `altcha` provider — same project family as the backend's `altcha-lib` — MIT-licensed,
actively maintained, and typed.
**Turnstile gets no wrapper**: it is one vendor `<script>` tag and one `window.turnstile.render()`
call, not worth a dependency — see `docs/reference/package-dependencies.md`.

## Related pages

- [Security](#the-human-challenge-widget-rung-3)
- [account](./account.md)
