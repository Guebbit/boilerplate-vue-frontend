---
source: src/ui/molecules/LazyImage.vue
source_sha256: e15c41bd1f8a52de5575c0ea05b9480151df499fad45ec6cbe8d227d467aefb2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:32:37.453792+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/LazyImage.vue

## Purpose
A Vue single-file component that renders one record's picture in three tiers: a blurred thumbnail first, the full image lazily on top of it, and a bundled placeholder icon when there is no usable image. It replaces a bare `<img>` so every caller gets the same four behaviors. It resolves API paths against the API host, shows a stand-in for missing images, loads below-the-fold images lazily, and reserves the box up front so the layout doesn't jump.

## Key elements
- **Props** (destructured from `defineProps`):
  - `src`: the record's `imageUrl`, unresolved.
  - `thumbnailSrc`: the record's `thumbnailUrl`, unresolved.
  - `alt`: required.
  - `width` and `height`: default 96 each.
  - `eager`: no default; Vue casts an absent boolean to `false`.
  - `fill`
  - `roundedClass`: default `rounded-md`.
- **`failed` / `loaded` refs**: `failed` is set on the full image's `@error`. `loaded` is set on its `@load`.
- **`watch(() => src)`**: resets `failed` and `loaded` when `src` changes, so a recycled component instance doesn't keep showing the placeholder after one broken image.
- **`fullSource` / `thumbnailSource`**: `resolveImageUrl(...)` of the respective prop, or `undefined` once `failed`.
- **`isPlaceholder`**: true when `fullSource` is `undefined`.
- **`displayedSource`**: `fullSource`, or `placeholderImageUrl()` as a fallback.
- **`boxStyle`**: sets `aspectRatio` from `width` / `height`. In fill mode, `width: 100%`. Otherwise `width` in px with `maxWidth: 100%`.
- **Template**:
  - A wrapper `div` with `data-test="lazy-image"` and `data-placeholder="true"` when showing the placeholder.
  - An optional decorative thumbnail `<img>` (`data-test="lazy-image-thumbnail"`, `alt=""`, `aria-hidden`, `blur-sm`, `scale-105`).
  - The main `<img>` with native `loading` (`eager` or `lazy`) and `decoding="async"`.

## Relationships
The dependency graph lists no neighbors for this file, so there are no tracked file-level interactions.

## Notes
- **Alt text**:
  - When the placeholder is shown, the alt becomes `t('image.placeholder-alt')`.
  - `alt=""` is never overridden. It marks the image as decorative in every tier, for example the account avatar in the navigation.
- **Thumbnail fade**:
  - The thumbnail stays mounted after the full image loads. Unmounting it would leave an empty box during the 300ms fade.
  - The main image is `opacity-0` only while a thumbnail exists and `loaded` is false.
- **Callers pass raw API values**: pre-resolving URLs would duplicate this component's work.
- **Lazy loading**: it uses native `loading="lazy"` rather than an `IntersectionObserver`, so the browser's own heuristics apply.
- **Placeholder rendering**: it is centered, capped at `max-h-24` / `max-w-24` (6rem), and uses `object-contain`. Real images use `object-cover`.
- **Missing thumbnail**: with no `thumbnailSrc`, it acts as a plain lazy image.
- **Thumbnail failures**: `@error` is wired only on the main image. A failed full image also hides the thumbnail.
- **Resets**: only a change in `src` resets state, not a change in `thumbnailSrc`.
