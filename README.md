# docs.immanuelbint.com

Source for my docs and blog, built with [Astro Starlight](https://starlight.astro.build) and [starlight-blog](https://github.com/HiDeoo/starlight-blog).

## Run it locally

Needs Node.js 22.23.4 or newer.

```bash
npm install
npm run dev
```

`npm run build` writes the site to `dist/`, and `npm run preview` serves that build.

## Add a page

Create a Markdown file in a folder under `src/content/docs/`, such as `linux/` or `cheatsheets/`. It needs a `title` and shows up in the sidebar and on the home page on its own. To add a new section, create the folder and list it in `src/sections.mjs`.

```md
---
title: Page title
description: One sentence for search results.
---
```

Blog posts go in `src/content/docs/blog/` and also need a `date`. Add `draft: true` to keep a page out of the published site.

If you rename or delete a page, update `legacy-redirects.mjs` too. The build fails when a redirect points to a missing page.

## Deploy

GitHub Actions builds every pull request and publishes `main` to GitHub Pages.
