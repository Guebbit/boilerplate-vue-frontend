---
source: tests/unit/app/health-banner.spec.ts
source_sha256: aeb900c4483cfbebbb052ace4eba3539ee326ca68a0373db4414c4a61b7ae97d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:50:12.371412+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/health-banner.spec.ts

## Purpose
Unit tests for `AppHealthBanner`, the banner shown when the API is unreachable. The suite verifies the wiring from the liveness probe's `down` state to the banner: hidden while the API answers, shown when the probe reports it down, and hidden again after recovery. It also checks the accessibility live region.

## Key elements
- **`AppHealthBannerInLayout`**: a wrapper component that renders `<v-app><app-health-banner /></v-app>`. `VSystemBar` needs an ancestor `VApp`/`VLayout` for its layout injection and throws without one. `VApp` is registered explicitly because `createVuetify()` registers no components globally.
- **`down`**: a module-level `ref(false)` that stands in for the probe's down state. Tests set it directly.
- **`vi.mock('@guebbit/vue-toolkit')`**: replaces `useLivenessProbe` with a stub that returns `{ down, check, stop }`, where `check` and `stop` are `vi.fn()`.
- **`vi.mock('vue-i18n')`**: keeps the real module but overrides `useI18n` so `t(key)` returns the key itself.
- **`mountBanner()`**: mounts the wrapper with the app's `vuetify` plugin from `@/ui/vuetify`.
- **Tests**:
  - Nothing renders at `[data-test="health-banner"]` while `down` is false.
  - The banner exists and its text contains `generic.api-unreachable` when `down` is true.
  - After mounting with `down` true, setting it to false and awaiting `$nextTick` hides the banner.
  - The `[role="status"]` element stays mounted when `down` is false, with `aria-live="polite"`.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are documented. The file itself imports the Vuetify instance from `@/ui/vuetify` and mocks `@guebbit/vue-toolkit` and `vue-i18n`.

## Notes
- The probe is mocked on purpose. The component owns only the `down`-to-banner wiring. The toolkit's retry loop is covered by that package's own tests.
- The mocked `down` ref is shared across tests, and each test sets it explicitly before mounting.
- The live-region test depends on the component keeping the `aria-live` element mounted and swapping only its content. The test comment says a region created together with its message isn't announced by assistive technology, and refers to the component's own docblock for the reasoning.
- Translated strings are asserted by key (`generic.api-unreachable`) because `t` is stubbed.
