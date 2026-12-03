/**
 * Static site generation (SSG) for Dey Optical.
 *
 * Runs after `vite build` (client) and `vite build --ssr` (server bundle):
 *   1. Fetches a snapshot of doctors / gallery / offers from the live API
 *      (VITE_API_URL) so the HTML contains real content. Falls back to the
 *      empty, client-loaded state if the API is unreachable.
 *   2. Server-renders every route to static HTML with its own <title>, meta
 *      description, canonical, Open Graph / Twitter tags and JSON-LD.
 *   3. Writes dist/<route>.html (served at clean URLs via vercel.json),
 *      dist/404.html and dist/sitemap.xml.
 */
import { readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';
import {
  ROUTES,
  NOT_FOUND,
  SITE_URL,
  SITE_NAME,
  BUSINESS,
  DEFAULT_OG_IMAGE,
  canonicalUrl,
} from '../src/seo.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SSR_DIR = path.join(ROOT, 'dist-ssr');

const abs = (p) => (p.startsWith('http') ? p : `${SITE_URL}${p.startsWith('/') ? '' : '/'}${p}`);
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);
const jsonForScript = (obj) =>
  JSON.stringify(obj).replace(/</g, '\\u003c').split(LS).join('\\u2028').split(PS).join('\\u2029');

// ── 1. Data snapshot ─────────────────────────────────────────────────────────
const env = { ...loadEnv('production', ROOT, 'VITE_'), ...process.env };
const API_URL = (env.VITE_API_URL || '').replace(/\/+$/, '');

async function fetchList(apiPath) {
  const res = await fetch(`${API_URL}${apiPath}`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  if (!body.success || !Array.isArray(body.data)) throw new Error('unexpected response shape');
  return body.data;
}

async function loadSnapshot() {
  if (!API_URL) {
    console.warn('⚠️  VITE_API_URL not set — prerendering without database snapshot.');
    return {};
  }
  const snapshot = {};
  const tasks = {
    doctors: () => fetchList('/api/doctors'),
    offers: () => fetchList('/api/offers'),
    // Uploaded photos are stored as base64 data URLs; embedding them would bloat the
    // HTML, so only URL-based photos go into the snapshot. The live API adds the rest.
    gallery: async () => (await fetchList('/api/gallery')).filter((g) => typeof g.img === 'string' && !g.img.startsWith('data:')),
  };
  await Promise.all(
    Object.entries(tasks).map(async ([key, fn]) => {
      try {
        snapshot[key] = await fn();
        console.log(`✓ snapshot ${key}: ${snapshot[key].length} item(s)`);
      } catch (err) {
        console.warn(`⚠️  snapshot ${key} skipped (${err.message}) — will load client-side.`);
      }
    })
  );
  return snapshot;
}

// ── 2. Head tags & structured data ───────────────────────────────────────────
const manifest = JSON.parse(await readFile(path.join(ROOT, 'src', 'data', 'imageManifest.json'), 'utf8'));

function heroPreload() {
  const key = 'images/carousel/hero-carousel-1.png';
  const entry = manifest[key];
  if (!entry) return '';
  const base = `/${key.replace(/\.png$/, '')}`;
  const srcset = entry.v.map((w) => `${base}-${w}.webp ${w}w`).join(', ');
  return `<link rel="preload" as="image" type="image/webp" imagesrcset="${srcset}" imagesizes="100vw" fetchpriority="high">`;
}

function businessSchema() {
  return {
    '@type': 'Optician',
    '@id': `${SITE_URL}/#business`,
    name: BUSINESS.name,
    alternateName: BUSINESS.alternateName,
    description: BUSINESS.description,
    url: `${SITE_URL}/`,
    logo: abs(BUSINESS.logo),
    image: [abs(DEFAULT_OG_IMAGE)],
    telephone: BUSINESS.telephone[0],
    contactPoint: BUSINESS.telephone.map((telephone) => ({
      '@type': 'ContactPoint',
      telephone,
      contactType: 'customer service',
      areaServed: 'IN',
    })),
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.streetAddress,
      addressLocality: BUSINESS.addressLocality,
      addressRegion: BUSINESS.addressRegion,
      addressCountry: BUSINESS.addressCountry,
    },
    areaServed: [
      { '@type': 'Place', name: `${BUSINESS.addressLocality}, ${BUSINESS.district}` },
      { '@type': 'AdministrativeArea', name: `${BUSINESS.district} district, ${BUSINESS.addressRegion}` },
    ],
    hasMap: BUSINESS.mapUrl,
    openingHoursSpecification: BUSINESS.openingHours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days.map((d) => `https://schema.org/${d}`),
      opens: h.opens,
      closes: h.closes,
    })),
  };
}

