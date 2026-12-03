/**
 * Collects every Material Symbols icon name used in src/ so the Google Fonts
 * request can be subset with `icon_names=` (only those glyphs are downloaded).
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const NAME = /^[a-z][a-z0-9_]{1,40}$/;

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (/\.(jsx?|tsx?)$/.test(e.name)) out.push(full);
  }
  return out;
}

export async function collectIconNames(srcDir) {
  const names = new Set();
  for (const file of await walk(srcDir)) {
    const code = await readFile(file, 'utf8');
    // 1) Children of <span className="material-symbols-outlined ...">…</span>
    const spanRe = /material-symbols-outlined[^>]*>([\s\S]*?)<\/span>/g;
    let m;
    while ((m = spanRe.exec(code))) {
      const inner = m[1];
      const text = inner.replace(/\{[\s\S]*?\}/g, ' ').trim();
      if (NAME.test(text)) names.add(text);
      // string literals inside JSX expressions, e.g. {open ? 'close' : 'menu'}
      for (const lit of inner.matchAll(/['"]([a-z][a-z0-9_]+)['"]/g)) names.add(lit[1]);
    }
    // 2) Icon values in data/props: icon: 'x', icon="x", Icon: "x", ICON_MAP values
    for (const lit of code.matchAll(/\bicon\w*\s*[:=]\s*\{?\s*['"]([a-z][a-z0-9_]+)['"]/gi)) names.add(lit[1]);
    const mapRe = /ICON_MAP\s*=\s*\{([\s\S]*?)\}/g;
    while ((m = mapRe.exec(code))) {
      for (const lit of m[1].matchAll(/:\s*['"]([a-z][a-z0-9_]+)['"]/g)) names.add(lit[1]);
    }
    // 3) Fallbacks like `|| 'eyeglasses'` directly inside icon spans are covered by (1).
  }
  return [...names].filter((n) => NAME.test(n)).sort();
}

if (process.argv[1] && process.argv[1].endsWith('icon-names.mjs')) {
  const list = await collectIconNames(path.resolve('src'));
  console.log(list.length, 'icons');
  console.log(list.join(','));
}
