# Audit of the live site (www.excelanbieter.com) — 11 Oct 2026

Snapshot of the pages: `reference/live-site-2026-10-11/`.
Interactive version: the "ExcelAnbieter Redesign" dashboard (claude.ai artifact).

| # | Severity | Page | Finding | Fixed in the new site by |
|---|----------|------|---------|--------------------------|
| 1 | Critical | Contact | Form never sends — the submit code only shows a "Thank you" alert; enquiries are lost. | `api/contact.php` emails sales@ via Microsoft 365 and saves a copy |
| 2 | Critical | Pricing | Price feed (manus.space API) returns HTTP 500 → "Unable to load pricing data". | `api/pricing.php` + `tools/import-pricing.mjs`; page shows "request a quote" when empty |
| 3 | Critical | About | Template leadership (John Smith, Sarah Johnson, Michael Brown). | Removed until real people are supplied |
| 4 | Critical | Testimonials | Template testimonials, case studies and awards. | Replaced with typical project types; no invented clients or awards |
| 5 | Critical | Site-wide | Placeholder address "123 Business District, Tech City, TC 12345". | City only until the real address is confirmed |
| 6 | High | Pricing | WhatsApp button uses dummy number 1234567890. | One number from `site.ts` everywhere |
| 7 | High | Pricing | Script can show "simulated pricing data". | Only real imported prices are shown |
| 8 | High | Products | No Dell Technologies (Dell EMC) content. | Products mega menu + brand pages for Dell, HP, Kaspersky |
| 9 | High | Site-wide | No live chat. | AI assistant on every page |
| 10 | High | Site-wide | Partner status worded inconsistently. | One `partnerLine` value, to be confirmed |
| 11 | High | Contact | Form refers to privacy policy / terms that don't exist (404). | `/privacy/` and `/terms/` pages |
| 12 | Medium | Products | Outdated names: Azure Sentinel, Azure AD, Power Virtual Agents. | Microsoft Sentinel, Microsoft Entra ID, Copilot Studio |
| 13 | Medium | Home | Dynamics 365 promoted but no page; no Copilot offer. | `/solutions/dynamics-365/`, Copilot in Microsoft 365 page |
| 14 | Medium | Products | USD prices with no PKR/tax note. | Notes on pricing and quote pages |
| 15 | Medium | Contact | Same number shown for Main/Support/Sales. | One sales line, support email separate |
| 16 | Medium | Site-wide | No sitemap.xml, robots.txt, Open Graph or structured data. | All added |
| 17 | Low | About | Founding year conflict (2015 vs 2014). | Single value in `site.ts` (to confirm) |
| 18 | Low | Site-wide | Pricing missing from footer, emoji icons, copyright 2025. | Consistent nav, icon set, automatic year |

Other facts found: hosting is Hostinger (hPanel + Hostinger CDN); email is Microsoft 365 (MX `excelanbieter-com.mail.protection.outlook.com`, SPF `include:spf.protection.outlook.com -all`).
