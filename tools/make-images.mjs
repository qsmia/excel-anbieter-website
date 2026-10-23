// Generates public/og-image.png (social share card) and public/apple-touch-icon.png.
// Run: node tools/make-images.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mark = (stroke) => `
  <path d="M412 37 H126 A89 89 0 0 0 126 215 H446 L618 50 L788 210" fill="none" stroke="${stroke}" stroke-width="56" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M124 126 H386" stroke="#ec4e36" stroke-width="52" stroke-linecap="round"/>
  <circle cx="621" cy="184" r="33" fill="#ec4e36"/>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g1" cx="0.85" cy="0.1" r="0.7"><stop offset="0" stop-color="#ec4e36" stop-opacity=".55"/><stop offset="1" stop-color="#ec4e36" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx="0.05" cy="1" r="0.6"><stop offset="0" stop-color="#4c8dff" stop-opacity=".22"/><stop offset="1" stop-color="#4c8dff" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#fff" stroke-opacity=".05"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="#0b0d12"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#g1)"/>
  <rect width="1200" height="630" fill="url(#g2)"/>
  <g transform="translate(80 84) scale(0.16)">${mark('#ffffff')}</g>
  <text x="230" y="112" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" letter-spacing="3" fill="#ec4e36">EXCEL ANBIETER</text>
  <text x="80" y="290" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="800" fill="#ffffff">Microsoft cloud, Dell, HP &amp; Kaspersky</text>
  <text x="80" y="370" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="800" fill="#f26b55">licensed, deployed and supported.</text>
  <text x="80" y="450" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#b4b9c4">One partner for licences, hardware and the people who make them work.</text>
  <rect x="80" y="510" width="300" height="56" rx="28" fill="#ec4e36"/>
  <text x="230" y="546" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#fff">www.excelanbieter.com</text>
</svg>`;

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="#0b0d12"/>
  <g transform="translate(20 62) scale(0.168)">${mark('#ffffff')}</g>
</svg>`;

await sharp(Buffer.from(og)).png().toFile(join(root, 'public', 'og-image.png'));
await sharp(Buffer.from(icon)).png().toFile(join(root, 'public', 'apple-touch-icon.png'));
console.log('Wrote public/og-image.png and public/apple-touch-icon.png');
