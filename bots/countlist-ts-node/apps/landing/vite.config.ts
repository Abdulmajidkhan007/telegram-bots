import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import type { Lang } from './src/content/types';
import { renderPage } from './src/render';

const PAGES: Record<string, Lang> = { '/index.html': 'uz', '/ru/index.html': 'ru', '/en/index.html': 'en' };

/** Har til uchun tayyor HTML: qidiruv tizimi va JS'siz brauzer ham to'liq matnni ko'radi. */
function prerender(): Plugin {
  return {
    name: 'countlist-prerender',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path }) {
        const lang = PAGES[path];
        if (!lang) throw new Error(`Noma'lum sahifa: ${path}`);
        const { head, body } = renderPage(lang);
        return html.replace('<!--head-->', () => head).replace('<!--app-->', () => body);
      },
    },
  };
}

export default defineConfig({
  plugins: [prerender()],
  server: { port: 3010 },
  build: {
    rollupOptions: { input: ['index.html', 'ru/index.html', 'en/index.html'].map((f) => resolve(__dirname, f)) },
  },
});
