import React, { memo } from 'react';
import { useAdminData } from '../context/AdminDataContext.jsx';
import Link from './Link.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { NAV_HREF } from '../seo.js';
import { responsiveImage } from '../utils/images.js';

const QUICK_LINKS = [
  { label: 'Home', target: 'home' },
  { label: 'Visiting Doctors', target: 'doctors' },
  { label: 'Testimonials', target: 'testimonials' },
  { label: 'Gallery', target: 'gallery' },
  { label: 'Book Appointment', target: 'booking' },
  { label: 'Lens & Eyewear', target: 'lenses' },
];

const WHATSAPP_URL =
  'https://wa.me/917551808245?text=Hello%20Dey%20Optical%20(Beliatore)%2C%20I%20would%20like%20to%20enquire%20about%20your%20services%20and%20doctor%20appointments.';

function FooterComponent({ scrollTo, navigate }) {
  const { openAdmin } = useAdminData();
  const year = new Date().getFullYear();

  const handleLinkClick = (target) => {
    if (typeof navigate !== 'function') {
      if (typeof scrollTo === 'function') scrollTo(target);
      return;
    }
    if (target === 'home') {
      navigate('home');
      if (typeof scrollTo === 'function') scrollTo('home');
    } else if (target === 'doctors') {
      navigate('home', 'doctors');
    } else if (target === 'testimonials') {
      navigate('home', 'testimonials');
    } else if (target === 'gallery') {
      navigate('gallery');
    } else if (target === 'booking') {
      navigate('booking');
    } else if (target === 'eyewear' || target === 'lenses') {
      navigate('lenses');
    }
  };

  return (
    // Bottom padding on phones keeps the last row clear of the fixed bottom bar.
    <footer className="on-dark relative overflow-hidden bg-ink pb-[calc(4rem_+_env(safe-area-inset-bottom))] text-white md:pb-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'radial-gradient(70% 50% at 100% 0%, rgba(204,0,0,0.22) 0%, rgba(204,0,0,0) 70%)' }}
      />

      <div className="page-x relative py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-10">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link
              to="/"
              onNavigate={() => handleLinkClick('home')}
              aria-label="Dey Optical home"
              className="group mb-6 inline-flex items-center gap-3 rounded-2xl"
            >
              <span className="inline-flex items-center rounded-2xl bg-white p-2 shadow-soft transition-transform duration-200 group-hover:scale-105">
                <img
                  {...responsiveImage('images/other/newlogo.png', '44px')}
                  alt="Dey Optical logo"
                  className="h-10 w-auto object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span>
                <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-[#FFFF00]">Beliatore Chamber</span>
                <span className="block text-[13px] text-white/60">Bankura, West Bengal</span>
              </span>
            </Link>
            <p className="mb-7 max-w-sm text-[15px] leading-relaxed text-white/65">
              Eye testing and boutique eyewear in Beliatore. Chamber consultations by Dr. Soumen Dandapath &amp; Optom. Apurbo Kumar Patra.
            </p>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">
              <WhatsAppIcon size={18} />
              Chat on WhatsApp
            </a>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h2 className="mb-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/50">Quick Links</h2>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-1">
              {QUICK_LINKS.map((link) => (
                <li key={link.target}>
                  <Link
                    to={NAV_HREF[link.target]}
                    onNavigate={() => handleLinkClick(link.target)}
                    className="group inline-flex min-h-[40px] items-center gap-2 text-[15px] text-white/75 transition-colors duration-200 hover:text-white"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#FFFF00]/50 transition-all duration-200 group-hover:w-3 group-hover:bg-[#FFFF00]" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h2 className="mb-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/50">Contact &amp; Hours</h2>
            <address className="space-y-5 not-italic">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-[#FFFF00]">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
                </span>
                <div>
                  <div className="text-[15px] font-semibold text-white">Dey Optical, Beliatore</div>
                  <div className="mt-0.5 text-[14px] leading-relaxed text-white/60">Super Market Stall No-15 (Near Panchayat), Beliatore, Bankura</div>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-[#FFFF00]">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
                </span>
                <div className="space-y-1.5 text-[14px] leading-relaxed text-white/60">
                  <div><span className="font-medium text-white/85">Store:</span> Mon – Sat: 10:00 AM – 8:00 PM | Sun: 10:30 AM – 3:00 PM</div>
                  <div><span className="font-medium text-[#FFFF00]">Chambers:</span> Sunday (11:30 AM - 1 PM) &bull; Thursday (9:30 AM - 11 AM)</div>
                </div>
              </div>
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-[#FFFF00]">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>call</span>
                </span>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
                  <a href="tel:+917551808245" className="inline-flex min-h-[40px] items-center font-semibold text-white transition-colors duration-200 hover:text-[#FFFF00]">
                    7551808245
                  </a>
                  <span className="text-white/30" aria-hidden="true">/</span>
                  <a href="tel:+919434438460" className="inline-flex min-h-[40px] items-center font-semibold text-white transition-colors duration-200 hover:text-[#FFFF00]">
                    9434438460
                  </a>
                </div>
              </div>
            </address>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      {/* Right gutter keeps the fixed WhatsApp / Offers buttons off this row at the end of the page */}
      <div className="relative border-t border-white/[0.08] pr-[4.75rem] md:pr-[5.5rem] xl:pr-0">
        <div className="page-x flex flex-col items-start justify-between gap-2 py-5 text-[13px] lg:flex-row lg:items-center">
          <div className="flex flex-col gap-1 text-white/50 lg:flex-row lg:gap-2">
            <span suppressHydrationWarning>© {year} Dey Optical. All rights reserved.</span>
            <span className="hidden text-white/20 lg:inline" aria-hidden="true">•</span>
            <span>
              Designed &amp; Developed by{' '}
              <span className="font-semibold text-white/85">Saikat Tunga</span>
            </span>
          </div>
          <div className="-ml-2 flex flex-wrap items-center gap-x-3 text-white/50 lg:ml-0">
            <button
              type="button"
              onClick={openAdmin}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-2 text-[13px] text-white/50 transition-colors duration-200 hover:text-white"
              title="Website Owner &amp; Admin Portal"
            >
              <span className="material-symbols-outlined text-[16px]">lock</span>
              <span>Owner Portal</span>
            </button>
            <span className="hidden text-white/20 lg:inline" aria-hidden="true">•</span>
            <div className="flex items-center gap-1.5 text-[13px]">
              <span className="material-symbols-outlined text-[16px] text-[#FF4D4D]" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
              Crafted with care in Bankura
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default memo(FooterComponent);
