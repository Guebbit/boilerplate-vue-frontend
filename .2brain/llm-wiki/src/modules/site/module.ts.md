---
source: src/modules/site/module.ts
source_sha256: f0f34882e72591ae8eaa35f5c8d6c18d6e5794eb9e0acf5bf39b017eb326530b
context_sha256: 84a73853a1cba1dfccc3541b36330c96cdd8dd4896318e1189ece0fba4f3fe6b
generated_at: 2026-12-15T05:22:18.169367+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/module.ts

## Purpose
App-module manifest for the `site` module, which covers who runs the site (the operator's identity). It is a plain object that satisfies `AppModule`. It registers the module's routes, locales and lazy UI contributions, and it declares the slot names the module owns. The operator's identity comes from `GET /config` (`operator`). It feeds the privacy page, the legal notice, the footer line and the operator block on a sign-in module's Terms page.

## Key elements
- **Default export**: the `AppModule` object with `name: 'site'`.
  - `routes`: imported from `./routes`.
  - `locales`: lazy `en` and `it` dictionaries, loaded from `./locales/*.json` through `dictionary`.
  - `slots`: two lazy contributions made with `defineAsyncComponent`.
    - `'app-footer'` gets `FooterOperator.vue`.
    - `'operator-identity'` gets `OperatorIdentityBlock.vue`.
  - `devBlocks`: a "Who runs this" entry that points to `docs/modules/site.md`. It is only built when `import.meta.env.DEV` is true and is `undefined` otherwise. Its lines link to the `legal` and `privacy` static-page routes through `staticPageRouteName`. Two more lines are plain text, and one of them is marked `serverOnly`.
- **`declare module '@/kernel/slots'` augmentation**: adds three keys to `SlotNames`. Each key takes no payload (`true`).
  - `'privacy-storage'`: the cookies-and-storage table. A contribution is one `<tbody>` of rows.
  - `'privacy-sections'`: the checklist in the red box on the privacy page. A contribution is one or more `<li>` elements (`LegalChecklistItem`).
  - `'operator-identity'`: the page that says who runs the site. `site` fills it with the operator block.

## Relationships
- `./routes` (`src/modules/site/routes.ts`) supplies the `routes` field. It is the only graph neighbor.
- The module reaches no sibling module directly. Other modules supply the terms page and their own storage rows through the slots declared here.

## Notes
- The slot names live in this file, not in the kernel, so deleting the module folder removes them too. The `SlotNames` augmentation has to target the kernel's own interface, because declaration merging only works against the exact interface it declares.
- Every contribution is lazy, so none of them joins the eager entry chunk.
- `devBlocks` is folded away in production builds, because Vite replaces `import.meta.env.DEV` with `false`.
- The dev text says the operator block is optional. Until the backend sets `NODE_LEGAL_*`, there is no footer line and the Legal page opens with the red box. A module that sells refuses to start without it.
- Subdomain: `generic`. The context map is `docs/modules/site.md`.
