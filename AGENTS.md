<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# AGENTS.md

This repo is Denys Sergushkin’s site of unofficial UX fixes. One product annoyance per page. The site is black and white, one column, and static.

## Add a fix

1. Add `content/fixes/<slug>.ts`. Copy only from his notes. Do not invent metrics, quotes, or users.
2. Add one import in `content/fixes/index.ts`.
3. Put `before.png` and `after.png` in `public/fixes/<slug>/` and run `scripts/optimize-images.sh` for webp and avif.
4. Where his own sentence is still a draft, leave a `[DENYS: ...]` marker in a source comment. Do not put that marker on a public page.
5. Set `productUrl` to the product site. Leave `figma` and `code` empty unless that link is public.
6. `media` on a pin or the fix is optional. A prototype is optional: register the component by slug in `components/prototypes/registry.tsx`.

## Do not

- Add an email or a phone number.
- Name companies from hiring processes.
- Add a product that does not have a fix file.
- Use Motion, react-spring, or any animation library. CSS and `requestAnimationFrame` only. If `prefers-reduced-motion` is set, jump to the final state.
- Add gradients, shadows, or rounded cards. Colour belongs inside screenshots.
- Add a custom domain, change DNS, or promote a deployment to production unless Denys asks.
- Amend, rebase, or force-push. One branch, one pull request.

## Checks

`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, then `pnpm test:e2e`.

Commit as Denys Sergushkin. Plain commit messages. Do not put an email address in the site.
