---
source: src/app/dev/DevelopmentPanel.vue
source_sha256: 9a7fd402cc307dc755c11af72a2f075acb53320c825fd5500c0bfef0d2c89680
context_sha256: 872fa5e80f9cfa9871c7039b093ee09c44c59452890c7bc0ed00a6584aff1878
generated_at: 2026-12-14T08:02:45.895532+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/dev/DevelopmentPanel.vue

## Purpose
The development panel shown on the Home page. It lists what the app does module by module, where to open each feature, and the local services around the app (API, mail, webhook receiver, statistics). It is loaded by `Home.vue` in development only, so production builds include neither this component nor the modules' `devBlocks` data. It only reads state the app already holds (registry, router, session) and asks for nothing.

## Key elements
- `TEXT`: constant holding every visible string. The strings are English, technician-facing, and not localized.
- `enabledNames`: a `Set` of `'core'` plus the names in `enabledModules`.
- `showLine(owner, line)`: decides how one `AppDevelopmentLine` is drawn. Returns a `ShownLine` (`text`, `detail`, `route`, `note`) or `undefined` to hide the line.
  - A `serverOnly` line gets the note "server only, proven by tests".
  - A line with no `route` is plain text.
  - A line is hidden when the module owning its route (`routeOf ?? owner`) is not enabled, or when `router.hasRoute` is false.
  - Otherwise the route is resolved and checked with `canAccess(meta, { isAuth, can })`. If allowed, the line gets a link. If refused, it gets a note: "only when signed out" for `meta.access === 'guest'`, otherwise "sign in with more rights".
  - `line.detail?.()` is called at render time to get a live fact.
- `blocks` (computed): one block per enabled module's `devBlocks`, followed by the kernel's `CORE_BLOCK` (owner `core`). Each block's `module` defaults to its owner, and its `lines` go through `showLine`.
- `services` (computed): rows for API (`/livez`, `/readyz`, `/config` under `apiBase`), Mail (`http://localhost:8025`), Webhook receiver (`https://127.0.0.1:3070`) and Statistics (whether Umami is configured).
- `apiBase`: `readApiUrl()` or `location.origin` when no API URL is configured. It is computed once, at setup.
- `presses` / `pressesLabel`: counter state for a sample `AppNavPinnedButton` badge. It resets on reload.
- The template renders one `v-card` per block, then the services list, then the sample pinned button with a "Press" `v-btn`. `data-test` attributes mark the elements (`dev-panel`, `dev-block`, `dev-line`, `dev-link`, `dev-note`, `dev-service`, `dev-sample`, and others).

## Relationships
- `src/kernel/registry.ts`: supplies the `AppDevelopmentLine` type (`text`, `detail`, `route`, `routeOf`, `serverOnly`) that `showLine` consumes. The module definitions that `@/modules` exports carry the `devBlocks` this panel renders.

## Notes
- Link visibility follows the same rule as the menu (`router.hasRoute` plus `canAccess`), so a refused line explains why instead of redirecting.
- The `blocks` computed depends on `isAuth` and the session, so links and notes update when the visitor's standing changes.
- Lines whose route belongs to a disabled module are dropped, not shown as refused.
- The module docs are referenced in `docs/understand/modules-adding-and-deleting.md`.
