---
source: src/ui/molecules/LazyImage.vue
source_sha256: e15c41bd1f8a52de5575c0ea05b9480151df499fad45ec6cbe8d227d467aefb2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:29:54.931520+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/LazyImage.vue

## Purpose
A Vue single-file component that renders one record's picture in three tiers: a blurred thumbnail first, the full image lazily loaded on top, and a bundled placeholder icon when there is no image. It centralizes four concerns that each call site would otherwise handle separately: resolving API paths against the API host, showing a stand-in for missing images, deferring offscreen fetches, and reserving the box size up front so rows don't jump on load.

## Key elements
- **Props**:
  - `src` and `thumbnailSrc` are the record's `imageUrl` and `thumbnailUrl`, passed exactly as the API returned them. The component resolves them.
  - `alt` is required.
  - `width` and `height` default to 96. They set the reserved box and its aspect ratio.
  - `eager` switches `loading` from `lazy` to `eager`, for above-the-fold images.
  - `fill` stretches the box to 100% of the container width.
  - `roundedClass` is a Tailwind class and defaults to `rounded-md`. Use `rounded-full` for an avatar.
- **`failed` / `loaded` refs**: `failed` is set on the full image's `@error`. `loaded` is set on its `@load`.
- **`watch(() => src)`**: resets `failed` and `loaded` when `src` changes, so a recycled component instance doesn't keep showing the placeholder after one broken image.
- **`fullSource`**: `resolveImageUrl(src)`, or `undefined` once `failed`.
- **`thumbnailSource`**: `resolveImageUrl(thumbnailSrc)`, or `undefined` once `failed`.
- **`isPlaceholder`**: true when `fullSource` is `undefined`.
- **`displayedSource`**: `fullSource`, falling back to `placeholderImageUrl()`.
- **`boxStyle`**: sets `aspectRatio` to `width / height`. Without `fill` it also sets `width` in px with `maxWidth: 100%`. With `fill` the width is `100%`.
- **Template**:
  - A wrapper `div` with `data-test="lazy-image"`. It gets `data-placeholder="true"` when showing the placeholder.
  - An optional thumbnail `img`, with `alt=""`, `aria-hidden`, `blur-sm` and `scale-105`.
  - The main `img`, which uses `loading` and `decoding="async"`. It fades in with an opacity transition, and starts at `opacity-0` while a thumbnail exists and the full image hasn't loaded.

## Relationships
No graph neighbors are listed, so no file-level interactions are documented. The component is self-contained and has no recorded dependents.

## Notes
- **Alt text**: when the placeholder is showing, the alt is replaced with a translated placeholder string. An empty `alt=""` is never overridden, because it marks a decorative image, such as the navigation account avatar.
- **Thumbnail lifetime**: the thumbnail stays mounted after the full image loads. Unmounting it would leave a 300ms empty box while the full image fades in.
- **Failure handling**: `failed` hides both tiers, so a failed full image falls back to the placeholder with no thumbnail.
- **Placeholder rendering**: it is absolutely centered, capped at `max-h-24` and `max-w-24` (6rem), and uses `object-contain`. Real images use `object-cover`.
- **Lazy loading**: it uses native `loading="lazy"` rather than an `IntersectionObserver`, so the browser's own heuristics decide when to fetch.
- **Independent thumbnail field**: `thumbnailSrc` is not derived from `src`. A record without a thumbnail simply omits it, and the component then behaves as a plain lazy image.
- **Prop defaults**: `eager` deliberately has no default, because Vue already casts an absent boolean prop to `false`.
