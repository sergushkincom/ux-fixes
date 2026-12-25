# Project

## Goals

A fast, quiet place for unofficial UX fixes. One page per annoyance: how it was, the concept, and the principles. Posts can link here.

## Audience

People who read Denys Sergushkin’s posts, and anyone he sends a link. The writing is his.

## Done

- A thin sticky header: the ux-fixes mark, Annoyance log, and a link to the GitHub repo
- A thin footer, always at the bottom of the screen: MIT licensed, GitHub, README, and Built by Denys Sergushkin. On a phone the MIT line hides and the links stay. The unofficial-concepts note stays on the page.
- Annoyance log at `/log`, seeded with the Granola line once it became a case
- Each log line has a three-step track: logged, breaking down, fixed. Chips filter by status and show a live count. Search finds a product or a line. Reset clears the filters. An empty result suggests a status that still has a line. A fixed line strikes the complaint, and links to the case when that page exists
- Home shows each fix with a large before and after while there are fewer than five (`FILTERS_FROM` in `lib/filters.ts`). Search, filters, and the count come back by themselves from five. A link that already carries a filter or a search still opens the filtered list
- From five fixes: home, with product-type and problem-type filters in the URL, live counts on the chips, search, keyboard access, a count, reset, and an empty state that suggests a tag that still matches
- Granola, Import transcripts (`/granola-import`): comparison slider, pins linked to the problem list, the write-up, the principles, a link to the product, and a clickable sketch of the after screen that keeps its size when you use it. On a phone the sketch reflows so the path, sources, and action stay on screen.
- The import sketches say You, with a neutral avatar, instead of a personal name
- Draft wording stays in source comments. The home page, the log, and a fix page do not show it.
- Optional recording on a problem or a fix. Nothing shows until a file is there
- Figma and code links only when the fix has a public URL
- A typed file per fix
- Link images, sitemap, robots
- CI: lint, typecheck, unit tests, build, Playwright
- Link previews and canonical links always carry https://ux-fixes.sergushkin.dev in a production build, also when the build is uploaded to Cloudflare by hand.

## Next

- More fixes

## Constraints

- Unofficial concepts. Each fix says it is not affiliated with the product. The home page says the concepts are not affiliated with the products shown.
- No email or phone.
- Do not name companies from hiring processes.
- Do not invent metrics, quotes, or users. Copy from the source notes. Where Denys’s own wording is still open, leave a `[DENYS: ...]` marker in a source comment. Public pages do not show those markers.
- Only products that have a fix on the site.
- Black and white. Colour only inside screenshots. `prefers-color-scheme` for dark, still black and white.
- No gradients, shadows, or rounded cards. One column.
- Motion is CSS and `requestAnimationFrame` only. Respect `prefers-reduced-motion`.
- Preview deployments only. No custom domain, DNS changes, or a production promotion unless Denys asks.
- MIT. Copyright (c) 2026 sergushkin.com.
