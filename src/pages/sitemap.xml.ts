import type { APIRoute } from 'astro';
import { brands, solutions } from '../data/site';

const pages = [
  '/',
  '/about/',
  '/partners/',
  '/customers/',
  '/contact/',
  '/pricing/',
  '/licensing-renewals/',
  '/products/',
  ...brands.map((b) => `/products/${b.slug}/`),
  '/solutions/',
  ...solutions.map((s) => `/solutions/${s.slug}/`),
  '/privacy/',
  '/terms/',
];

export const GET: APIRoute = ({ site }) => {
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages
    .map((p) => `  <url><loc>${new URL(p, site).href}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
