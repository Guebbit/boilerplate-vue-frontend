---
source: docker/docker-entrypoint.d/42-generate-robots.sh
source_sha256: d35fe7a365fe2383d2c42c4c0caa19cca5466024f6acf53757cf4657faca9e06
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:19:18.003508+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/42-generate-robots.sh

## Purpose
A container-startup script that decides, on every start, whether the deployment may be indexed by search engines. It writes two files: `robots.txt` in the nginx HTML root, and an nginx `map` snippet that sets the `X-Robots-Tag` response header. Indexing is off by default (staging, forks, previews) and is enabled only by explicit opt-in.

## Key elements
- **Configuration variables**
  - `NGINX_HTML_ROOT` defaults to `/usr/share/nginx/html`.
  - `NGINX_CONF_DIR` defaults to `/etc/nginx/conf.d`.
  - `VITE_ROBOTS_INDEX` is the opt-in switch. It is lowercased, and `true`, `1`, `yes` and `on` enable indexing.
  - `VITE_SITEMAP_URL` is an optional sitemap URL.
- **`clean()`**: strips control characters (`\000-\037`) from a value, so a newline in an env var can't inject a robots.txt rule.
- **`write_map()`**: writes the map file in `$CONF_DIR`, containing `map $host $robots_tag { default "<value>"; }`. The value is the same for every request.
- **Case "ON"**
  - The map value is empty, so nginx omits the header.
  - `robots.txt` contains `User-agent: *` and `Allow: /`.
  - If `VITE_SITEMAP_URL` is set, a `Sitemap:` line is added.
- **Case "OFF"** (anything else, including unset)
  - The map value is `noindex, nofollow`.
  - `robots.txt` still allows crawling (`User-agent: *`, `Allow: /`).

## Relationships
No graph neighbors; this script has no tracked dependencies on other files in the dependency graph. It only produces output files at container start.

## Notes
- OFF mode deliberately does not use `Disallow: /`. A crawler that is blocked from fetching a page never sees its `noindex`, and the URL can still be listed from links elsewhere. Allowing the crawl lets the crawler read the `noindex` header.
- The map file is named with a `00-` prefix so nginx reads it before the default config, which uses the `$robots_tag` variable it defines.
- The "ON" case needs no separate nginx code path. nginx omits an `add_header` whose value is empty.
- The script uses `set -eu` and creates the target directories with `mkdir -p`.
- It logs the chosen mode to stdout.
- A `Sitemap:` line may point to another host. Per the script's comment, sitemaps.org allows this, and only a backend with a `sitemap` module serves one.
- Only the value `true` and its aliases (`1`, `yes`, `on`) turn indexing on. Any other value, including a typo, leaves it off.
- The script's header comment points to `docs/operate/environment.md#robots-and-indexing` for design notes.
