import React, { memo } from 'react';
import { useAdminData } from '../context/AdminDataContext.jsx';
import Link from './Link.jsx';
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
    <footer className="bg-on-background text-inverse-on-surface">
      {/* Top section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <Link to="/" onNavigate={() => handleLinkClick('home')} aria-label="Dey Optical home" className="flex items-center gap-3 mb-5 group focus:outline-none cursor-pointer text-left">
              <div className="bg-white rounded-2xl p-2 sm:p-2.5 shadow-md border border-white/20 inline-flex items-center group-hover:shadow-lg transition-all duration-200 group-hover:scale-105">
                <img
                  {...responsiveImage('images/other/newlogo.png', '44px')}
                  alt="Dey Optical logo"
                  className="h-9 sm:h-11 w-auto object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div>
                <div className="text-[12px] font-bold uppercase tracking-wider text-[#FFFF00]">Beliatore Chamber</div>
                <div className="text-[11px] text-white/60">Bankura, West Bengal</div>
              </div>
            </Link>
            <p className="text-[14px] text-white/60 leading-relaxed mb-5">
              Beliatore's premier optometric centre combining clinical precision with boutique eyewear. Chamber consultations by Dr. Soumen Dandapath &amp; Optom. Apurbo Kumar Patra.
            </p>
            <a
              href="https://wa.me/917551808245?text=Hello%20Dey%20Optical%20(Beliatore)%2C%20I%20would%20like%20to%20enquire%20about%20your%20services%20and%20doctor%20appointments."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-[14px] transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ background: '#25D366', color: '#fff' }}
            >
              <svg viewBox="0 0 32 32" width="18" height="18" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.004 2.667C8.637 2.667 2.667 8.636 2.667 16c0 2.344.636 4.627 1.844 6.627L2.667 29.333l6.906-1.812A13.26 13.26 0 0016.004 29.333C23.37 29.333 29.333 23.364 29.333 16S23.37 2.667 16.004 2.667zm-3.063 7.6c-.197 0-.518.074-.79.37-.272.296-1.04 1.016-1.04 2.477s1.065 2.873 1.213 3.07c.148.197 2.07 3.248 5.07 4.428 2.49.983 3.002.787 3.542.737.54-.049 1.74-.712 1.986-1.4.247-.687.247-1.276.173-1.4-.074-.123-.272-.197-.567-.345-.296-.148-1.74-.857-2.012-.955-.271-.099-.468-.148-.665.148-.196.296-.762.955-.934 1.153-.173.197-.345.222-.64.074-.296-.148-1.248-.46-2.378-1.467-.879-.783-1.472-1.75-1.645-2.047-.172-.296-.018-.456.13-.603.133-.133.296-.345.444-.518.148-.173.197-.296.296-.493.099-.197.049-.37-.025-.518-.074-.148-.657-1.618-.912-2.21-.24-.577-.487-.498-.665-.507-.173-.007-.37-.01-.567-.01z" />
              </svg>
              Chat on WhatsApp
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-[14px] font-bold text-white tracking-widest uppercase mb-5">Quick Links</h2>
            <ul className="space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.target}>
                  <Link
                    to={NAV_HREF[link.target]}
                    onNavigate={() => handleLinkClick(link.target)}
                    className="text-[14px] text-white/60 hover:text-[#FFFF00] transition-colors duration-200 flex items-center gap-2 group cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FFFF00]/40 group-hover:bg-[#FFFF00] transition-colors duration-200" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h2 className="text-[14px] font-bold text-white tracking-widest uppercase mb-5">Contact &amp; Hours</h2>
            <address className="space-y-4 not-italic">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#FFFF00] text-[20px] mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
                <div>
                  <div className="text-[14px] text-white/90 font-semibold">Dey Optical, Beliatore</div>
                  <div className="text-[13px] text-white/60 mt-0.5">Super Market Stall No-15 (Near Panchayat), Beliatore, Bankura</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#FFFF00] text-[20px] mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
                <div className="text-[13px] text-white/60 space-y-0.5">
                  <div><span className="text-white/80">Store:</span> Mon – Sat: 10:00 AM – 8:00 PM | Sun: 10:30 AM – 3:00 PM</div>
                  <div><span className="text-[#FFFF00] font-medium">Chambers:</span> Sunday (11:30 AM - 1 PM) &bull; Thursday (9:30 AM - 11 AM)</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#FFFF00] text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>call</span>
                <div className="flex flex-wrap gap-x-3 text-[14px]">
                  <a href="tel:+917551808245" className="text-white/80 hover:text-[#FFFF00] transition-colors duration-200 font-medium">
                    7551808245
                  </a>
                  <span className="text-white/40">/</span>
                  <a href="tel:+919434438460" className="text-white/80 hover:text-[#FFFF00] transition-colors duration-200 font-medium">
                    9434438460
                  </a>
                </div>
              </div>
            </address>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-[13px]">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-white/50 text-center sm:text-left">
            <span suppressHydrationWarning>© {year} Dey Optical. All rights reserved.</span>
            <span className="hidden sm:inline text-white/20">•</span>
            <span>
              Designed &amp; Developed by{' '}
              <span className="text-white/90 font-semibold hover:text-[#FFFF00] transition-colors">
                Saikat Tunga
              </span>
            </span>
          </div>
          <div className="flex items-center gap-4 text-white/40 flex-wrap justify-center">
            <button
              onClick={openAdmin}
              className="flex items-center gap-1.5 text-white/40 hover:text-white transition-colors duration-200 cursor-pointer text-xs"
              title="Website Owner &amp; Admin Portal"
            >
              <span className="material-symbols-outlined text-[15px]">lock</span>
              <span>Owner Portal</span>
            </button>
            <span className="text-white/20">•</span>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="material-symbols-outlined text-[#CC0000] text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
              Crafted with care in Bankura
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default memo(FooterComponent);
