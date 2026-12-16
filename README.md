# Decibel Development site

Built with [Astro](https://astro.build). Every page is plain HTML in `src/pages/`;
the shared header, footer and icon set live once in `src/components/`.

```sh
npm install      # first time only
npm run dev      # local preview at http://localhost:4321
npm run build    # writes the finished site to dist/
```

- **Add a page:** copy a page in `src/pages/` (e.g. `ai-consulting.astro`), rename it,
  then add it to `public/sitemap.xml` and the footer in `src/components/Footer.astro`.
- **Menu:** edit the `services` list in `src/components/Header.astro`.
- **Images, CSS, JS:** `public/` (served from the site root).
- **Inline `<script>`/`<style>`** in pages need `is:inline` so Astro leaves them as written.

Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).
Pages build to `/name.html` and are served at the clean URL `/name`.

**Contact forms** are Tally embeds (Project brief `OQPlz8`, Free profile check `Vplj0v`), loaded by `public/tally.js`.
Edit questions at tally.so; submissions are emailed to the Tally account owner.
