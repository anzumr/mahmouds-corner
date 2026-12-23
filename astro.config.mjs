import { defineConfig } from 'astro/config';

export default defineConfig({
  // Where the site lives. The publishing workflow fills these in; on your own computer it is simply "/".
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  devToolbar: { enabled: false },
  vite: { build: { modulePreload: { resolveDependencies: () => [] } } },
});
