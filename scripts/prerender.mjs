// Запускается после `vite build`: делает для каждой страницы сайта настоящий HTML-файл
// (с заголовком, описанием и текстом), чтобы поисковики видели содержимое без JavaScript.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, BASE, ALL_ROUTES, routeMeta, canonical } from '../src/seo.js';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const tpl = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const L = (p = '') => BASE + (p ? p.replace(/\/?$/, '/') : '');
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function build(m, noindex = false) {
  let h = tpl;
  const set = (re, val) => {
    if (!re.test(h)) throw new Error('В index.html не найден тег: ' + re);
    h = h.replace(re, () => val);
  };
  set(/<title>[\s\S]*?<\/title>/, `<title>${attr(m.title)}</title>`);
  set(/<meta name="description"[^>]*>/, `<meta name="description" content="${attr(m.description)}" />`);
  set(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${m.url}" />`);
  set(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${attr(m.title)}" />`);
  set(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${attr(m.description)}" />`);
  set(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${m.url}" />`);
  const extra = (noindex ? '<meta name="robots" content="noindex" />\n' : '') + (m.ld ? `<script type="application/ld+json">${JSON.stringify(m.ld)}</script>\n` : '');
  h = h.replace('</head>', () => extra + '  </head>');
  set(/<main id="app-content">\s*<\/main>/, `<main id="app-content">${m.body}</main>`);
  return h;
}

const write = (rel, content) => {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};

for (const route of ALL_ROUTES) {
  write(route === '/' ? 'index.html' : route.slice(1) + '/index.html', build(routeMeta(route, L)));
}

write('404.html', build({
  title: 'Страница не найдена — PDFForge', description: 'Такой страницы на сайте нет.', url: SITE + '/', ld: null,
  body: `<div class="container section" style="text-align:center"><h1>404 — страница не найдена</h1><p><a href="${L()}">На главную</a></p></div>`,
}, true));

const swFile = path.join(dist, 'sw.js'); // у каждой сборки своя версия кэша
if (fs.existsSync(swFile)) fs.writeFileSync(swFile, fs.readFileSync(swFile, 'utf8').replace('__BUILD__', String(Date.now())));

const day = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ALL_ROUTES.map((r) => `  <url><loc>${canonical(r)}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`prerender: готово, страниц: ${ALL_ROUTES.length}, + 404.html, sitemap.xml, robots.txt`);