function structuredData(route) {
  const url = canonicalUrl(route.path);
  const graph = [
    businessSchema(),
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#business` },
    },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: route.title,
      description: route.description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#business` },
      primaryImageOfPage: { '@type': 'ImageObject', url: abs(DEFAULT_OG_IMAGE), width: 1200, height: 630 },
      ...(route.breadcrumb ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    },
  ];
  if (route.breadcrumb) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: route.breadcrumb, item: url },
      ],
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

function headTags(route) {
  const isNotFound = !route.path;
  const tags = [];
  if (isNotFound) {
    tags.push('<meta name="robots" content="noindex, follow">');
  } else {
    const url = canonicalUrl(route.path);
    const image = abs(DEFAULT_OG_IMAGE);
    tags.push(
      '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">',
      `<link rel="canonical" href="${url}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
      `<meta property="og:locale" content="en_IN">`,
      `<meta property="og:title" content="${esc(route.title)}">`,
      `<meta property="og:description" content="${esc(route.description)}">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:image" content="${image}">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
      `<meta property="og:image:alt" content="Inside Dey Optical, Beliatore">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:title" content="${esc(route.title)}">`,
      `<meta name="twitter:description" content="${esc(route.description)}">`,
      `<meta name="twitter:image" content="${image}">`,
      `<script type="application/ld+json">${jsonForScript(structuredData(route))}</script>`
    );
  }
  if (route.page === 'home') tags.push(heroPreload());
  return tags.filter(Boolean).join('\n  ');
}

// ── 3. Self-host the subset icon font ────────────────────────────────────────
// The Google Fonts stylesheet is render-blocking and needs two extra cross-origin
// connections. Download the (already subset) font once at build time, serve it
// from /assets and inline the tiny @font-face rule. Falls back to the link on error.
async function selfHostIconFont(html) {
  const linkRe = /<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com\/css2\?family=Material\+Symbols[^"]+)">/;
  const m = html.match(linkRe);
  if (!m) return html;
  try {
    const cssUrl = m[1].replace(/&amp;/g, '&');
    const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
    const css = await (await fetch(cssUrl, { headers: { 'User-Agent': ua }, signal: AbortSignal.timeout(15000) })).text();
    const fontUrl = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/)?.[1];
    if (!fontUrl) throw new Error('no font URL in Google CSS');
    const res = await fetch(fontUrl, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`font HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const hash = createHash('sha256').update(buf).digest('hex').slice(0, 10);
    const file = `material-symbols-${hash}.woff2`;
    await writeFile(path.join(DIST, 'assets', file), buf);
    const fontFace = css
      .match(/@font-face\s*\{[\s\S]*?\}/)[0]
      .replace(fontUrl, `/assets/${file}`)
      .replace(/\s+/g, ' ');
    console.log(`✓ icon font self-hosted (${(buf.length / 1024).toFixed(1)} KB) → /assets/${file}`);
    return html
      .replace(/\s*<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">/, '')
      .replace(/\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/, '')
      .replace(
        m[0],
        `<link rel="preload" as="font" type="font/woff2" href="/assets/${file}" crossorigin>\n  <style>${fontFace}</style>`
      );
  } catch (err) {
    console.warn(`⚠️  icon font not self-hosted (${err.message}) — keeping Google Fonts link.`);
    return html;
  }
}

// ── 4. Render ───────────────────────────────────────────────────────────────
const template = await selfHostIconFont(await readFile(path.join(DIST, 'index.html'), 'utf8'));
const { render } = await import(pathToFileURL(path.join(SSR_DIR, 'entry-server.js')).href);
const snapshot = await loadSnapshot();


function buildPage(route) {
  const appHtml = render(route.page, snapshot);
  if (!appHtml || appHtml.length < 500) throw new Error(`Prerender of "${route.page}" produced no markup`);

  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(route.description)}">`)
    .replace('<!--app-head-->', headTags(route))
    .replace('<!--app-html-->', appHtml)
    .replace(
      '<div id="root">',
      `<script id="__DEY_DATA__" type="application/json">${jsonForScript(snapshot)}</script>\n  <div id="root">`
    );
}

for (const route of ROUTES) {
  const file = route.path === '/' ? 'index.html' : `${route.path.slice(1)}.html`;
  await writeFile(path.join(DIST, file), buildPage(route));
  console.log(`✓ prerendered ${route.path.padEnd(9)} → dist/${file}`);
}
await writeFile(path.join(DIST, '404.html'), buildPage({ ...NOT_FOUND, path: null }));
console.log('✓ prerendered 404       → dist/404.html');

// ── 5. Sitemap ──────────────────────────────────────────────────────────────
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map(
  (r) => `  <url>
    <loc>${canonicalUrl(r.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
).join('\n')}
</urlset>
`;
await writeFile(path.join(DIST, 'sitemap.xml'), sitemap);
console.log(`✓ sitemap.xml with ${ROUTES.length} URLs`);

await rm(SSR_DIR, { recursive: true, force: true });
