import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectIconNames } from './scripts/icon-names.mjs';

/**
 * Replaces %ICON_FONT_URL% in index.html with a Google Fonts request for
 * Material Symbols subset to only the icons used in src/ (~16 KB instead of ~1.1 MB).
 * font-display: block avoids flashing ligature text such as "calendar_month".
 */
function iconFontSubset() {
  return {
    name: 'icon-font-subset',
    async transformIndexHtml(html) {
      const names = await collectIconNames(path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src'));
      const url =
        'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0' +
        `&icon_names=${names.join(',')}&display=block`;
      return html.replace('%ICON_FONT_URL%', url.replace(/&/g, '&amp;'));
    },
  };
}

export default defineConfig({
  plugins: [react(), iconFontSubset()],
  server: {
    port: 3000,
    open: false,
  },
  build: {
    // One stylesheet = one render-blocking request.
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // Long-term cacheable vendor chunk (React rarely changes between deploys).
        manualChunks(id) {
          if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react';
        },
      },
    },
  },
});
