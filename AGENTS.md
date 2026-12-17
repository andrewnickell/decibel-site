# AGENTS.md — Decibel Development site

Marketing site for Decibel Development, a web design and local marketing studio in
Pocatello, Idaho. Live at https://decibeldevelopment.com. Read this first; it should save
you from re-reading the codebase. Keep it current: update it in the same change whenever
you alter structure, deploy, infrastructure or conventions.

## Stack

- **Astro 7** static site, no framework components, no server code. Node 24 (Astro needs >= 22.23).
- `astro.config.mjs`: `build.format: 'file'` + `trailingSlash: 'never'` → each page builds to
  `dist/name.html` and is served at `/name`; `/name.html` redirects (307) to `/name`.
- **Hosting:** Cloudflare Workers static assets (the successor to Cloudflare Pages), config in
  `wrangler.jsonc` (worker `decibel-site`, `not_found_handling: 404-page`, custom domains apex + www).
  DNS for the domain is on Cloudflare (moved from Squarespace on 2026-12-16).
- **Forms:** `form-worker/` is a separate Cloudflare Worker (`decibel-forms`) that receives form
  POSTs and emails them via Resend from `forms@send.decibeldevelopment.com`.

## Layout

```
src/pages/*.astro       one file per page; each is a full HTML document with its own inline <style>
src/components/         Header.astro (menu: `services` array), Footer.astro (directory footer), Sprite.astro (SVG icons)
src/layouts/Landing.astro   layout for editorial pages: head/SEO/JSON-LD from props (service, faq, schema), analytics
src/components/lx/      editorial sections: Hero, Statement, Chapters, Switcher, Route, Rings, Calendar,
                        Figure, Screen, Proof, Faq, Closer, Showcase, Price, FormSection, Calculator,
                        Fan, Ledger. Styles public/landing.css, motion public/landing.js
public/                 served from site root: shared css/js, images per case study, og/ images,
                        robots.txt, sitemap.xml (hand-maintained), CNAME (GitHub Pages leftover)
form-worker/            worker.js + wrangler.toml for the contact-form Worker
.github/workflows/deploy.yml   push to main → npm ci, build, wrangler deploy
```

Page groups:
- Home `index`; case studies `sage`, `kendell`, `feel30`, `pawfect` (own footers, no Footer component).
- Service pages (Landing layout): `pocatello-web-design`, `pocatello-marketing`, `pocatello-local-seo`
  (has the site-check form, loads brief.js), `idaho-google-ads`, `pocatello-social-media`, `ai-consulting`,
  `contractor-websites`, `idaho-falls-web-design`. `google-reviews` is still the old standalone template.
- Editorial pages (Landing layout): towns `chubbuck-web-design`, `blackfoot-web-design`,
  `rexburg-web-design`; trades `roofing-websites`, `landscaping-websites`, `plumbing-hvac-websites`;
  case study `bingham-arts` (unlinked + noindex at the user's request; screens in public/bingham/, member PII blurred); `404`.
- Blog: `field-notes` is the index (full-width lead card); posts are `idaho-website-cost`,
  `google-ads-cost-per-job`, `contractor-website-photos`, `social-media-bookings`,
  `website-or-marketing`, `local-search-check`.

## Commands

```sh
npm run dev                         # http://localhost:4321
npm run build                       # dist/
npx wrangler deploy                 # deploy site by hand (CI normally does it)
cd form-worker && npx wrangler deploy   # deploy form Worker
```

## Conventions

- Inline `<script>`/`<style>` in pages need `is:inline` so Astro leaves them alone.
- Internal links are clean root paths: `/ai-consulting`, `/#contact` — never `*.html`.
- Canonical and og:url use `https://decibeldevelopment.com/slug` (no .html).
- **New landing pages use the Landing layout**, not a copied page. Compose lx sections in a
  different order per page plus one bespoke module, so pages don't feel templated. Design intent:
  minimal, big type (Archivo wdth 74–90), generous space (`--space`), quiet micro-interactions;
  everything must work without JS and respect prefers-reduced-motion. Accent: `signal` or `coral`.
- Copy must be true: only claims backed by a case study page or public facts; no invented stats.
- **Adding a page:** copy a similar page, change title/description/canonical/og/JSON-LD,
  add it to `public/sitemap.xml` and `src/components/Footer.astro` (and Header `services` if a service).
- Footer menu exists in Footer.astro AND inline in index/feel30/kendell/pawfect/sage (same `<nav class="directory">`);
  update all six when links change.
- Copy voice: results-focused, plain, local (Pocatello / Idaho Falls / East Idaho).
  Avoid leading with "I'm Andrew"; lead with outcomes for the client.
- Forms: `action="https://decibel-forms.decibeldevelopment.workers.dev/submit"`, honeypot field
  `company-url`, handled by `public/brief.js` (fetch + mailto fallback, `?service=` preselects a chip).
  Fields the Worker reads: fullname, email, site, need, budget, message.
- If you add an origin that posts the form, add it to `ALLOWED_ORIGINS` in `form-worker/wrangler.toml`.

## Never

- Never put API keys or secrets in the repo (it is public). Worker secrets live in Cloudflare
  (`wrangler secret put RESEND_API_KEY` / `MAIL_TO`); CI uses the repo secret `CLOUDFLARE_API_TOKEN`.
- Never let `wrangler` auto-configure the project: if it adds `@astrojs/cloudflare`, `cf`,
  `cloudflare.config.ts` or `.cloudflare/`, revert. This site must stay purely static.
- Don't repeatedly delete/recreate domains, DNS or hosting to "kick" a certificate — it resets queues.
- Email DNS on Cloudflare (Zoho MX/SPF at apex; Resend records under `send.`) must not be removed.

## Status / open items

- GitHub Pages is still enabled on the repo only so stale DNS caches still reach a site;
  disable it (and delete `public/CNAME`) once all resolvers point at Cloudflare (after ~2026-12-18).
- Cloudflare Web Analytics beacon is in every page head (token is public by design); view stats in
  the Cloudflare dashboard → Web Analytics. www → apex is a Cloudflare redirect rule (301).
- Don't link to the Bingham Arts case study or the council's site anywhere until the user says so.
