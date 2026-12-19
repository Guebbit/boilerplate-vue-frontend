---
source: tests/unit/app/health-banner.spec.ts
generated_at: 2026-12-19T06:33:31.928877+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/health-banner.spec.ts

## Purpose
Unit tests for `AppHealthBanner`, the banner that tells users the API is unreachable. The suite checks that the banner is hidden while the API answers, shown when `useLivenessProbe` reports it down, and hidden again once it recovers. It also checks that the `aria-live` region stays mounted throughout.

## Key elements
- **`AppHealthBannerInLayout`**: a wrapper component that renders `<v-app><app-health-banner /></v-app>`. `VSystemBar` needs an ancestor `VApp`/`VLayout` for layout injection and throws without one. `VApp` is registered explicitly because `createVuetify()` registers no components globally. The app relies on `vite-plugin-vuetify` auto-import instead.
- **`down`**: a shared `ref(false)` that stands in for the probe's "API is down" state. Each test sets it before mounting.
- **`vi.mock('@guebbit/vue-toolkit')`**: replaces `useLivenessProbe` with a stub returning `{ down, check, stop }`. `check` and `stop` are `vi.fn()` mocks.
- **`vi.mock('vue-i18n')`**: keeps the real module but overrides `useI18n` so `t(key)` returns the key. Assertions therefore match raw keys such as `generic.api-unreachable`.
- **`mountBanner()`**: mounts the wrapper with the app's `vuetify` plugin from `@/ui/vuetify`.
- **Tests**:
  - No `[data-test="health-banner"]` element when `down` is false.
  - The banner is present and its text contains `generic.api-unreachable` when `down` is true.
  - The banner disappears after `down` flips from true to false and `$nextTick` resolves.
  - The `[role="status"]` region exists with `aria-live="polite"` even when `down` is false.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are documented. The file's own imports are the component under test (`@/app/components/AppHealthBanner.vue`), the Vuetify plugin instance (`@/ui/vuetify`), and `@guebbit/vue-toolkit`, which is mocked so the toolkit's retry loop is not exercised.

## Notes
- The probe is mocked on purpose. The component owns only the `down` to banner wiring. The toolkit's own tests cover the retry loop.
- `down` is module-level state shared across tests. Each test sets it explicitly, so the tests depend on that and not on isolation.
- The live-region test exists because a region created together with its message is not announced by assistive technology. The region must stay mounted and only its content changes. The component's own docblock gives the full rationale.
