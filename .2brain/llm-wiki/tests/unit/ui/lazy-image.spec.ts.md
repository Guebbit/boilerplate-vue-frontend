---
source: tests/unit/ui/lazy-image.spec.ts
generated_at: 2026-12-14T12:44:17.232428+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lazy-image.spec.ts

## Purpose
Unit tests for the `LazyImage.vue` molecule (`src/ui/molecules/LazyImage.vue`). They pin the component's behaviors that are easy to get wrong without anyone noticing: when the placeholder is chosen, what `alt` text is announced, per-URL reset of the failure state, and lazy loading. Loading the real English dictionary is also part of the setup, so the alt assertions compare real text.

## Key elements
- **`beforeAll(() => loadLocale('en'))`**: loads the i18n dictionary. Without it, the component would render the raw key `image.placeholder-alt`, and a test comparing the two would pass vacuously.
- **`PLACEHOLDER_ALT`**: read from the `image['placeholder-alt']` entry of the English locale JSON, so the wording isn't duplicated in the tests.
- **`mountImage(props)`**: mounts `LazyImage` with the default `alt: 'Photo of Blue Widget'`, using the `vuetify` and `i18n` plugins.
- **`mainImage(wrapper)`**: the last `img` in the wrapper, which is the full-image layer.
- **`thumbnailImage(wrapper)`**: finds `[data-test="lazy-image-thumbnail"]`, the blurred first-paint layer.
- **Test groups**:
  - *which picture is shown*:
    - `src` is resolved against `instance.defaults.baseURL`.
    - `undefined`, `null` and `''` all show the placeholder image (`/images/no-image-placeholder.svg`) and set `data-placeholder="true"`.
    - The placeholder replaces the image only after an `error` event.
    - Changing `src` after a failure clears the placeholder state.
  - *what it announces*:
    - The caller's `alt` is used for real images.
    - The placeholder uses the dictionary text.
    - An explicit `alt=""` stays empty, including on the placeholder.
  - *how it loads*:
    - `loading` is `lazy` by default and `eager` with `eager: true`.
    - `width`/`height` produce an inline `width` and `aspect-ratio`.
    - `max-width: 100%` is always applied.
    - `fill` gives `width: 100%` and no pixel width.
    - `roundedClass` is applied as a class.
    - With no thumbnail there is only one `img`.
  - *thumbnail tier*:
    - `thumbnailSrc` renders a second `img`, resolved against the API origin.
    - The thumbnail has `alt=""` and `aria-hidden="true"`.
    - It is independent of `src`.
    - It is removed when the full image errors.

## Relationships
No graph neighbors. The file depends on these imports:
- the `LazyImage.vue` component under test
- `@/ui/vuetify`
- `@/i18n` (`i18n`, `loadLocale`)
- `@/infrastructure/http/client` (`instance`, for the base URL)
- the English locale JSON, imported as `enMessages`

## Notes
- The thumbnail is never derived from `src`. It appears only when `thumbnailSrc` is passed.
- `alt=""` means decorative. The tests keep it empty even when the placeholder is showing, for example the navigation avatar whose button already carries the accessible name.
- Failure state is tested per URL, not per instance, because a `v-for` reuses one component instance across rows.
