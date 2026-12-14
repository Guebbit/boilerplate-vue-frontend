---
source: tests/unit/app/health-banner.spec.ts
source_sha256: aeb900c4483cfbebbb052ace4eba3539ee326ca68a0373db4414c4a61b7ae97d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:56:52.170162+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/health-banner.spec.ts

## Purpose
Unit tests for `AppHealthBanner`, the banner that stays hidden while the API answers, appears when `useLivenessProbe` reports it down, and disappears again once it recovers. The tests cover the `down` -> banner wiring only, not the toolkit's own retry loop.

## Key elements
- `AppHealthBannerInLayout`: a wrapper component that renders `<v-app><app-health-banner /></v-app>`. Vuetify's `VSystemBar` injects its layout position from an ancestor `VApp` and throws without one. `VApp` is registered explicitly because `createVuetify()` registers no components globally. The app relies on `vite-plugin-vuetify` per-SFC auto-import, which an inline template can't use.
- `down`: a shared `ref(false)` that stands in for the mocked probe's "API is down" state. Tests set it directly.
- `vi.mock('@guebbit/vue-toolkit')`: replaces `useLivenessProbe` with a stub returning `{ down, check, stop }`. `check` and `stop` are `vi.fn()`.
- `vi.mock('vue-i18n')`: keeps the real module but overrides `useI18n` so `t(key)` returns the key. Assertions therefore match raw keys such as `generic.api-unreachable`.
- `mountBanner()`: mounts the wrapper with the app's `vuetify` instance from `@/ui/vuetify`.
- Test cases:
  - Nothing renders (`[data-test="health-banner"]` absent) while `down` is false.
  - The banner exists and its text contains `generic.api-unreachable` when `down` is true.
  - After mounting with `down` true, setting it to false and awaiting `$nextTick` removes the banner.
  - The `[role="status"]` region stays mounted with `aria-live="polite"` even when `down` is false.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are documented. The file's imports show it tests the `AppHealthBanner` component and uses the app's Vuetify instance. It also mocks `@guebbit/vue-toolkit` and `vue-i18n`.

## Notes
- `down` is module-level state shared across tests. Each test sets it explicitly before mounting, so tests rely on that rather than on any reset.
- The live-region test reflects the component's design: the `aria-live` container is always mounted and only its content toggles. The test comment says a region created together with its message is not announced by assistive technology.
- The recovery test is written as a `Promise` chain rather than `async/await`.
