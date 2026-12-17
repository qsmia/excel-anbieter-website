// ============================================================================
// Website content: edited in the Excel Anbieter portal (Website → Pages,
// Solutions, Principal pages; company details in Company settings) and written
// to src/data/content.json when the website is published. Do not edit
// content.json by hand: the next publish replaces it.
// A build started by the portal passes its own copy in SITE_CONTENT.
// ============================================================================
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const file = process.env.SITE_CONTENT || resolve(process.cwd(), 'src/data/content.json');
const raw: Any = JSON.parse(readFileSync(file, 'utf-8'));

const c = raw.company;
const founded = Number(c.founded) || new Date().getFullYear();
const brandNames: string[] = raw.brands.map((b: Any) => b.name);
const listJoin = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

const tokens: Record<string, string> = {
  company: c.name,
  short: c.short,
  email: c.email,
  phone: c.phone,
  city: c.address.city,
  country: c.address.country,
  domain: c.domain,
  founded: String(founded),
  years: String(new Date().getFullYear() - founded),
  year: String(new Date().getFullYear()),
  responseTime: c.responseTime,
  partnerLine: c.partnerLine,
  hours: c.hours,
  whatsappLink: c.whatsapp ? `https://wa.me/${c.whatsapp}` : '',
  brands: listJoin(brandNames),
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Fills {tokens} in a text: the company tokens above plus any extra ones ({name}, {title} …). */
export const fill = (text: string, extra: Record<string, string> = {}, html = false): string =>
  String(text ?? '').replace(/\{(\w+)\}/g, (match, key) => {
    const value = extra[key] ?? tokens[key];
    return value === undefined ? match : html ? escapeHtml(value) : value;
  });

// Company tokens are filled in everywhere once; {name} / {title} stay for the page that knows them.
const resolveAll = (value: Any, key = ''): Any => {
  if (typeof value === 'string') return fill(value, {}, key === 'html');
  if (Array.isArray(value)) return value.map((v) => resolveAll(v));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveAll(v, k)]));
  }
  return value;
};

const content: Any = resolveAll(raw);

export const company = {
  ...content.company,
  founded,
  address: content.company.address as { line1: string; city: string; postalCode: string; country: string },
};

/** Fixed pages: content.pages.home.hero.title … (see App\Website\SiteSchema in the portal). */
export const pages: Any = content.pages;

/**
 * Images uploaded in the portal (Header, footer, menu & chat → Logo, browser icon and share image).
 * Each is an address like /media/{hash}.png that the portal's build copies into the output;
 * '' means the site's own file in public/ (favicon.svg, og-image.png, the drawn logo).
 */
export const media: { logoDark: string; logoLight: string; favicon: string; shareImage: string } = {
  logoDark: '',
  logoLight: '',
  favicon: '',
  shareImage: '',
  ...(pages.global.brand ?? {}),
};

export type ProductLine = { title: string; text: string; items: string[] };
export type Brand = {
  slug: string;
  name: string;
  menuLabel: string;
  tagline: string;
  accent: string;
  icon: string;
  intro: string;
  heroTitle: string;
  lines: ProductLine[];
  services: string[];
  partnerLabel: string;
  partnerTier: string;
  partnerNote: string;
  seoTitle: string;
  seoDescription: string;
};
export const brands: Brand[] = content.brands;

/** Old addresses of renamed solution and principal pages, each with the page it now forwards to. */
export const redirects: { from: string; to: string }[] = content.redirects ?? [];

export type Solution = {
  slug: string;
  title: string;
  menuTitle: string;
  icon: string;
  short: string;
  heroTitle: string;
  intro: string;
  capabilities: { title: string; text: string; icon: string }[];
  outcomes: string[];
  price: string;
  priceNote: string;
  timeline: string;
  cta: string;
  brands: string[];
  seoTitle: string;
  seoDescription: string;
};
export const solutions: Solution[] = content.solutions;

export const stats: { value: string; label: string }[] = pages.global.stats.items;
export const industries: { name: string; icon: string }[] = pages.global.industries.items;
export const faqs: { q: string; a: string }[] = pages.home.faq.items;
export const testimonials: { quote: string; name: string; role: string; company: string }[] = pages.customers.testimonials.items;
export const supportPlans: { name: string; price: number; blurb: string; features: string[]; featured: boolean }[] = pages.solutions.plans.items;

export const nav = {
  solutionsPromo: {
    title: pages.global.solutionsMenu.promoTitle,
    text: pages.global.solutionsMenu.promoText,
    href: pages.global.solutionsMenu.promoHref,
  },
  pricing: pages.global.menu.pricingLinks as { label: string; text: string; href: string; icon: string }[],
  company: pages.global.menu.companyLinks as { label: string; text: string; href: string; icon: string }[],
};

export const whatsappLink = (text = `Hello ${company.short}, I would like to discuss a requirement.`) =>
  `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;

/** The partner badge: label, plus the programme tier once the vendor has confirmed it. */
export const partnerBadge = (slug: string) => {
  const b = brands.find((x) => x.slug === slug);
  return b ? (b.partnerTier ? `${b.partnerLabel} · ${b.partnerTier}` : b.partnerLabel) : '';
};

/** One-line address for the footer, contact page and company profile. */
export const addressLine = [company.address.line1, company.address.city, company.address.country].filter(Boolean).join(', ');
