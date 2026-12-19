---
source: tests/unit/app/home-page.spec.ts
generated_at: 2026-12-19T04:37:50.917779+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/home-page.spec.ts

## Purpose
Unit tests for `Home.vue`, which is an empty shell. It renders whatever modules contribute to the `home` slot. In development it also renders the development panel after those contributions.

## Key elements
- `vi.mock` of the `DevelopmentPanel.vue` module: replaces the panel with a stub `<section data-test="dev-panel">`. The panel's own behavior is tested in `tests/unit/app/development-panel.spec.ts`.
- `afterEach`: calls `vi.unstubAllEnvs()` so `DEV` stubs don't leak between tests.
- `mountHome(slots = {})`: mounts `Home` and provides the slots object under `SLOTS_KEY` (from `@/kernel/slots`).
- Tests in `describe('Home')`:
  - **No contributions, `DEV` false**: `#home-page` exists and has empty text, and there is no dev panel. The test calls `flushPromises()` first, because the panel would load asynchronously.
  - **`DEV` true with a `home` contribution**: the children of `#home-page` are `['landing', 'dev-panel']`, in that order (panel after contributions).
  - **`DEV` false with a `home` contribution**: the contributed `<p data-test="landing">` renders inside `#home-page`.

## Relationships
- No graph neighbors. The file imports `Home.vue` (under `@/app/views/`) as the component under test, and uses `SLOTS_KEY` and the `Slots` type from `@/kernel/slots` to inject contributions through Vue's `provide`.
- It mocks the `DevelopmentPanel.vue` module (under `@/app/dev/`).

## Notes
- The dev panel is toggled with `vi.stubEnv('DEV', ...)`.
- The panel is loaded asynchronously, so tests that assert on it, or on its absence, must `await flushPromises()`.
- Contributions are inline component definitions with a `template` string, for example `{ template: '<p data-test="landing">landing</p>' }`.
