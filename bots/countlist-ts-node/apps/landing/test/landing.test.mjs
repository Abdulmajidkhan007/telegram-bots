// Tayyor dist/ ni sinaydi: SEO teglari, til juftligi, havolalar.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dist = new URL('../dist/', import.meta.url);
const read = (path) => readFileSync(new URL(path, dist), 'utf8');
const SITE = 'https://countlist.nafisoft.uz';
const PAGES = { uz: ['index.html', '/'], ru: ['ru/index.html', '/ru/'], en: ['en/index.html', '/en/'] };

for (const [lang, [file, path]] of Object.entries(PAGES)) {
  test(`${lang}: til, title, description, canonical, hreflang, og`, () => {
    const html = read(file);
    assert.match(html, new RegExp(`<html lang="${lang}"`));
    const title = /<title>(.+?)<\/title>/.exec(html)[1];
    const description = /name="description" content="(.+?)"/.exec(html)[1];
    assert.ok(title.length >= 30 && title.length <= 65, `title ${title.length}: ${title}`);
    assert.ok(description.length >= 100 && description.length <= 165, `description ${description.length}`);
    assert.ok(html.includes(`rel="canonical" href="${SITE}${path}"`));
    for (const [l, [, p]] of Object.entries(PAGES)) assert.match(html, new RegExp(`hreflang="${l}" href="${SITE}${p}"`, 'i'));
    assert.ok(html.includes(`${SITE}/og-${lang}.png`));
    assert.ok(existsSync(new URL(`og-${lang}.png`, dist)), 'og rasm yo\'q');
    assert.equal(html.match(/<h1/g).length, 1);
    for (const block of html.matchAll(/application\/ld\+json">(.+?)<\/script>/g)) JSON.parse(block[1]);
  });

  test(`${lang}: bot va panel havolalari, bot javobi tayyor HTML'da`, () => {
    const html = read(file);
    assert.ok(html.includes('href="https://t.me/HISOBOTCHIM_BOT"'));
    assert.ok(html.includes('href="/app/"'));
    assert.match(html, /id="demo-reply"[^>]*>✅ Xarajat yozildi/);
    assert.ok(!html.includes('<!--app-->') && !html.includes('undefined'));
  });
}

test('sitemap va robots', () => {
  const map = read('sitemap.xml');
  for (const [, path] of Object.values(PAGES)) assert.ok(map.includes(`<loc>${SITE}${path}</loc>`));
  assert.ok(read('robots.txt').includes(`Sitemap: ${SITE}/sitemap.xml`));
});
