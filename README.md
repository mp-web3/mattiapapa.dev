# Mattia Papa

Static Astro site for [mattiapapa.dev](https://mattiapapa.dev/). It uses local fonts, a responsive WebP portrait and inline SVG project illustrations. The homepage ships no client JavaScript.

## Local development

Use Node 22 or 24 and pnpm 10.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Check the production output before release.

```sh
pnpm lint
pnpm format:check
pnpm build
pnpm test
pnpm preview
```

The tests read the generated files in `dist/`. The build and preview commands run locally.

## Editing

- Update the professional description and external profile links in `src/config.ts`.
- Edit homepage copy and the pinned GitHub source links in `src/pages/index.astro`.
- The social image is `public/og.png` (1200 × 630). Replace it when the introduction changes.
- The Vercel redirect list in `vercel.json` also provides Astro’s static redirect pages. Keep these paths out of the sitemap.

## Writing

The homepage only shows Writing when there are published posts. Add Markdown under `src/data/blog/`. Use a unique filename for the post URL and avoid retired routes in `vercel.json`. Set `title`, `description`, and `pubDatetime` (an ISO timestamp with time zone) in frontmatter. Set `draft: true` to keep a post private.

The article routes, homepage and RSS feed use the same publication filter. A scheduled post needs a new build after its publication time. With no Markdown files, Astro reports an empty collection during the build. The feed remains available and empty.
