import { defineConfig } from 'astro/config';

// Static build for Hostinger shared hosting.
// Pages are emitted as /about/index.html etc. so URLs stay clean (/about/).
// The portal's publish passes SITE_OUT_DIR (a folder inside this project) and
// SITE_CONTENT (the content file to build from, read in src/data/site.ts).
export default defineConfig({
  site: 'https://www.excelanbieter.com',
  outDir: process.env.SITE_OUT_DIR || './dist',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    assets: 'assets',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
});
