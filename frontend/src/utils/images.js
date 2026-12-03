import manifest from '../data/imageManifest.json';

/**
 * Root-relative URL for a public asset. Image paths in the code and in MongoDB are
 * stored relative ("images/x.png"); on nested routes such as /booking a relative
 * URL can resolve to the wrong folder, so always serve from the site root.
 * data:, blob: and absolute URLs are returned untouched.
 */
export function assetUrl(src) {
  if (!src || typeof src !== 'string') return src;
  if (/^(data:|blob:|https?:|\/\/)/i.test(src)) return src;
  return `/${src.replace(/^\.?\/+/, '')}`;
}

/**
 * Props for an <img> pointing at a locally hosted image: a WebP src, a srcset of
 * the responsive variants produced by `npm run images`, the given `sizes`, and the
 * intrinsic width/height so the browser can reserve space (prevents layout shift).
 * Unknown images (uploaded base64, external URLs) fall back to a plain src.
 */
export function responsiveImage(src, sizes = '100vw') {
  if (!src || typeof src !== 'string') return { src };
  const key = src.replace(/^\.?\/+/, '');
  const entry = manifest[key];
  if (!entry) return { src: assetUrl(src) };

  const base = `/${key.replace(/\.(png|jpe?g)$/i, '')}`;
  const largest = entry.v[entry.v.length - 1];
  return {
    src: `${base}-${largest}.webp`,
    srcSet: entry.v.map((w) => `${base}-${w}.webp ${w}w`).join(', '),
    sizes,
    width: largest,
    height: Math.round((entry.h * largest) / entry.w),
  };
}
