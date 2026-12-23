import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import Link from './Link.jsx';
import { NAV_HREF } from '../seo.js';
import { responsiveImage } from '../utils/images.js';

const DESKTOP_NAV_LINKS = [
  { label: 'Home', target: 'home' },
  { label: 'Doctors', target: 'doctors' },
  { label: 'Testimonials', target: 'testimonials' },
  { label: 'Gallery', target: 'gallery' },
  { label: 'Eyewear', target: 'lenses' },
];

// Mobile menu: only the destinations the bottom bar doesn't already cover.
const MOBILE_MENU_LINKS = [
  { label: 'Home', target: 'home', href: '/', icon: 'home' },
  { label: 'Visiting Specialist Doctors', target: 'doctors', href: '/#doctors', icon: 'stethoscope' },
  { label: 'Patient Testimonials', target: 'testimonials', href: '/#testimonials', icon: 'reviews' },
];

function NavBarComponent({ scrollTo, navigate, currentPage }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const isScrolled = window.scrollY > 20;
          setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu on an outside tap or Escape. The whole header counts as
  // "inside" so the menu/close button can toggle it without the two fighting.
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setMenuOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const handleNav = useCallback((target) => {
    setMenuOpen(false);
    if (target === 'home') {
      navigate('home');
      if (typeof scrollTo === 'function') scrollTo('home');
    } else if (target === 'doctors') {
      navigate('home', 'doctors');
    } else if (target === 'testimonials') {
      navigate('home', 'testimonials');
    } else if (target === 'gallery') {
      navigate('gallery');
    } else if (target === 'lenses' || target === 'eyewear') {
      navigate('lenses');
    } else if (target === 'booking') {
      navigate('booking');
    }
  }, [navigate, scrollTo]);

  // Transparent only over the home hero; frosted white everywhere else.
  const isSolid = scrolled || currentPage !== 'home' || menuOpen;

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300 ${
        isSolid
          ? 'border-b border-ink/[0.06] bg-white/[0.88] shadow-[0_10px_30px_-22px_rgba(20,20,22,0.45)] backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="page-x">
        <div className={`flex items-center justify-between transition-[height] duration-300 ${scrolled ? 'h-16 md:h-[72px]' : 'h-16 md:h-20'}`}>
          {/* Logo */}
          <Link
            to="/"
            onNavigate={() => handleNav('home')}
            aria-label="Dey Optical home"
            className="group -ml-1 flex items-center gap-2.5 rounded-2xl p-1"
          >
            <span className="flex items-center rounded-xl bg-white p-1 shadow-[0_2px_10px_-4px_rgba(20,20,22,0.35)] ring-1 ring-ink/[0.06] transition-transform duration-200 group-hover:scale-105">
              <img
                {...responsiveImage('images/other/newlogo.png', '40px')}
                alt="Dey Optical logo"
                decoding="async"
                className="h-8 w-auto object-contain sm:h-9"
              />
            </span>
            <span className="flex flex-col text-left leading-tight">
              <span className={`text-[13px] font-bold uppercase tracking-[0.08em] transition-colors ${isSolid ? 'text-ink' : 'text-white'}`}>
                Dey Optical
              </span>
              <span className={`text-[11px] font-medium transition-colors ${isSolid ? 'text-ink/60' : 'text-white/75'}`}>
                Beliatore, Bankura
              </span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            {DESKTOP_NAV_LINKS.map((link) => {
              const isActive =
                (link.target === 'home' && currentPage === 'home') ||
                (link.target === 'gallery' && currentPage === 'gallery') ||
                (link.target === 'lenses' && currentPage === 'lenses');

              return (
                <Link
                  key={link.target}
                  to={NAV_HREF[link.target]}
                  onNavigate={() => handleNav(link.target)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex min-h-[44px] items-center rounded-full px-4 text-[14px] font-semibold transition-colors duration-200 ${
                    isSolid
                      ? isActive ? 'text-ink' : 'text-ink/60 hover:bg-ink/[0.04] hover:text-ink'
                      : isActive ? 'text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${isSolid ? 'bg-primary' : 'bg-[#FFFF00]'}`}
                    />
                  )}
                </Link>
              );
            })}
            <Link
              to="/booking"
              onNavigate={() => handleNav('booking')}
              aria-current={currentPage === 'booking' ? 'page' : undefined}
              className={`btn btn-primary btn-sm ml-3 ${currentPage === 'booking' ? 'ring-2 ring-primary/25 ring-offset-2' : ''}`}
            >
              <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_month</span>
              Book Now
            </Link>
          </nav>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className={`icon-btn md:hidden ${
              isSolid
                ? 'text-ink hover:bg-ink/[0.05]'
                : 'on-dark border border-white/15 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
            }`}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className="material-symbols-outlined text-[24px]">
              {menuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile dropdown (only links the bottom bar doesn't already cover) */}
      <div
        id="mobile-menu"
        className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-out md:hidden ${menuOpen ? 'max-h-96 opacity-100' : 'pointer-events-none max-h-0 opacity-0'}`}
        aria-hidden={!menuOpen}
      >
        <div className="page-x pb-5 pt-1">
          <ul className="overflow-hidden rounded-[1.5rem] border border-ink/[0.06] bg-white shadow-soft">
            {MOBILE_MENU_LINKS.map((item) => {
              const isActive = item.target === 'home' && currentPage === 'home';
              return (
                <li key={item.target} className="border-b border-ink/[0.06] last:border-b-0">
                  <Link
                    to={item.href}
                    onNavigate={() => handleNav(item.target)}
                    tabIndex={menuOpen ? 0 : -1}
                    aria-current={isActive ? 'page' : undefined}
                    className="flex min-h-[56px] items-center gap-3.5 px-4 text-[15px] font-semibold text-ink transition-colors hover:bg-ink/[0.03]"
                  >
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${isActive ? 'bg-primary text-white' : 'bg-primary/[0.08] text-primary'}`}>
                      <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                        {item.icon}
                      </span>
                    </span>
                    <span className="flex-1">{item.label}</span>
                    <span className="material-symbols-outlined text-[20px] text-ink/30">chevron_right</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
}

export default memo(NavBarComponent);
