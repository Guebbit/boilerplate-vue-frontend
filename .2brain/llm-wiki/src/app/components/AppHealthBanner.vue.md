---
source: src/app/components/AppHealthBanner.vue
source_sha256: 50c4bd7f66474c6fff38efbd4cd46bb91a2283e239833a6602179c180b6ab7cc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:48:36.923072+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppHealthBanner.vue

## Purpose
A thin presentational banner that probes the API's liveness endpoint and shows a warning bar when the API is unreachable. It is deliberately framed as "degraded", not "broken", since the app can still render without a backend (bundled dictionaries, cached pages).

## Key elements
- **`useLivenessProbe(() => getHealth())`** (from `@guebbit/vue-toolkit`): returns the reactive `down` flag, which is true when the API has stopped answering the health probe.
- **`getHealth`** (from `@api`): the call that hits `GET /`. This component is documented as the only caller of that endpoint in the app.
- **`useI18n` / `t('generic.api-unreachable')`**: supplies the banner message.
- **Template**:
  - A persistent `<div role="status" aria-live="polite" aria-atomic="true">` wrapper.
  - Inside it, a `<v-system-bar>` (`color="warning"`, `data-test="health-banner"`) rendered with `v-if="down"`. It contains a decorative `CloudOff` icon from `lucide-vue-next` (`aria-hidden`) and the message text.

## Relationships
No graph neighbors. The file's only dependencies are external or aliased imports: `vue-i18n`, `lucide-vue-next`, `@guebbit/vue-toolkit` and `@api`. `v-system-bar` is used as a globally or auto-registered Vuetify component, since it isn't imported here.

## Notes
- **Live region stays mounted.** Only the content inside the wrapper comes and goes. A region created together with its message is not announced, because assistive technology only reports changes in regions it already knew about.
- **Lint exception.** The `@api` import deliberately disables `@typescript-eslint/no-restricted-imports`. This breaks the "components wire, they don't call the API" rule. The code comment's reasoning is that a separate composable or store would be an extra file wrapping a single line.
- **Test hook.** Use `data-test="health-banner"` to target the banner in tests.
