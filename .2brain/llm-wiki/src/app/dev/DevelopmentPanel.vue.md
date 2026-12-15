---
source: src/app/dev/DevelopmentPanel.vue
source_sha256: 9a7fd402cc307dc755c11af72a2f075acb53320c825fd5500c0bfef0d2c89680
context_sha256: 872fa5e80f9cfa9871c7039b093ee09c44c59452890c7bc0ed00a6584aff1878
generated_at: 2026-12-14T09:50:40.634683+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/dev/DevelopmentPanel.vue

## Purpose
The development panel shown on the Home page. It lists what the app does module by module, links to where each feature can be opened, and shows the local services around the app (API, mail, webhook receiver, statistics). `Home.vue` loads it, and the module `devBlocks` data it reads is declared only in development, so production builds carry neither the panel nor its data. It only reads existing state (the registry, the router and the session) and never asks for anything.

## Key elements
- `TEXT`: a constant holding every visible string. It is English and technician-facing, with no locale keys.
- `enabledNames`: a `Set` of `'core'` plus the name of each module in `enabledModules`.
- `ShownLine` (interface): a line as drawn, with `text`, optional `detail`, and either a `route` link or a `note` explaining why there is no link.
- `showLine(owner, line)`: decides how one `AppDevelopmentLine` is drawn, or whether it is drawn at all:
  - `serverOnly` lines get the note "server only, proven by tests".
  - Lines without a route are plain text.
  - Lines are dropped when the owning module (`line.routeOf ?? owner`) is not enabled, or when `router.hasRoute` fails.
  - Otherwise `router.resolve` and `canAccess(meta, { isAuth, can })` decide between a link and a note. The note is "only when signed out" for `meta.access === 'guest'`, and "sign in with more rights" otherwise.
- `blocks` (computed): each enabled module's `devBlocks`, followed by the kernel's `CORE_BLOCK`. Each block's `module` defaults to its owner, and its lines are filtered through `showLine`.
- `apiBase`: `readApiUrl()`, or `location.origin` when no API URL is configured.
- `services` (computed): rows for API (base URL, `/livez`, `/readyz`, `/config`), Mail (`http://localhost:8025`), Webhook receiver (`https://127.0.0.1:3070`) and Statistics. The Statistics row says whether Umami is configured, based on `readUmamiConfig()`.
- `presses` and `pressesLabel`: a counter and its accessible label for the sample pinned button. The counter resets on reload.
- Template: a grid of `v-card` blocks with `data-test` hooks (`dev-block`, `dev-line`, `dev-link`, `dev-note`, `dev-detail`, `dev-service`, `dev-sample`, `dev-sample-press`), the services list, and a sample `AppNavPinnedButton` next to a "Press" button.

## Relationships
- `src/kernel/registry.ts`: provides the `AppDevelopmentLine` type, which describes the lines `showLine` consumes (`text`, `detail()`, `route`, `routeOf`, `serverOnly`). This is a type-only import.

## Notes
- A link follows the menu's rule (`router.hasRoute` and `canAccess`). A refused line therefore shows a reason instead of a link that would bounce.
- Lines whose route is missing or belongs to a disabled module are hidden, not shown with a note.
- `line.detail?.()` runs inside the `blocks` computed, so each detail is a live fact read at render time.
- `apiBase`, `enabledNames` and the Umami config in `services` are read when the component is set up or the computed is evaluated. Only `blocks` reacts to `isAuth`.
- Related documentation is `docs/understand/modules-adding-and-deleting.md`.
