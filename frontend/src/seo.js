/**
 * Single source of truth for routes and page-level SEO metadata.
 * Used by the app (client-side title/meta updates on navigation) and by
 * scripts/prerender.mjs (static <head>, JSON-LD and sitemap at build time).
 * Plain data only — no React or browser APIs — so Node can import it directly.
 */

export const SITE_URL = 'https://www.deyoptical.in';
export const SITE_NAME = 'Dey Optical';
export const DEFAULT_OG_IMAGE = '/images/social/og-image.jpg';

// Business facts exactly as published on the site (Footer / BookingSection).
export const BUSINESS = {
  name: 'Dey Optical',
  alternateName: 'Dey Optical Beliatore',
  description:
    'Optical shop and eye clinic in Beliatore, Bankura offering computerised eye tests, visiting eye specialist chambers, prescription lenses and eyewear.',
  telephone: ['+91-7551808245', '+91-9434438460'],
  streetAddress: 'Super Market Stall No-15, Near Panchayat',
  addressLocality: 'Beliatore',
  addressRegion: 'West Bengal',
  addressCountry: 'IN',
  district: 'Bankura',
  mapUrl: 'https://maps.google.com/?q=Dey+Optical+Beliatore+Bankura',
  logo: '/icon-512.png',
  openingHours: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:00', closes: '20:00' },
    { days: ['Sunday'], opens: '10:30', closes: '15:00' },
  ],
};

/** Indexable pages, in navigation order. `page` matches App.jsx's page keys. */
export const ROUTES = [
  {
    page: 'home',
    path: '/',
    title: 'Dey Optical Beliatore | Eye Clinic & Optical Shop in Bankura',
    description:
      'Dey Optical, Beliatore (Bankura): computerised eye tests, visiting eye specialist chambers, ZEISS & Essilor lenses and designer frames. Book on WhatsApp.',
    breadcrumb: null,
    changefreq: 'weekly',
    priority: '1.0',
  },
  {
    page: 'booking',
    path: '/booking',
    title: 'Book an Eye Appointment in Beliatore | Dey Optical',
    description:
      'Book an eye check-up at Dey Optical, Beliatore. See visiting eye specialist chamber days and timings, or request a shop and clinic visit on WhatsApp.',
    breadcrumb: 'Appointment Booking',
    changefreq: 'weekly',
    priority: '0.9',
  },
  {
    page: 'lenses',
    path: '/lenses',
    title: 'Lenses & Eyewear: Frames, Sunglasses, Blue-Cut | Dey Optical',
    description:
      'Eyeglasses, UV400 sunglasses, designer frames, kids eyewear, blue-cut and progressive lenses from ZEISS, Essilor and Nova at Dey Optical, Beliatore.',
    breadcrumb: 'Lenses & Eyewear',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    page: 'gallery',
    path: '/gallery',
    title: 'Photo Gallery: Our Clinic & Eyewear | Dey Optical Beliatore',
    description:
      'Photos from inside Dey Optical, Beliatore (Bankura): our eye testing room, lens edging lab, frame showcase and the eyewear collection you can try in store.',
    breadcrumb: 'Photo Gallery',
    changefreq: 'monthly',
    priority: '0.7',
  },
];

export const NOT_FOUND = {
  page: 'notfound',
  title: 'Page Not Found | Dey Optical',
  description: 'The page you were looking for could not be found. Visit the Dey Optical home page.',
};

/** Paths that should resolve to another page (kept in sync with vercel.json redirects). */
export const PATH_ALIASES = { '/eyewear': '/lenses' };

export function routeForPage(page) {
  return ROUTES.find((r) => r.page === page) || null;
}

export function pageForPath(pathname = '/') {
  let p = (pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  if (p === '/index.html') p = '/';
  if (PATH_ALIASES[p]) p = PATH_ALIASES[p];
  const route = ROUTES.find((r) => r.path === p);
  return route ? route.page : NOT_FOUND.page;
}

/** href for the navigation targets used by NavBar / Footer / MobileBottomNav. */
export const NAV_HREF = {
  home: '/',
  doctors: '/#doctors',
  testimonials: '/#testimonials',
  booking: '/booking',
  gallery: '/gallery',
  lenses: '/lenses',
  eyewear: '/lenses',
};

export function canonicalUrl(path) {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}
