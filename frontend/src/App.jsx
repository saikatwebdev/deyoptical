import React, { useState, useRef, useEffect, useCallback, lazy, Suspense } from 'react';
import NavBar from './components/NavBar.jsx';
import HeroSection from './components/HeroSection.jsx';
import DoctorPosterSection from './components/DoctorPosterSection.jsx';
import TestimonialsSection from './components/TestimonialsSection.jsx';
import Footer from './components/Footer.jsx';
import OffersFloatingButton from './components/OffersFloatingButton.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';
import Link from './components/Link.jsx';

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
  return (
    <div className="min-h-[70vh] bg-background pt-28 sm:pt-32 pb-16 flex items-center">
      <div className="max-w-xl mx-auto px-4 text-center">
        <span className="material-symbols-outlined text-[48px] text-[#CC0000] mb-3">visibility_off</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-on-surface tracking-tight mb-2">Page not found</h1>
        <p className="text-sm sm:text-base text-secondary mb-6">
          The page you were looking for doesn&apos;t exist or has moved. These pages may help:
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/" onNavigate={() => navigate('home')} className="px-5 py-2.5 rounded-xl bg-[#CC0000] text-white font-bold text-sm hover:bg-[#DC143C] transition-colors">
            Home
          </Link>
          <Link to="/booking" onNavigate={() => navigate('booking')} className="px-5 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-bold text-sm hover:bg-surface-container-highest transition-colors">
            Book Appointment
          </Link>
          <Link to="/lenses" onNavigate={() => navigate('lenses')} className="px-5 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-bold text-sm hover:bg-surface-container-highest transition-colors">
            Lenses &amp; Eyewear
          </Link>
          <Link to="/gallery" onNavigate={() => navigate('gallery')} className="px-5 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-bold text-sm hover:bg-surface-container-highest transition-colors">
            Gallery
          </Link>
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

      {/* Main Content View with mobile safe bottom spacing for the fixed navigation */}
      <main className="flex-1 pb-20 md:pb-0">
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
        className="fixed bottom-20 md:bottom-6 right-5 md:right-6 z-40 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer"
        style={{ background: '#25D366' }}
      >
        <svg viewBox="0 0 32 32" width="28" height="28" fill="white" xmlns="http://www.w3.org/2000/svg">
          <path d="M16.004 2.667C8.637 2.667 2.667 8.636 2.667 16c0 2.344.636 4.627 1.844 6.627L2.667 29.333l6.906-1.812A13.26 13.26 0 0016.004 29.333C23.37 29.333 29.333 23.364 29.333 16S23.37 2.667 16.004 2.667zm0 2.4c5.955 0 10.796 4.84 10.796 10.933 0 6.093-4.841 10.933-10.796 10.933a10.76 10.76 0 01-5.481-1.5l-.389-.232-4.096 1.075 1.095-3.985-.256-.406a10.78 10.78 0 01-1.669-5.885C5.208 9.907 10.05 5.067 16.004 5.067zm-3.063 5.2c-.197 0-.518.074-.79.37-.272.296-1.04 1.016-1.04 2.477s1.065 2.873 1.213 3.07c.148.197 2.07 3.248 5.07 4.428 2.49.983 3.002.787 3.542.737.54-.049 1.74-.712 1.986-1.4.247-.687.247-1.276.173-1.4-.074-.123-.272-.197-.567-.345-.296-.148-1.74-.857-2.012-.955-.271-.099-.468-.148-.665.148-.196.296-.762.955-.934 1.153-.173.197-.345.222-.64.074-.296-.148-1.248-.46-2.378-1.467-.879-.783-1.472-1.75-1.645-2.047-.172-.296-.018-.456.13-.603.133-.133.296-.345.444-.518.148-.173.197-.296.296-.493.099-.197.049-.37-.025-.518-.074-.148-.657-1.618-.912-2.21-.24-.577-.487-.498-.665-.507-.173-.007-.37-.01-.567-.01z" />
        </svg>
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
