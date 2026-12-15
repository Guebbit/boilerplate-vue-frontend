---
source: tests/unit/app/health-banner.spec.ts
generated_at: 2026-12-14T12:10:42.836012+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/health-banner.spec.ts

## Purpose
Unit tests for `AppHealthBanner`, the banner that tells users the API is unreachable. They check that the banner is hidden while the API answers, appears when the liveness probe reports it down, and disappears when the probe recovers. They also check that the `aria-live` region stays mounted at all times.

## Key elements
- **`AppHealthBannerInLayout`**: a wrapper component that renders `<app-health-banner />` inside a `VApp`. `VSystemBar` needs a layout ancestor and throws without one. `VApp` is registered explicitly because `createVuetify()` here registers no components globally. The app relies on `vite-plugin-vuetify` auto-import instead.
- **`down`**: a shared `ref(false)` that stands in for the probe's down state. Each test sets it before mounting.
- **`vi.mock('@guebbit/vue-toolkit')`**: replaces `useLivenessProbe` with a stub that returns `{ down, check, stop }`. `check` and `stop` are `vi.fn()` mocks.
- **`vi.mock('vue-i18n')`**: keeps the real module but overrides `useI18n` so `t(key)` returns the key itself.
- **`mountBanner()`**: mounts the wrapper with the `@/ui/vuetify` plugin.
- **Test cases**:
  - Nothing renders (`[data-test="health-banner"]`) when `down` is false.
  - The banner renders and its text contains `generic.api-unreachable` when `down` is true.
  - The banner disappears after `down` flips from true to false and `$nextTick` resolves.
  - The `[role="status"]` element exists with `aria-live="polite"` even when `down` is false.

## Relationships
This file has no graph neighbors, so it has no tracked dependency-graph interactions. It imports `@/app/components/AppHealthBanner.vue` (the component under test), `@/ui/vuetify`, `@guebbit/vue-toolkit` (mocked) and `vue-i18n` (partially mocked) directly, but none of these are listed as graph neighbors.

## Notes
- The retry loop inside `useLivenessProbe` is deliberately not tested here. The mock means this suite covers only the `down` to banner wiring. The toolkit's own tests cover the loop.
- Because `down` is module-level shared state, each test must set it explicitly. The tests do this, and none resets it afterwards.
- The live region stays mounted and only its content changes. The test comment explains that a region created together with its message is never announced by assistive technology. It points to the component's own docblock for details.
- The recovery test wraps its body in `Promise.resolve().then(...)` and returns the promise instead of using `async`/`await`.
