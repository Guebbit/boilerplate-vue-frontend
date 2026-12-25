---
type: reference
audience: [developer]
---

# Glossary

The terms each module uses, **defined as that module means them**.

This is deliberately not one flat list. The same word legitimately means different things in two
modules, and that divergence is the whole point of a bounded context — a `Note` here is a view of
the server's note, and the word means something else entirely in the paired backend, which owns
the row.

::: tip Where the language actually lives
In the code. The identifiers **are** the ubiquitous language, and they are what a change has to
move. This page carries the part an identifier cannot: what the term means, and the constraint
behind it.
:::

Many of these definitions say what this client does **not** own. That is the most useful thing a
frontend glossary can record: most of this application's domain lives behind the API, and the terms
below mark the boundary. See [Strategic DDD](../understand/strategic-ddd.md) and
[Domain Layer](../understand/domain-layer.md).

---

## Authorization — the words every module borrows

Not a module's vocabulary but the API's, and the one place this client evaluates a policy rather
than rendering an answer. See [Security](../understand/security.md#route-guards).

| Term               | What it means here                                                                                                                                                                                                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Permission key** | The unit of access, e.g. `read:Note`, spelled `<action>:<Subject>`. Declared in the API's own key file; a deployment may never invent one. This client never spells a key — it asks about the RULE the key produces.                                                              |
| **Rule**           | An `[action, subject]` pair as CASL evaluates it: `['update', 'Note']`. What `meta.can` declares and what `session.can()` answers.                                                                                                                                                |
| **Action**         | A verb the API's key file declares: `read`, `create`, `update`, `delete`, the customer's own `write` (which includes `read`) and the staff verbs `readAll`, `updateAll`, `deleteAll`, `ban`, `assign`. There is no `manage` and no wildcard action, so no screen may ask for one. |
| **Subject**        | The type a rule is about — `Note`. Singular, and what follows the colon in a key (`read:Note`).                                                                                                                                                                                   |
| **Role**           | A named bundle of keys; the list is the API's own role rules, in the paired backend. Data in the shared YAML files, which a fork may change, so nothing here branches on the name.                                                                                                |
| **Scope**          | `tenant` (the deployment's one tenant) or `platform` (the installation). Two abilities, never merged; neither can satisfy the other's keys.                                                                                                                                       |
| **Ability**        | The compiled rule set this client asks. Fetched, never derived — a client that computed its own would keep a duplicate that drifts.                                                                                                                                               |

## `notes`

| Term      | What it means here                                                                      |
| --------- | --------------------------------------------------------------------------------------- |
| **Note**  | A small note with an owner and a draft, published, archived life. Written to be copied. |
| **Cover** | The optional image a note carries, uploaded through its own route.                      |

## Money (every module)

| Term       | What it means here                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Amount** | A decimal string at its currency's own places (`"19.90"`, JPY `"1000"`). The text carries its scale; this client holds no currency table. |

## Design system — the words the styling rules use

Not a module's vocabulary but the styling rules'. What they enforce: [Design System](../understand/design-system.md).

| Term                  | What it means here                                                                                                                       |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Design token**      | A named value the design is built from: a theme colour, a `@theme` variable. A custom value added to `@theme` is a token at once.        |
| **Arbitrary value**   | A Tailwind class with a bracket, like `max-w-[1280px]`. Legal only as a reasoned one-off; a repeated one becomes a token.                |
| **Canonical class**   | The one spelling Tailwind prefers for a meaning (`size-12` for `h-12 w-12`). The lint rewrites the long form.                            |
| **Ambiguous utility** | A class name both Vuetify and Tailwind generate with different meaning (`w-100`, `h-screen`). Which one wins depends on the layer order. |
| **Reasoned disable**  | An `eslint-disable` comment that says why (`-- reason`). An unused one, or one with no reason, is an error.                              |
