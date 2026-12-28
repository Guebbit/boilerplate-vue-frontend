---
type: concept
audience: [developer]
group: generic
---

# site

::: tip At a glance
**Owns** — who runs the site: the operator line in the footer, the privacy page (with its cookies and storage table) and the legal notice, and the operator block shown on a terms page.
**Depends on** — nothing.
**Breaks if you change** — the four slots it fills or owns: `app-footer` (the shell's, in `src/kernel/slots.ts`), `operator-identity`, `privacy-storage` and `privacy-sections` (its own, in `module.ts`).
:::

| Fact          | This module                                        |
| ------------- | -------------------------------------------------- |
| **Subdomain** | `generic` — A solved problem. No modelling effort. |
| **Tier**      | `core` (ships in every tier)                       |

## The story

An operator of a site in the EU has to say who they are on every page, and has to tell visitors what
the site leaves in their browser. Both are facts about the deployment, not about a domain: the operator
comes from `GET /config` (`operator`), the paired backend's `site` module, and the list of cookies from
the shared inventory (`infrastructure/browser-storage.ts`). This module is the frontend half.

The operator is optional. Until the backend sets `NODE_LEGAL_*`, `GET /config` has no `operator`: the
footer has no line, the operator block draws nothing, and the legal notice opens with the red
missing-text box, which says what the operator must supply. A module that sells refuses to start
without it, so a shop never runs in that state.

- **The footer line** (`components/FooterOperator.vue`): "© legal name · VAT number". It is
  contributed to the shell's `app-footer` slot, so the shell never reads the operator.
- **The operator block** (`components/OperatorIdentityBlock.vue`): the full identity (address, email,
  trade register…). The privacy page and the legal notice render it; a sign-in module's terms page
  renders the `operator-identity` slot, and this module fills it.
- **The privacy page and the legal notice** (`views/PrivacyPage.vue`, `views/LegalPage.vue`, routes
  `StaticPrivacy` and `StaticLegal`, URLs unchanged). A terms page belongs to the sign-in module,
  because that module owns the Terms version the sign-up box asks a visitor to accept.
- **The privacy checklist** (`components/PrivacyChecklist.vue`) is the list inside the page's red box:
  what the operator must still write. It starts with the items true on every tier (the right to
  complain to the data-protection authority, the usage statistics the consent banner asks about, the
  crash reports sent from the browser, the rights over one's own data, what the server logs keep), then
  renders what each module contributes to the `privacy-sections` slot: a module that processes its own data adds one `<li>` (a
  `LegalChecklistItem`) naming it, so a build without that module lists nothing of it. Each item is a
  "[Legal text needed] Describe …" line and Latin filler; none states a law or a legal basis.
- **The cookies and storage table** (`components/BrowserStorageTable.vue`) lists what the shell itself
  sets, then renders what each module contributes to the `privacy-storage` slot, one `<tbody>` each.
  [Cookies and storage](../understand/browser-storage.md) says who lists which row.

Nothing here imports a sibling: a build without a sign-in module loses the terms page and the session
rows, a build without `cart` loses the cart rows, and this module neither knows nor needs to. A page
that links to the privacy notice from another module (the contact form, the sign-up box, the cart's
order terms) asks the router first (`linkIfRouted`), so a build without `site` shows the title as
plain text, or drops the sentence.

## State

None. The operator is read from the shared public config, which every other reader of `GET /config` also uses.

## Screens

Paths, route names, access and permission per screen: `src/modules/site/routes.ts`; every module's together are in the generated [sitemap](../understand/sitemap.md).

## Wiring

#### Endpoints called

None of its own: it reads `operator` from `GET /config` (`src/infrastructure/config.ts`).

#### Slots

Contributes `app-footer`. Owns `operator-identity`, which it also fills, `privacy-storage` and `privacy-sections`.

## Files

The folder is `src/modules/site/`; each file's own `@module` header says what it is.

## Working on it

```bash
# this module's vitest suites
npm run test:unit -- site
```

## Related pages

- [Cookies and storage](../understand/browser-storage.md)
- [Modules overview](./start.md) — the whole context map
