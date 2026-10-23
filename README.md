# Excel Anbieter — new website

New corporate website for **Excel Anbieter (Pvt.) Ltd** (www.excelanbieter.com): Microsoft cloud partner, now also supplying Dell Technologies (Dell EMC), HP and Kaspersky.

- **Front end:** [Astro](https://astro.build) static site (fast, SEO-friendly, no server needed). Output is plain HTML/CSS/JS in `dist/`.
- **Back end:** small PHP 8 endpoints in `public/api/` that run on Hostinger shared hosting as-is (no Composer):
  - `contact.php` — quote/contact form and AI-assistant leads → emailed to **sales@excelanbieter.com** through Microsoft 365 (Graph API), with a backup copy saved on the server.
  - `chat.php` — the AI assistant (Claude or a free-tier provider, set in `config.php`).
  - `pricing.php` — Microsoft price list for `/pricing/`.

## Folder map

```
src/
  data/site.ts          ← ALL company facts, brands, solutions, prices, menu (edit here first)
  components/           ← Header (mega menu), HeroSlider, Footer, ChatWidget, Logo, Icon, PageHero
  layouts/Base.astro    ← <head>, SEO tags, structured data
  pages/                ← one file per page; products/[brand] and solutions/[slug] are templates
  styles/global.css     ← design system (colours, type, buttons, cards)
public/
  api/                  ← PHP endpoints + knowledge.md for the assistant + config.sample.php
  .htaccess             ← redirects from old URLs, caching, security headers
tools/
  import-pricing.mjs    ← converts a Microsoft price-list CSV into the /pricing/ data
  make-images.mjs       ← regenerates og-image.png and apple-touch-icon.png
docs/                   ← audit, questions, content to confirm, deployment guide
reference/              ← snapshot of the live site taken on 11 Oct 2026
```

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # production files in dist/
```

The PHP endpoints don't run on the local dev server; the contact form and assistant fall back gracefully there. Test them on the server.

## Updating content

1. Company facts, brands, product lines, solutions and prices: `src/data/site.ts`.
2. Keep the assistant's knowledge in sync: `public/api/lib/knowledge.md`.
3. `npm run build`, then upload `dist/` (see `docs/DEPLOY-HOSTINGER.md`).

Adding a new brand to the Products menu = add one entry to `brands` in `site.ts`. The menu, mobile menu, brand page, footer and sitemap update automatically.

## Decisions and open items

See `docs/DECISIONS.md`, `docs/CONTENT-TO-CONFIRM.md` and `docs/DEPLOY-HOSTINGER.md`.
