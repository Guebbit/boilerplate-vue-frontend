---
source: tests/unit/app/home-page.spec.ts
generated_at: 2026-12-14T08:57:01.519630+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/home-page.spec.ts

## Purpose
Unit tests for `Home.vue` (`src/app/views/Home.vue`), a page that is an empty shell. It renders whatever modules contribute to the `home` slot and, in development only, the development panel after them. The spec checks that behavior, including that the page adds nothing else of its own.

## Key elements
- **`vi.mock('@/app/dev/DevelopmentPanel.vue')`**: replaces the real panel with a stub, `<section data-test="dev-panel">`. The panel's own behavior is tested in `tests/unit/app/development-panel.spec.ts`.
- **`mountHome(slots = {})`**: mounts `Home` with `@vue/test-utils`. It provides the given `Slots` object under `SLOTS_KEY` (from `@/kernel/slots`).
- **`afterEach`**: calls `vi.unstubAllEnvs()` to reset env stubs between tests.
- **Test cases** (`describe('Home')`):
  - With no contributions and `DEV` false, the page renders only `#home-page`, with empty text and no dev panel. It calls `flushPromises()` first, since the panel would load asynchronously.
  - With `DEV` true and a `home` contribution, the children of `#home-page` are `['landing', 'dev-panel']`, in that order. This puts the panel after the contributions.
  - With `DEV` false, a component contributed to `home` renders inside `#home-page`.

## Relationships
This file has no graph neighbors. It imports `Home.vue`, `SLOTS_KEY` and the `Slots` type from `@/kernel/slots`, and mocks the development panel component, but none of these are tracked as dependency-graph links.

## Notes
- The development panel is toggled via `vi.stubEnv('DEV', ...)`.
- The panel is loaded asynchronously, so tests that need to assert on it (or its absence) call `flushPromises()` first. The third test does not, as it only checks the contributed content.
- Contributions are inline component definitions (`{ template: ... }`).
