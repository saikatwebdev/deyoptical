import React, { useState, useRef, useEffect, useCallback, lazy, Suspense } from 'react';
import NavBar from './components/NavBar.jsx';
import HeroSection from './components/HeroSection.jsx';
import DoctorPosterSection from './components/DoctorPosterSection.jsx';
import TestimonialsSection from './components/TestimonialsSection.jsx';
import Footer from './components/Footer.jsx';
import OffersFloatingButton from './components/OffersFloatingButton.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';
import Link from './components/Link.jsx';
import WhatsAppIcon from './components/WhatsAppIcon.jsx';

import BookingPage from './pages/BookingPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import LensPage from './pages/LensPage.jsx';

import { AdminDataProvider, useAdminData } from './context/AdminDataContext.jsx';
import { initScrollAnimations } from './utils/animations.js';
import {
  NOT_FOUND,
  pageForPath,
  routeForPage,
  canonicalUrl,
} from './seo.js';

// The admin panel is only needed by the shop owner — keep it out of the visitor bundle.
const AdminPanelModal = lazy(() => import('./components/AdminPanelModal.jsx'));

const LEGACY_HASH_PAGES = { booking: 'booking', gallery: 'gallery', lenses: 'lenses', eyewear: 'lenses' };

/** Current page from the URL path (the hash is handled separately after hydration). */
const pageFromLocation = () =>
  typeof window === 'undefined' ? 'home' : pageForPath(window.location.pathname);

/** Keep <title>, description, canonical and social tags in step with client-side navigation. */
const syncHeadForPage = (page) => {
  const route = routeForPage(page);
  const title = route ? route.title : NOT_FOUND.title;
  const description = route ? route.description : NOT_FOUND.description;
  document.title = title;
  const setAttr = (selector, attr, value) => {
    const el = document.head.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };
  setAttr('meta[name="description"]', 'content', description);
  setAttr('meta[property="og:title"]', 'content', title);
  setAttr('meta[property="og:description"]', 'content', description);
  setAttr('meta[name="twitter:title"]', 'content', title);
  setAttr('meta[name="twitter:description"]', 'content', description);
  if (route) {
    setAttr('link[rel="canonical"]', 'href', canonicalUrl(route.path));
    setAttr('meta[property="og:url"]', 'content', canonicalUrl(route.path));
  }
};

