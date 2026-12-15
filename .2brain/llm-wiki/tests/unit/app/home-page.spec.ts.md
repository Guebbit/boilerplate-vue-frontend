---
source: tests/unit/app/home-page.spec.ts
generated_at: 2026-12-15T05:28:41.169396+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/home-page.spec.ts

## Purpose
Unit tests for `Home.vue`, the home page. The page is an empty shell. It renders whatever modules contribute to the `home` slot and adds nothing of its own, except the development panel after the contributions when running in development.

## Key elements
- **`vi.mock('@/app/dev/DevelopmentPanel.vue')`**: replaces the real panel with a stub, `<section data-test="dev-panel">`. The panel's own behavior is covered in `tests/unit/app/development-panel.spec.ts`.
- **`mountHome(slots)`**: mounts `Home` with a `Slots` object provided under `SLOTS_KEY`. It defaults to `{}`.
- **`afterEach`**: calls `vi.unstubAllEnvs()` to reset the `DEV` stub between tests.
- **Test: no contributions**: with `DEV` false, `#home-page` exists, its text is empty, and no dev panel is rendered. It awaits `flushPromises()` first, because the panel would load asynchronously.
- **Test: development panel**: with `DEV` true and a `home` contribution, the children of `#home-page` are `['landing', 'dev-panel']` in that order, so the panel comes after the contributions.
- **Test: slot contributions**: with `DEV` false, a component contributed to `home` renders inside `#home-page`.

## Relationships
This file has no graph neighbors. It is a standalone spec and is not linked to other files through the dependency graph. The only other spec it mentions is `tests/unit/app/development-panel.spec.ts`, which it names in a comment as the place where the panel's own contents are tested.

## Notes
- The dev panel is toggled with `vi.stubEnv('DEV', ...)`.
- The tests that check for the panel call `flushPromises()` before asserting, because the panel loads asynchronously.
- Contributions are inline components defined with a `template`, and the tests find them through `data-test` attributes.
