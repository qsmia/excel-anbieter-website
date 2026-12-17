# Deploying to Hostinger

Hosting: Hostinger (hPanel + Hostinger CDN). Email: Microsoft 365. The site goes live directly on www.excelanbieter.com.

## 1. Back up the current site (first!)
hPanel → Files → File Manager → `public_html` → select all → **Compress** → download the zip.
A snapshot of the old pages is also in `reference/live-site-2026-10-11/`.

## 2. Build
```bash
npm install
npm run build
```
Upload the **contents** of `dist/` (including the hidden `.htaccess` files) — a zip of `dist/` makes this one upload + extract in File Manager.

## 3. Upload
1. In File Manager, move the old site files into a folder `_old-site/` (keep until the new site is confirmed).
2. Upload the zip of `dist/` into `public_html` and **Extract**.
3. The new `.htaccess` redirects old addresses (`/about.html`, `/products.html`, `/pricing.html`, `/testimonials.html`, `/contact.html`) to the new pages.
4. On later updates, **never delete** `public_html/api/config.php` or `public_html/api/storage/`.

## 4. Server settings
- hPanel → Advanced → PHP Configuration: PHP **8.1+**, extensions `curl`, `mbstring`, `zip` enabled.
- hPanel → Security → SSL: **Force HTTPS** on.

## 5. config.php
Copy `api/config.sample.php` → `api/config.php` in File Manager, then paste the secrets yourself (Edit file).

## 6. Microsoft Entra app registration (one app for email + price list)
Done once in https://entra.microsoft.com by a Microsoft 365 / Partner Center admin:
1. Create the mailbox `noreply@excelanbieter.com` (shared mailbox is fine).
2. App registrations → **New registration** → name "Excel Anbieter Website" → Single tenant →
   Redirect URI (Web): `https://www.excelanbieter.com/api/partner-center/callback.php`.
3. **API permissions**:
   - Microsoft Graph → **Application** → `Mail.Send` → **Grant admin consent**.
   - APIs my organization uses → **Microsoft Partner Center** → **Delegated** → `user_impersonation` → grant consent.
4. **Certificates & secrets** → New client secret → copy the **Value**.
5. Partner Center → Account settings → **App management** → add this app as a **web app** (links it to the partner account).
6. Recommended: restrict `Mail.Send` to the noreply mailbox (Exchange Online application access policy / RBAC for Applications).
7. In `config.php` → `graph`: Tenant ID, Client ID, secret, `sender` = noreply@excelanbieter.com.

Test: submit the contact form → email arrives at sales@excelanbieter.com and the visitor gets an English auto-reply.
Problems → `api/storage/logs/`; every lead is also saved in `api/storage/leads/`.

## 7. Microsoft price list (Partner Center, automatic)
Microsoft's price-sheet API needs a user sign-in (app-only keys are not supported), so connect once:
1. Set `partner_center.admin_key` in `config.php` to a long random string.
2. Open `https://www.excelanbieter.com/api/partner-center/connect.php?key=<admin_key>`
3. Sign in with a Partner Center account that has **Admin Agent** or **Sales Agent**. You'll see "Partner Center connected — Loaded N prices".
4. From then on `/pricing/` refreshes itself every 24 hours. Only the **ERP (retail) price** column is published — never partner cost.
5. If the price list stops updating (e.g. password change or 90 days without use), open the connect link again.

## 8. AI assistant (free)
1. Create a free account and API key at https://console.groq.com/keys (no card needed).
2. Paste the key into `config.php` → `ai.api_key` (provider `openai_compatible`, base URL `https://api.groq.com/openai/v1`).
3. Without a key — or when the free daily limit is reached — the assistant answers from built-in FAQs (`api/lib/faq.php`) and offers the callback form and WhatsApp, so it never goes silent.
4. The assistant's knowledge: edited in the portal (Website → Pages → Chat assistant knowledge); each build writes it with the Company settings details to `api/lib/assistant.json`.

## 9. After launch checklist
- [ ] Desktop + mobile: every menu, mega menu and mobile menu link works
- [ ] Contact form → email at sales@ + auto-reply to the visitor
- [ ] Chat → answers; "Talk to a person" sends a lead to sales@
- [ ] `/pricing/` shows the price list (after step 7)
- [ ] `/company-profile/` opens and the PDF downloads
- [ ] Old links redirect (`/about.html`, `/products.html`, `/pricing.html`, `/testimonials.html`, `/contact.html`)
- [ ] Submit `https://www.excelanbieter.com/sitemap.xml` in Google Search Console
