# UX fixes

My thoughts on how I'd improve products I run into every day. The fixes come from real annoyances. These are unofficial concepts.

![Home](docs/hero.png)

## A fix page

The product and the problem sit at the top. Then a before and after you can drag, with numbered pins on the before screen for each thing that was wrong. Under that, a short description of the fix and the principles behind it. A Figma link when there is a file. A code link when there is code.

## Add a fix

One file, plus images.

1. Add `content/fixes/<slug>.ts` and describe the fix there.
2. Register it in `content/fixes/index.ts`.
3. Put `before.png` and `after.png` in `public/fixes/<slug>/`, then run `scripts/optimize-images.sh` so the webp and avif files sit next to them.

The home list, the page, previous and next, the sitemap, and the link image all come from that file.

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
