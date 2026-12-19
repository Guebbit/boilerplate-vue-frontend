---
source: tests/unit/ui/lazy-image.spec.ts
generated_at: 2026-12-19T06:47:36.644678+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lazy-image.spec.ts

## Purpose

Unit tests for the `LazyImage.vue` molecule (`src/ui/molecules/LazyImage.vue`), through which every stored picture in the app is rendered. The file pins behaviors that are invisible until they break, so they are covered here and not left to the visual suite. These are placeholder selection, `alt` text, per-URL failure state, and lazy loading.

## Key elements

- **`beforeAll(() => loadLocale('en'))`**: loads the English dictionary. Without it, `t('image.placeholder-alt')` returns the key itself, and a test comparing the component's output to the key would pass without checking anything.
- **`PLACEHOLDER_ALT`**: read from the English locale JSON (`image['placeholder-alt']`), so the expected wording is not duplicated in the test.
- **`mountImage(props)`**: mounts `LazyImage` with default `alt: 'Photo of Blue Widget'` and the `vuetify` and `i18n` plugins.
- **`mainImage(wrapper)`**: the last `img` in the wrapper, which is the full-image layer under any thumbnail tier.
- **`thumbnailImage(wrapper)`**: finds `[data-test="lazy-image-thumbnail"]`.
- **Test groups**:
  - *Which picture is shown*:
    - A real `src` is resolved against the HTTP client's base URL.
    - `undefined`, `null` and `''` all show the placeholder SVG and set `data-placeholder="true"`.
    - The placeholder appears only after an `error` event, so a slow image is not pre-empted.
    - Changing `src` after a failure clears the failed state, as happens when a `v-for` reuses one instance.
  - *What it announces*:
    - The caller's `alt` is used for a real image.
    - The localized placeholder alt is used when the placeholder shows.
    - An explicit `alt=""` stays empty, placeholder included. The navigation avatar relies on this.
  - *How it loads*:
    - `loading="lazy"` by default and `"eager"` with `eager`.
    - Width and `aspect-ratio` are reserved from `width` and `height`.
    - `max-width: 100%` is always applied.
    - `fill` gives `width: 100%` with no pixel width.
    - `roundedClass` is applied as a class on the root.
    - Only one `img` is rendered when there is no thumbnail.
  - *The thumbnail tier*:
    - `thumbnailSrc` renders a second `img`, also resolved against the API base URL.
    - The thumbnail has `alt=""` and `aria-hidden="true"`.
    - It is independent of `src`, and nothing is derived from `src`.
    - It is removed once the full image fails.

## Relationships

- Tests `LazyImage.vue` and mounts it with the Vuetify plugin from `@/ui/vuetify`.
- Uses `i18n` and `loadLocale` from `@/i18n`.
- Imports `instance` from `@/infrastructure/http/client` and uses its base URL to build the expected image URLs.
- The dependency graph lists no neighbors for this file.

## Notes

- The placeholder asset path (`no-image-placeholder.svg` under `/images/`) is asserted literally.
- `alt=""` marks an image as decorative, and the tests require it to stay empty in every tier.
- The file's header comment calls the lazy-loading attribute check the whole of the component's performance claim.
