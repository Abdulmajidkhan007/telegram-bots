// Landing va panel uchun bitta statik server (paketsiz):
//   /      → apps/landing/dist
//   /app/  → apps/web/dist (noma'lum yo'l → index.html, chunki yo'llarni React Router boshqaradi)
// Ishga tushirish: STATIC_PORT=4341 node deploy/static-server.mjs — faqat 127.0.0.1, tashqaridan tunnel orqali.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LANDING = join(ROOT, 'apps/landing/dist');
const PANEL = join(ROOT, 'apps/web/dist');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

async function findFile(root, path) {
  const file = normalize(join(root, path));
  if (file !== root && !file.startsWith(root + sep)) return null; // "../" bilan papkadan chiqish
  try {
    const info = await stat(file);
    if (info.isFile()) return file;
    return info.isDirectory() && path.endsWith('/') ? await findFile(root, `${path}index.html`) : null;
  } catch (err) {
    if (err.code === 'ENOENT' || err.code === 'ENOTDIR') return null;
    throw err;
  }
}

async function route(pathname) {
  if (pathname === '/app') return { redirect: '/app/' };
  if (pathname === '/ru' || pathname === '/en') return { redirect: `${pathname}/` };
  if (!pathname.startsWith('/app/')) return { file: await findFile(LANDING, pathname) };
  const path = pathname.slice('/app'.length);
  const file = await findFile(PANEL, path);
  // Yo'q asset'ga HTML bermaymiz: deploy'dan keyin eski JS nomi "text/html" bo'lib kesh'lanardi.
  return { file: file ?? (extname(path) ? null : await findFile(PANEL, '/index.html')) };
}

export const server = createServer(async (req, res) => {
  const fail = (status) => res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8' }).end(String(status));
  if (req.method !== 'GET' && req.method !== 'HEAD') return fail(405);
  try {
    const url = new URL(req.url, 'http://localhost');
    const { file, redirect } = await route(decodeURIComponent(url.pathname));
    if (redirect) return res.writeHead(301, { location: redirect + url.search }).end();
    if (!file) return fail(404);
    // Vite asset nomida hash bor — uzoq kesh; qolgani har safar tekshiriladi, yangi deploy darhol ko'rinsin.
    const cache = file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache';
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
      'content-length': (await stat(file)).size,
      'cache-control': cache,
      'x-content-type-options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).on('error', (err) => res.destroy(err)).pipe(res);
  } catch (err) {
    if (err instanceof URIError || err.code === 'ERR_INVALID_URL') return fail(400);
    console.error('Statik server xatosi:', err);
    fail(500);
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.STATIC_PORT || 4341);
  server.listen(port, '127.0.0.1', () => console.log(`Landing va panel: http://127.0.0.1:${port}`));
}
