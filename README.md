# UX fixes

Live: [https://ux-fixes.sergushkin.dev](https://ux-fixes.sergushkin.dev)

I keep a running list of everything that annoys me in products I use daily. Once a week I pick one and fix it.

[DENYS: confirm the cadence]

These are unofficial concepts.

**Live:** [ux-fixes-rouge.vercel.app](https://ux-fixes-rouge.vercel.app)

![Home](docs/hero.png)

## Annoyance log

The log is where a fix starts. A line is logged, then breaking down, then fixed. A fixed line links to the case.

Each line shows that as a small track. Search finds a product or a line. Chips above the list filter by status and show how many lines match. Reset clears the search and the status. If nothing matches, the page suggests a status that still has a line. On a fixed line the complaint is struck through, and "See the fix" slides in when that case is a page on the site.

Add one in `content/annoyances.ts`: the date, the product, the one line, and the status. Do not add a line you have not actually hit. When the case is on the site, set `status` to `fixed`, set `slug` to the fix, and put the same line on the fix as `annoyance`. The case shows it under "The annoyance". The home card uses it as the problem line.

The page is [/log](/log). The header calls it Annoyance log.

## A fix page

The product name links to the product site. The problem sits under the title. Then a before and after you can drag, with numbered pins on the before screen. Each problem in the list is tied to its pin. Open a problem and the pin lights up. Open a pin and the write-up comes back. The address bar keeps that problem, so a link like `/granola-import#problem-3` opens it already highlighted.

Under that, the fix, and a sketch you can click when the fix has one. Then the principles.

A Figma link when the file is public. A code link when there is code. A short recording under a problem, or under the fix, when there is one.

![Import transcripts](docs/case.png)

## Add a fix

One file, plus images.

1. Add `content/fixes/<slug>.ts` and describe the fix there.
2. Register it in `content/fixes/index.ts`.
3. Put `before.png` and `after.png` in `public/fixes/<slug>/`, then run `scripts/optimize-images.sh` so the webp and avif files sit next to them.
4. Set `productUrl` to the product's site. The name shows as a link by the title, and again on the home card.
5. `figma` and `code` are optional. Leave them out and the page draws neither link.
6. A prototype is optional. Add a component under `components/prototypes/` and register it by slug in `components/prototypes/registry.tsx`. The page adds a "Try the fix" section when one is registered.

The home list, the page, previous and next, the sitemap, and the link image all come from that file.

While there are fewer than five fixes, home shows each one with a large before and after and no filters. Search and filters appear from five. The number is `FILTERS_FROM` in `lib/filters.ts`.

### A recording

`media` is optional, on a problem or on the fix. Leave it out and nothing is shown.

```ts
media: {
  src: "/fixes/<slug>/connect.mp4",
  poster: "/fixes/<slug>/connect.jpg",
  alt: "Connecting a source, then copying the prompt.",
  width: 1280,
  height: 720,
}
```

A `.gif`, or an `.mp4` or `.webm` with a poster. Put the file in `public/fixes/<slug>/`. It sits under the text and loads when the reader reaches it. It plays on a loop, with the sound off, when motion is allowed. When the reader prefers less motion, they get the poster and a play button.

[DENYS: confirm the tags when you add one]

## Running it

```
pnpm install
pnpm dev
```

Open http://localhost:3000.

`pnpm test` is the unit tests. `pnpm lint` and `pnpm typecheck` check the code. `pnpm build` then `pnpm test:e2e` runs the browser test.

## Stack

Next.js (App Router), React, TypeScript, Tailwind, pnpm. Pages are static. Vitest and Playwright in CI.

## License

MIT. See [LICENSE](LICENSE).
