import { defineConfig } from 'astro/config';

// Static build for Hostinger shared hosting.
// Pages are emitted as /about/index.html etc. so URLs stay clean (/about/).
export default defineConfig({
  site: 'https://www.excelanbieter.com',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    assets: 'assets',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
});
