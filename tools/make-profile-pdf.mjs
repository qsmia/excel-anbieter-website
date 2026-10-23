// Renders /company-profile/ to public/company-profile.pdf with headless Edge or Chrome.
// 1) Start the site:  npm run dev   (or npm run preview after a build)
// 2) Run:            node tools/make-profile-pdf.mjs [http://localhost:4321]
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] || 'http://localhost:4321';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'company-profile.pdf');

const browsers = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const browser = browsers.find((b) => existsSync(b));
if (!browser) {
  console.error('No Edge/Chrome found. Open /company-profile/ in a browser and use Print → Save as PDF instead.');
  process.exit(1);
}

execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  '--run-all-compositor-stages-before-draw',
  '--virtual-time-budget=8000',
  `--print-to-pdf=${out}`,
  `${base}/company-profile/`,
], { stdio: 'inherit' });

console.log(`Wrote ${out} (${Math.round(statSync(out).size / 1024)} KB)`);
