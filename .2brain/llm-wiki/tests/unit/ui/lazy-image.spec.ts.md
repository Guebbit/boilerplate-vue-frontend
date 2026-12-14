---
source: tests/unit/ui/lazy-image.spec.ts
generated_at: 2026-12-14T09:28:03.605107+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lazy-image.spec.ts

## Purpose
Vitest unit spec for `LazyImage.vue` (`src/ui/molecules/LazyImage.vue`, imported as `@/ui/molecules/LazyImage.vue`), the component through which stored pictures are rendered. It pins the behaviors that are easy to break silently and that a visual suite would miss: placeholder selection, `alt` text accuracy, per-URL failure reset, and lazy loading.

## Key elements
- `beforeAll(() => loadLocale('en'))`: loads the English dictionary. Without it, `t('image.placeholder-alt')` returns the key itself and a comparison against it would pass vacuously.
- `PLACEHOLDER_ALT`: read from the English locale JSON (`image['placeholder-alt']`) rather than duplicated.
- `mountImage(props)`: mounts `LazyImage` with a default `alt` of `'Photo of Blue Widget'`, using the `vuetify` and `i18n` plugins.
- `mainImage(wrapper)`: the last `img` in the wrapper, which is the full-image layer under any thumbnail tier.
- `thumbnailImage(wrapper)`: finds `[data-test="lazy-image-thumbnail"]`, the blurred first-paint layer.
- Test groups:
  - **Which picture is shown**
    - A real `src` is resolved against `instance.defaults.baseURL`.
    - `undefined`, `null` and `''` all show the placeholder SVG (`/images/no-image-placeholder.svg`) and set `data-placeholder="true"`.
    - The placeholder appears only after the `error` event fires.
    - Changing `src` after a failure clears the failed state.
  - **What it announces**
    - The caller's `alt` is used for real images.
    - The placeholder's localized alt is used when a stand-in is shown.
    - An explicit `alt=""` stays empty even on the placeholder.
  - **How it loads**
    - `loading` is `lazy` by default and `eager` with the `eager` prop.
    - `width`/`height` reserve space via `width: Npx` and `aspect-ratio: W / H`.
    - `max-width: 100%` is always applied.
    - `fill` gives `width: 100%` and no pixel width.
    - `roundedClass` is applied as a class.
    - With no thumbnail, only one `img` is rendered.
  - **The thumbnail tier**
    - `thumbnailSrc` renders a second `img`, resolved against the API origin.
    - The thumbnail is decorative (`alt=""`, `aria-hidden="true"`).
    - It is independent of `src`.
    - It is removed once the full image errors.

## Relationships
- This file has no dependency-graph neighbors.
- It tests `LazyImage.vue` directly, mounting it with the `vuetify` and `i18n` plugins.
- It imports the HTTP `instance` from `@/infrastructure/http/client` for its `baseURL`, to build expected image URLs.

## Notes
- `alt=""` means decorative (for example, the navigation account avatar) and must stay empty in every tier, including the placeholder.
- The failure state is per-URL, not per-instance, because `v-for` rows recycle one component across many records.
- `thumbnailSrc` is never derived from `src`. A remote image, or an upload whose digest job has not finished, simply has no thumbnail.
