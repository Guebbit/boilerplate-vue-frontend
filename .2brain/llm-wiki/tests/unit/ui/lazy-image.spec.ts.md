---
source: tests/unit/ui/lazy-image.spec.ts
source_sha256: 0e1ec57f740f2369e142307a848f3bad3a941232f13efa1adb57d3506fa84a17
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:33:27.708083+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lazy-image.spec.ts

## Purpose
Unit tests for the `LazyImage.vue` molecule, which every stored picture in the app goes through. The suite pins behaviors that are easy to break without noticing: which picture is shown (real image or placeholder), what `alt` text is announced, how the image loads, and how the optional blurred thumbnail tier behaves. They are tested here rather than left to the visual suite.

## Key elements
- **`mountImage(props)`**: mounts `LazyImage` with Vuetify and i18n plugins. The default `alt` is `'Photo of Blue Widget'`.
- **`mainImage(wrapper)`**: the last `img` in the wrapper. This is the full-image layer, and it is always last even when a thumbnail is present.
- **`thumbnailImage(wrapper)`**: finds `[data-test="lazy-image-thumbnail"]`. It is absent from the DOM when there is no thumbnail.
- **`PLACEHOLDER_ALT`**: read from the English locale JSON (`image['placeholder-alt']`) instead of being hard-coded.
- **`beforeAll(() => loadLocale('en'))`**: loads the dictionary.
- **Test groups:**
  - *Which picture is shown*
    - Resolves `src` against the API base URL.
    - Shows the placeholder SVG (`/images/no-image-placeholder.svg`) for `undefined`, `null` and `''`. The root element gets `data-placeholder="true"`.
    - Falls back to the placeholder only after an `error` event.
    - Resets the failure state when `src` changes.
  - *What it announces*
    - Uses the caller's `alt` for a real image.
    - Uses the placeholder alt when a placeholder is shown.
    - Keeps `alt=""` empty even on the placeholder.
  - *How it loads*
    - `loading="lazy"` by default, and `eager` when `eager: true`.
    - Width and `aspect-ratio` are reserved in the style, for example `aspect-ratio: 56 / 72`.
    - `max-width: 100%` is always applied.
    - `fill` gives `width: 100%` and no pixel width.
    - `roundedClass` is applied as a class on the root.
  - *Thumbnail tier*
    - The thumbnail is resolved against the API origin and rendered alongside the full image (two `img` elements).
    - It is decorative, with `alt=""` and `aria-hidden="true"`.
    - It is independent of `src`: no `thumbnailSrc` means no thumbnail.
    - It is dropped once the full image fails.

## Relationships
- The dependency graph lists no neighbors for this file.
- Imports the component under test, the Vuetify and i18n plugins, the HTTP client, and the English locale JSON, but none of these appear as graph neighbors.

## Notes
- **Loading the locale matters.** Without it, `t('image.placeholder-alt')` returns the key itself, and the component and the assertion would both show the key and agree. The test also asserts that `PLACEHOLDER_ALT` is not the raw key.
- **`alt=""` means decorative.** It must stay empty in every tier. The navigation avatar relies on this because its button already carries the accessible name.
- **Failure state is per-URL.** A `v-for` reuses one component instance across many rows, so a changed `src` must clear an earlier failure.
- The thumbnail is never derived from `src`. It appears only when `thumbnailSrc` is provided.
