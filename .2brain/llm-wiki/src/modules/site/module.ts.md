---
source: src/modules/site/module.ts
source_sha256: f0f34882e72591ae8eaa35f5c8d6c18d6e5794eb9e0acf5bf39b017eb326530b
context_sha256: 84a73853a1cba1dfccc3541b36330c96cdd8dd4896318e1189ece0fba4f3fe6b
generated_at: 2026-12-14T11:09:43.957752+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/module.ts

## Purpose
App-module manifest for the `site` module ("who runs the site"). It is a plain object satisfying `AppModule` that registers the operator's identity (from `GET /config`, `operator`) and the pages that need it: the privacy page, the legal notice, the footer line, and the operator block on a sign-in module's Terms page. It also declares the slot names the module owns, so deleting the folder removes them. Its subdomain is `generic`.

## Key elements
- **Default export** (`satisfies AppModule`), with these fields:
  - `name: 'site'`.
  - `devBlocks`: dev-only documentation block, "Who runs this". It is set only when `import.meta.env.DEV` is true and is `undefined` otherwise. Vite folds the check to false in a build, so no text reaches production. It links to `docs/modules/site.md` and to the `legal` and `privacy` static-page routes via `staticPageRouteName`. One line is marked `serverOnly`.
  - `routes`: imported from `./routes`.
  - `locales`: lazy `en` and `it` dictionaries loaded from `./locales/*.json` and wrapped with `dictionary`.
  - `slots`: async components that fill two slots:
    - `app-footer` gets `FooterOperator.vue`.
    - `operator-identity` gets `OperatorIdentityBlock.vue`.
- **`declare module '@/kernel/slots'` augmentation** of `SlotNames` with three slot names owned by this module:
  - `privacy-storage`: the cookies-and-storage table. A contribution is one `<tbody>` of rows for the cookies and storage keys its own module leaves behind.
  - `privacy-sections`: the checklist in the red box on the privacy page. A contribution is one or more `<li>` elements (a `LegalChecklistItem` each).
  - `operator-identity`: the page that says who runs the site. `site` fills it with the operator block.
  - None of the three receives any props.

## Relationships
- `./routes` (`src/modules/site/routes.ts`): its default export is passed as the module's `routes`.
- Other modules contribute to `privacy-storage`, `privacy-sections` and `operator-identity` through slots. `site` does not reach into sibling modules.

## Notes
- Every contribution is lazy (`defineAsyncComponent` and dynamic `import()`), so none joins the eager entry chunk.
- The slot names are declared here rather than in the kernel. The augmentation must target the exact `SlotNames` interface declared in `@/kernel/slots`, because declaration merging only works against that interface.
- The operator config is optional for this module. Until the backend sets `NODE_LEGAL_*`, there is no footer line and the Legal page opens with the red box. A module that sells refuses to start without it (per the dev-block text).
- Context map: `docs/modules/site.md`.
