---
source: tests/unit/ui/lazy-image.spec.ts
generated_at: 2026-12-19T04:48:56.137307+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lazy-image.spec.ts

## Purpose
Unit tests for the `LazyImage.vue` molecule (`src/ui/molecules/LazyImage.vue`), which every stored picture in the app goes through. The file pins down behaviors that are invisible until they break: when the placeholder is shown, what `alt` text is announced, and how failure state resets. It also asserts the lazy-loading attribute. These are tested here rather than left to the visual suite.

## Key elements
- **`beforeAll(() => loadLocale('en'))`**: loads the English dictionary. Without it, `t('image.placeholder-alt')` returns the key itself, and a test comparing the component output to the key would pass while proving nothing.
- **`PLACEHOLDER_ALT`**: the expected placeholder alt text, read from the English locale JSON (`image['placeholder-alt']`) instead of hard-coded.
- **`mountImage(props)`**: mounts `LazyImage` with Vuetify and i18n plugins and a default `alt` of `'Photo of Blue Widget'`.
- **`mainImage(wrapper)`**: the last `img` in the wrapper, which is the full-image layer.
- **`thumbnailImage(wrapper)`**: finds `[data-test="lazy-image-thumbnail"]`, the blurred first-paint layer.

Test groups:
- **Which picture is shown**
  - A `src` is resolved against the HTTP client's base URL.
  - `undefined`, `null` and `''` all show the no-image placeholder SVG (`/images/no-image-placeholder.svg`) and set `data-placeholder="true"`.
  - The placeholder appears only after an `error` event, so a slow image is not pre-empted.
  - Changing `src` after a failure clears the failed state, which matters for `v-for` rows that reuse one component instance.
- **What it announces**
  - The caller's `alt` is used for a real image.
  - The placeholder alt from the dictionary is used when a stand-in is shown.
  - An explicit `alt=""` stays empty, placeholder included (the navigation avatar case).
- **How it loads**
  - The default is `loading="lazy"`, and `eager` gives `loading="eager"`.
  - `width` and `height` reserve space through an inline `width` and `aspect-ratio`.
  - `max-width: 100%` is always set.
  - `fill` gives `width: 100%` and no pixel width.
  - `roundedClass` is applied as a class.
  - With no thumbnail, only one `img` is rendered.
- **The thumbnail tier**
  - `thumbnailSrc` renders a second `img` resolved against the API origin.
  - The thumbnail has `alt=""` and `aria-hidden="true"`.
  - It is independent of `src`: nothing derives one from the other.
  - It is removed once the full image errors.

## Relationships
The file has no graph neighbors, so there are no recorded dependency-graph interactions. It imports the component under test, the Vuetify plugin, the i18n setup (`i18n`, `loadLocale`) and the HTTP client, whose base URL is used to build the expected image URLs.

## Notes
- The tests use no mocks, only the real plugins and the real English dictionary.
- Failure is simulated by triggering `error` on the main image.
- The `alt=""` case means "decorative" and must stay decorative in the placeholder tier too.
