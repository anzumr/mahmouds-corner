import { defineConfig } from 'astro/config';

export default defineConfig({
  // Set `site` to the real domain before launch: link previews need absolute image addresses.
  devToolbar: { enabled: false },
  vite: { build: { modulePreload: { resolveDependencies: () => [] } } },
});
