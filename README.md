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

Pushing to `main` builds and deploys to Cloudflare (`.github/workflows/deploy.yml`, config in
`wrangler.jsonc`). It needs the repo secret `CLOUDFLARE_API_TOKEN`. To deploy by hand:
`npm run build && npx wrangler deploy`.
Pages build to `/name.html` and are served at the clean URL `/name`; `/name.html` redirects there.

**Contact forms** post to the `decibel-forms` Cloudflare Worker in `form-worker/`
(https://decibel-forms.decibeldevelopment.workers.dev/submit), which emails each one via Resend
with Reply-To set to the visitor. Deploy changes with `npx wrangler deploy` from that folder.
Secrets (`RESEND_API_KEY`, `MAIL_TO`) live in Cloudflare, set with `npx wrangler secret put`.