function NotFoundPage({ navigate }) {
  const links = [
    { to: "/booking", page: "booking", label: "Book Appointment", icon: "calendar_month" },
    { to: "/lenses", page: "lenses", label: "Lenses & Eyewear", icon: "visibility" },
    { to: "/gallery", page: "gallery", label: "Gallery", icon: "photo_library" },
  ];
  return (
    <div className="flex min-h-[80vh] items-center bg-mist pb-16 pt-28 sm:pt-32">
      <div className="page-x">
        <div className="card mx-auto max-w-xl p-7 text-center sm:p-10">
          <span className="icon-tile mx-auto mb-5 h-14 w-14">
            <span className="material-symbols-outlined text-[30px]">visibility_off</span>
          </span>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink sm:text-[34px]">Page not found</h1>
          <p className="lead mx-auto mt-2 max-w-md">
            The page you were looking for doesn&apos;t exist or has moved. These pages may help:
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <Link to="/" onNavigate={() => navigate("home")} className="btn btn-primary sm:col-span-2">
              <span className="material-symbols-outlined text-[20px]">home</span>
              Home
            </Link>
            {links.map((l) => (
              <Link key={l.page} to={l.to} onNavigate={() => navigate(l.page)} className="btn btn-light last:sm:col-span-2">
                <span className="material-symbols-outlined text-[20px] text-primary">{l.icon}</span>
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MainApp({ initialPage }) {
  const [currentPage, setCurrentPage] = useState(() => initialPage || pageFromLocation());
  const { isAdminOpen } = useAdminData();

  const homeRef = useRef(null);
  const doctorsRef = useRef(null);
  const testimonialsRef = useRef(null);

  // Smooth scroll handler for homepage sections
  const scrollTo = useCallback((section) => {
    const refMap = {
      home: homeRef.current,
      doctors: doctorsRef.current,
      testimonials: testimonialsRef.current,
    };
    const target = refMap[section];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Central page navigation function (supports browser history & URL syncing)
  const navigate = useCallback((page, section) => {
    setCurrentPage(page);

    const targetPath = routeForPage(page)?.path || '/';

    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }

    if (page === 'home') {
      if (section) {
        setTimeout(() => {
          scrollTo(section);
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [scrollTo]);

  // Legacy hash links (/#booking, /#gallery, /#lenses) → move to the clean, indexable URL.
  useEffect(() => {
    const hash = (window.location.hash || '').toLowerCase().replace(/^#\/?/, '');
    const legacyPage = LEGACY_HASH_PAGES[hash];
    if (legacyPage && pageFromLocation() === 'home') {
      const route = routeForPage(legacyPage);
      window.history.replaceState(null, '', route.path);
      setCurrentPage(legacyPage);
    }
  }, []);

  // Keep document head in sync after client-side navigation
  useEffect(() => {
    syncHeadForPage(currentPage);
  }, [currentPage]);

  // Listen for browser Back/Forward navigation
  useEffect(() => {
    const handleUrlChange = () => {
      if (window.location.hash.toLowerCase() === '#admin') return;
      const hash = (window.location.hash || '').toLowerCase().replace(/^#\/?/, '');
      const fromPath = pageFromLocation();
      if (fromPath === 'home' && LEGACY_HASH_PAGES[hash]) {
        const legacyPage = LEGACY_HASH_PAGES[hash];
        window.history.replaceState(null, '', routeForPage(legacyPage).path);
        setCurrentPage(legacyPage);
        return;
      }
      setCurrentPage(fromPath);
    };
    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  // Re-run scroll animations when page view changes
  useEffect(() => {
    const cleanup = initScrollAnimations();
    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, [currentPage]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-on-surface">
      {/* Top Navigation Bar (Desktop remains identical; Mobile avoids duplicate links) */}
      <NavBar scrollTo={scrollTo} navigate={navigate} currentPage={currentPage} />

      {/* Main content (the footer carries the bottom-bar spacing on phones) */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <>
            <section ref={homeRef} id="home">
              <HeroSection scrollTo={scrollTo} navigate={navigate} />
            </section>

            <section ref={doctorsRef} id="doctors">
              <DoctorPosterSection scrollTo={scrollTo} />
            </section>

            <section ref={testimonialsRef} id="testimonials">
              <TestimonialsSection />
            </section>
          </>
        )}

        {currentPage === 'booking' && (
          <BookingPage navigate={navigate} />
        )}

        {currentPage === 'gallery' && (
          <GalleryPage navigate={navigate} />
        )}

        {currentPage === 'lenses' && (
          <LensPage navigate={navigate} />
        )}

        {currentPage === NOT_FOUND.page && (
          <NotFoundPage navigate={navigate} />
        )}
      </main>

      {/* Footer */}
      <Footer scrollTo={scrollTo} navigate={navigate} />

      {/* Mobile Fixed Bottom Navigation Bar (md:hidden) */}
      <MobileBottomNav currentPage={currentPage} navigate={navigate} />

      {/* WhatsApp Floating Button — elevated above bottom navigation bar on mobile */}
      <a
        href="https://wa.me/917551808245?text=Hello%20Dey%20Optical%20(Beliatore)%2C%20I%20would%20like%20to%20enquire%20about%20your%20services%20and%20doctor%20appointments."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-20 right-5 z-40 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_14px_30px_-10px_rgba(18,140,74,0.75)] ring-4 ring-white/70 transition-transform duration-200 hover:scale-105 active:scale-95 md:bottom-6 md:right-6"
      >
        <WhatsAppIcon size={28} />
      </a>

      {/* Offers Floating Button */}
      <OffersFloatingButton />

      {/* Admin Panel Modal (loaded on demand) */}
      {isAdminOpen && (
        <Suspense fallback={null}>
          <AdminPanelModal />
        </Suspense>
      )}
    </div>
  );
}

/**
 * @param {object}  props
 * @param {string}  [props.initialPage]  Page key to render (server-side prerender passes this).
 * @param {object}  [props.initialData]  Build-time snapshot of doctors / gallery / offers.
 */
export default function App({ initialPage, initialData } = {}) {
  return (
    <AdminDataProvider initialData={initialData}>
      <MainApp initialPage={initialPage} />
    </AdminDataProvider>
  );
}
