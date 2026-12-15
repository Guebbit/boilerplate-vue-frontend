---
source: tests/unit/ui/lazy-image.spec.ts
generated_at: 2026-12-15T05:41:55.092503+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lazy-image.spec.ts

## Purpose
Vitest unit spec for the `LazyImage.vue` molecule. It pins the behaviors that are invisible until they break: which picture is shown, what `alt` text is announced, how the image loads, and how the optional thumbnail tier behaves. These checks live here instead of in the visual suite.

## Key elements
- **`beforeAll(() => loadLocale('en'))`**: loads the English dictionary. Without it the component would render the raw key `image.placeholder-alt`, and a comparison against that key would pass trivially.
- **`PLACEHOLDER_ALT`**: read from the English locale JSON (`image['placeholder-alt']`) instead of hard-coded.
- **`mountImage(props)`**: mounts `LazyImage` with a default `alt` of `'Photo of Blue Widget'` and the `vuetify` and `i18n` plugins.
- **`mainImage(wrapper)`**: the last `img`, which is the full-image layer.
- **`thumbnailImage(wrapper)`**: finds `[data-test="lazy-image-thumbnail"]`.
- **Test groups**:
  - *which picture is shown*:
    - `src` is resolved against the HTTP client's base URL.
    - `undefined`, `null` and `''` all give the placeholder image (`/images/no-image-placeholder.svg`) and `data-placeholder="true"`.
    - The placeholder appears only after an `error` event.
    - Failure state resets when `src` changes.
  - *what it announces*:
    - The caller's `alt` is used for a real image.
    - The localized placeholder alt is used for the stand-in.
    - An explicit `alt=""` stays empty, placeholder included.
  - *how it loads*:
    - `loading` is `lazy` by default and `eager` with `eager: true`.
    - `width` and `height` set an inline width and `aspect-ratio`.
    - `max-width: 100%` is always applied.
    - `fill` gives `width: 100%` with no pixel width.
    - `roundedClass` is applied as a class.
    - Exactly one `img` is rendered when there is no thumbnail.
  - *the thumbnail tier*:
    - The thumbnail renders alongside the full image, resolved against the API origin.
    - It has `alt=""` and `aria-hidden="true"`.
    - It is independent of `src`: no `thumbnailSrc` means no thumbnail.
    - It is removed once the full image fails.

## Relationships
- The dependency graph lists no neighbors for this file. It is a standalone spec that imports the component under test, the Vuetify and i18n setup, the HTTP client instance (for the expected base URL) and the English locale JSON.

## Notes
- A failed image must not be replaced by the placeholder until the `error` event fires, so a slow image is never pre-empted.
- `alt=""` marks an image as decorative and has to stay empty in every tier. The navigation avatar relies on this because its button already carries the accessible name.
- Failure state is per-URL, not per-instance. This matters when a `v-for` recycles one component across many rows.
- The thumbnail is never derived from `src`. A remote image, or an upload whose digest job hasn't finished, simply has no `thumbnailSrc`.
