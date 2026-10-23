// Converts a Microsoft price-list CSV (Partner Center or distributor export)
// into public/api/storage/pricing.json for the /pricing/ page.
//
// Usage:
//   node tools/import-pricing.mjs <price-list.csv> [--market PK] [--currency USD] [--segment Commercial]
//
// Column names are matched case-insensitively. Typical Partner Center columns:
// ProductTitle, SkuTitle, TermDuration (P1M / P1Y / P3Y), BillingPlan (Monthly / Annual),
// Market, Currency, UnitPrice, "ERP Price", Segment, Tags.
// "ERP Price" (suggested retail) is used when present, otherwise UnitPrice.
// Check the first few rows of the output against your price list before uploading.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , file, ...rest] = process.argv;
if (!file) {
  console.error('Usage: node tools/import-pricing.mjs <price-list.csv> [--market PK] [--currency USD] [--segment Commercial]');
  process.exit(1);
}
const opt = (name, fallback) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? rest[i + 1] : fallback;
};
const market = opt('market', '');
const currency = opt('currency', '');
const segment = opt('segment', 'Commercial');

// Minimal RFC 4180 CSV parser (quoted fields, commas and newlines inside quotes).
const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
};

const [header, ...data] = parseCsv(readFileSync(file, 'utf8').replace(/^﻿/, ''));
const col = (...names) => {
  const idx = header.findIndex((h) => names.some((n) => h.trim().toLowerCase() === n.toLowerCase()));
  return idx;
};
const c = {
  product: col('ProductTitle', 'Product'),
  sku: col('SkuTitle', 'Sku', 'SKU Title'),
  term: col('TermDuration', 'Term'),
  billing: col('BillingPlan', 'Billing'),
  market: col('Market'),
  currency: col('Currency'),
  unit: col('UnitPrice', 'Unit Price'),
  erp: col('ERP Price', 'ERPPrice'),
  segment: col('Segment'),
  tags: col('Tags'),
};
if (c.product < 0 || (c.unit < 0 && c.erp < 0)) {
  console.error('Could not find ProductTitle and UnitPrice/ERP Price columns. Header was:\n' + header.join(', '));
  process.exit(1);
}

const categoryOf = (name, tags = '') => {
  const s = `${name} ${tags}`.toLowerCase();
  if (s.includes('copilot')) return 'Copilot';
  if (s.includes('dynamics')) return 'Dynamics 365';
  if (/defender|entra|intune|purview|security|sentinel/.test(s)) return 'Security';
  if (/power (bi|apps|automate)|power platform/.test(s)) return 'Power Platform';
  if (/azure/.test(s)) return 'Azure';
  if (/windows|server|sql/.test(s)) return 'Windows & server';
  if (/microsoft 365|office 365|exchange|teams|sharepoint|onedrive/.test(s)) return 'Microsoft 365';
  return 'Other';
};

const seen = new Set();
const items = [];
for (const r of data) {
  const get = (i) => (i >= 0 ? (r[i] ?? '').trim() : '');
  if (market && get(c.market) && get(c.market).toUpperCase() !== market.toUpperCase()) continue;
  if (currency && get(c.currency) && get(c.currency).toUpperCase() !== currency.toUpperCase()) continue;
  if (segment && get(c.segment) && get(c.segment).toLowerCase() !== segment.toLowerCase()) continue;
  const term = get(c.term).toUpperCase();
  const termKey = term === 'P1M' ? 'monthly' : term === 'P1Y' ? 'annual' : null;
  if (!termKey) continue;
  const price = parseFloat(get(c.erp) || get(c.unit));
  if (!Number.isFinite(price)) continue;
  const product = get(c.product);
  const sku = get(c.sku);
  const name = sku && !product.toLowerCase().includes(sku.toLowerCase()) ? `${product} — ${sku}` : product;
  const billing = (get(c.billing) || (termKey === 'monthly' ? 'Monthly' : 'Annual')).replace(/^./, (m) => m.toUpperCase());
  const key = `${name}|${termKey}|${billing}`;
  if (seen.has(key)) continue;
  seen.add(key);
  items.push({ name, category: categoryOf(name, get(c.tags)), term: termKey, billing: `${billing} billing`, price: Math.round(price * 100) / 100, currency: get(c.currency) || currency || 'USD' });
}
items.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'api', 'storage', 'pricing.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ updated: new Date().toISOString(), items }, null, 2));
console.log(`Wrote ${items.length} items to ${out}`);
