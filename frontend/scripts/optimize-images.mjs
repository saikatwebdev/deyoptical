/**
 * Generates responsive WebP variants for every PNG/JPG under public/images
 * and writes src/data/imageManifest.json, which the <OptimizedImage> helper
 * reads to build srcset/sizes and intrinsic width/height.
 *
 * Originals are kept untouched: gallery records stored in MongoDB still
 * reference them, and they remain a fallback for any unknown path.
 *
 * Run manually after adding or replacing images:   npm run images
 */
import { readdir, mkdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');
const MANIFEST = path.join(ROOT, 'src', 'data', 'imageManifest.json');

// Target widths per folder, based on how large each image is actually rendered.
const WIDTHS = {
  carousel: [480, 768, 1024],
  about: [480, 768, 1024],
  facilities: [480, 800, 1024],
  services: [400, 640],
  testimonials: [400, 800],
  doctors: [280],
  other: [96, 192, 384],
};
const DEFAULT_WIDTHS = [480, 960];
const QUALITY = 78;

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'social') out.push(...(await walk(full)));
    }
    else if (/\.(png|jpe?g)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

const manifest = {};
let before = 0;
let after = 0;

for (const file of await walk(IMAGES_DIR)) {
  const rel = path.relative(PUBLIC_DIR, file).split(path.sep).join('/'); // images/x/y.png
  const folder = rel.split('/')[1];
  const meta = await sharp(file).metadata();
  const widths = [...new Set((WIDTHS[folder] || DEFAULT_WIDTHS).map((w) => Math.min(w, meta.width)))];
  const base = file.replace(/\.(png|jpe?g)$/i, '');
  const variants = [];

  for (const w of widths) {
    const outFile = `${base}-${w}.webp`;
    await sharp(file)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 6, alphaQuality: 90 })
      .toFile(outFile);
    after += (await stat(outFile)).size;
    variants.push(w);
  }
  before += (await stat(file)).size;

  manifest[rel] = { w: meta.width, h: meta.height, v: variants };
  console.log(`${rel}  ${meta.width}x${meta.height}  ->  ${variants.join(', ')}w`);
}

// Favicons, touch icon and social share image (generated from existing brand assets).
const logo = path.join(IMAGES_DIR, 'other', 'newlogo.png');
const iconBg = { r: 255, g: 255, b: 255, alpha: 1 };
await sharp(logo).resize(32, 32, { fit: 'contain', background: iconBg }).png().toFile(path.join(PUBLIC_DIR, 'favicon-32.png'));
await sharp(logo).resize(192, 192, { fit: 'contain', background: iconBg }).png().toFile(path.join(PUBLIC_DIR, 'icon-192.png'));
await sharp(logo).resize(512, 512, { fit: 'contain', background: iconBg }).png().toFile(path.join(PUBLIC_DIR, 'icon-512.png'));
await sharp(logo).resize(180, 180, { fit: 'contain', background: iconBg }).png().toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));

await mkdir(path.join(IMAGES_DIR, 'social'), { recursive: true });
await sharp(path.join(IMAGES_DIR, 'carousel', 'hero-carousel-1.png'))
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(IMAGES_DIR, 'social', 'og-image.jpg'));

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`\nOriginals: ${(before / 1048576).toFixed(1)} MB  ->  all WebP variants: ${(after / 1048576).toFixed(1)} MB`);
console.log(`Manifest written to ${path.relative(ROOT, MANIFEST)}`);
