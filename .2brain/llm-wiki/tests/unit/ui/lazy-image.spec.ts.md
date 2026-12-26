---
source: tests/unit/ui/lazy-image.spec.ts
source_sha256: 0e1ec57f740f2369e142307a848f3bad3a941232f13efa1adb57d3506fa84a17
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:02:02.800266+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lazy-image.spec.ts

## Purpose
Unit tests for the `LazyImage.vue` molecule, which every stored picture in the app goes through. The tests pin behaviors that are easy to get wrong without anyone noticing: which picture is shown, what `alt` text is announced, how the image loads, and the optional thumbnail tier. They sit in the unit suite so these checks don't have to wait for the visual suite.

## Key elements
- **`beforeAll(() => loadLocale('en'))`**: loads the English dictionary. Without it, `t('image.placeholder-alt')` returns the key, and a test comparing the component's output to the key would pass without proving anything.
- **`PLACEHOLDER_ALT`**: read from the imported English locale JSON (`image['placeholder-alt']`) rather than hard-coded.
- **`mountImage(props)`**: mounts `LazyImage` with the default `alt: 'Photo of Blue Widget'`, using the Vuetify and i18n plugins.
- **`mainImage(wrapper)`**: the last `img` in the wrapper, which is the full-image layer.
- **`thumbnailImage(wrapper)`**: finds `[data-test="lazy-image-thumbnail"]`.
- **Test groups:**
  - *Which picture is shown*:
    - `src` is resolved against the HTTP client's configured base URL.
    - `undefined`, `null` and `''` all give the placeholder image (`/images/no-image-placeholder.svg`) and `data-placeholder="true"`.
    - The placeholder replaces the image only after an `error` event.
    - Changing `src` after a failure clears the failed state, which matters when a `v-for` reuses one component instance.
  - *What it announces*:
    - The caller's `alt` is used for a real image.
    - The placeholder dictionary text is used when the placeholder is shown.
    - `alt=""` stays empty even over the placeholder.
  - *How it loads*:
    - `loading="lazy"` is the default, and `eager` gives `loading="eager"`.
    - `width` and `height` produce an inline width and `aspect-ratio`.
    - `max-width: 100%` is always applied.
    - `fill` gives `width: 100%` with no pixel width but keeps the aspect ratio.
    - `roundedClass` is applied as a class.
  - *The thumbnail tier*:
    - `thumbnailSrc` renders a second `img`, resolved against the API origin.
    - That image has `alt=""` and `aria-hidden="true"`.
    - It is independent of `src`, so with no `thumbnailSrc` there is no thumbnail.
    - It is removed when the full image fails.

## Relationships
The dependency graph lists no neighbors for this file. It is a standalone spec that imports the component under test and a few supporting modules (Vuetify setup, i18n, the HTTP client, and the English locale JSON), but none of these are recorded as graph neighbors.

## Notes
- The thumbnail is always decorative (`alt=""`, `aria-hidden`) and is never derived from `src`. Its absence is a valid state.
- An explicit empty `alt` means "decorative" and must stay empty in every tier. The navigation avatar relies on this.
- Some tests omit `width` and `height` and some pass them. The tests don't depend on any default size.
