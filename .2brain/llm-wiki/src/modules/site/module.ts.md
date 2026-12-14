---
source: src/modules/site/module.ts
source_sha256: f0f34882e72591ae8eaa35f5c8d6c18d6e5794eb9e0acf5bf39b017eb326530b
context_sha256: a644acedb8c0cc727fd33cc929ac1af6251ab619b9966a4c4ed799e96f95117b
generated_at: 2026-12-14T08:27:21.973045+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/module.ts

## Purpose
App-module manifest for the `site` module, which covers "who runs the site": the operator's identity (from `GET /config`, `operator`) and the pages that need it (privacy page, legal notice, footer line, and the operator block on a sign-in module's Terms page). It is a plain object that satisfies `AppModule`, and it belongs to the `generic` subdomain.

## Key elements
- **Default export** (`satisfies AppModule`): the manifest, with these fields:
  - `name: 'site'`.
  - `devBlocks`: a development-only "Who runs this" block. It is built only when `import.meta.env.DEV` is true, so Vite removes it from production builds. It links to the `legal` and `privacy` static-page routes via `staticPageRouteName` and includes a `serverOnly` note about `NODE_LEGAL_*`.
  - `routes`: imported from `./routes`.
  - `locales`: lazy `en` and `it` JSON dictionaries, wrapped with `dictionary`.
  - `slots`: contributes lazy (`defineAsyncComponent`) components to `app-footer` (`FooterOperator.vue`) and `operator-identity` (`OperatorIdentityBlock.vue`).
- **`declare module '@/kernel/slots'` augmentation of `SlotNames`**: registers three slot names this module owns:
  - `privacy-storage`: the cookies-and-storage table. A contribution is one `<tbody>`.
  - `privacy-sections`: the privacy page's red-box checklist. A contribution is one or more `<li>` (`LegalChecklistItem`).
  - `operator-identity`: the page that says who runs the site. `site` fills it with the operator block.

## Relationships
- `./routes` (`src/modules/site/routes.ts`): the route table is imported and passed straight into the manifest as `routes`.
- `scripts/audit/tier-parity/tier-parity.yaml`: this file does not reference it, so no interaction is visible here.
- Other modules reach `site` only through slots. This module declares that it reaches no sibling: the terms page and other modules' storage rows arrive through slots.

## Notes
- Slot names are declared here, not in the kernel, so deleting the `site` folder removes them too.
- The augmentation targets `@/kernel/slots`, because declaration merging only works against the module that declares the interface.
- Every contribution is lazy, so none joins the eager entry chunk.
- `privacy-storage` and `privacy-sections` are declared here, but this manifest does not contribute to them. Other modules do.
- The `devBlocks` text says the module is optional. Until the backend sets `NODE_LEGAL_*`, there is no footer line and the Legal page opens with the red box. A module that sells refuses to start without it.
- Context map: `docs/modules/site.md`.
