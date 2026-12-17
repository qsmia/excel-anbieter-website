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
  data/content.json     ← ALL text, brands, solutions, menu: written by the staff portal (do not edit by hand)
  data/site.ts          ← reads content.json (or SITE_CONTENT) and fills in {company}, {phone} … tokens
  components/           ← Header (mega menu), HeroSlider, Footer, ChatWidget, Logo, Icon, PageHero
  layouts/Base.astro    ← <head>, SEO tags, structured data
  pages/                ← one file per page; products/[brand] and solutions/[slug] are templates
  styles/global.css     ← design system (colours, type, buttons, cards)
public/
  api/                  ← PHP endpoints (the assistant reads lib/assistant.json, built from the portal) + config.sample.php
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

Website text is edited in the staff portal (menu Website: Pages, Solutions, Principal pages, Publish). Company name, address, phone and email come from the portal's Company settings. Publishing writes `src/data/content.json`, builds the site and copies it live; every publish can be rolled back there.

1. Edit in the portal, press "Build a preview", check it, then "Publish".
2. The assistant's knowledge is edited in the portal (Website → Pages → Chat assistant knowledge).
3. Without the portal: `npm run build` (uses the last published `src/data/content.json`), then upload `dist/` (see `docs/DEPLOY-HOSTINGER.md`).

Adding a principal to the Products menu = add it in the portal (Catalogue → Principals, "Show on the website") and fill in its page under Website → Principal pages. The menu, mobile menu, brand page, footer and sitemap update on the next publish.

Contact form and chat enquiries are emailed to sales@ and, when `api/config.php` has a `portal` section, also saved as leads in the portal.

## Decisions and open items

See `docs/DECISIONS.md`, `docs/CONTENT-TO-CONFIRM.md` and `docs/DEPLOY-HOSTINGER.md`.
