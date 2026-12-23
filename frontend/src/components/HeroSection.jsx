import React, { useState, useEffect, useRef, memo } from 'react';
import { animateStagger, prefersReducedMotion } from '../utils/animations.js';
import { responsiveImage } from '../utils/images.js';
import Link from './Link.jsx';

const CAROUSEL_IMAGES = [
  { src: 'images/carousel/hero-carousel-1.png', label: 'Precision Diagnostic Suite' },
  { src: 'images/carousel/hero-carousel-2.png', label: 'High-Index Lens Edging Lab' },
  { src: 'images/carousel/hero-carousel-3.png', label: 'Curated Acetate Showcase' },
  { src: 'images/carousel/hero-carousel-4.png', label: 'Pediatric Vision Care' },
  { src: 'images/carousel/hero-carousel-5.png', label: 'Modern Spectacle Fitting' },
];

const CHECKLIST = [
  'Computerized Auto-Refraction & Slit-Lamp Examination',
  'Free-Form Digital Progressive Lens Fabrication',
  'Pediatric & Post-Op Refractive Correction',
  'Premium Frame Fitting & Optical Dispensing',
  'ZEISS, Essilor Crizal & Nova Lens Range',
];

const TYPEWRITER_PHRASE = "You'll Like It.";

/**
 * Isolated Typewriter leaf component.
 * Prevents the entire full-page HeroSection from re-rendering every 60-110ms.
 */
const TypewriterHeadline = memo(function TypewriterHeadline() {
  const [typewriterText, setTypewriterText] = useState(TYPEWRITER_PHRASE);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer;

    if (!isDeleting && typewriterText === TYPEWRITER_PHRASE) {
      timer = setTimeout(() => {
        setIsDeleting(true);
      }, 2200);
    } else if (isDeleting && typewriterText === '') {
      timer = setTimeout(() => {
        setIsDeleting(false);
      }, 500);
    } else {
      const stepSpeed = isDeleting ? 60 : 110;
      timer = setTimeout(() => {
        setTypewriterText((prev) =>
          isDeleting
            ? TYPEWRITER_PHRASE.slice(0, prev.length - 1)
            : TYPEWRITER_PHRASE.slice(0, prev.length + 1)
        );
      }, stepSpeed);
    }

    return () => clearTimeout(timer);
  }, [typewriterText, isDeleting]);

  return (
    <span className="inline-flex items-center min-h-[1.15em] align-baseline whitespace-nowrap">
      <span
        className="text-transparent bg-clip-text"
        style={{ backgroundImage: 'linear-gradient(135deg, #FFFF00, #FFF500)' }}
      >
        {typewriterText || '\u200B'}
      </span>
      {/* Moving strand (blinking typewriter cursor) */}
      <span
        aria-hidden="true"
        className="inline-block w-[3px] sm:w-[4px] md:w-[5px] h-[0.82em] bg-gradient-to-b from-[#FFFF00] to-[#FACC15] ml-1 sm:ml-1.5 rounded-full shadow-[0_0_12px_rgba(255,255,0,0.9)] align-middle typewriter-cursor flex-shrink-0"
      />
    </span>
  );
});

/**
 * Isolated StatsStrip leaf component.
 * Performs synchronized count-up animation when scrolling into viewport.
 * Triggers exactly once per page visit.
 */
const StatsStrip = memo(function StatsStrip() {
  const containerRef = useRef(null);
  // Start with the final values so server-rendered HTML (and crawlers) see the real
  // figures; the count-up resets to 0 only once the strip scrolls into view.
  const [counts, setCounts] = useState({
    exp: 32,
    eyes: 10000,
    accuracy: 100,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      setCounts({ exp: 32, eyes: 10000, accuracy: 100 });
      const items = el.querySelectorAll('.stat-item');
      items.forEach((item) => {
        item.style.opacity = '1';
        item.style.transform = 'none';
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          // Trigger once and disconnect immediately so it never replays
          observer.disconnect();

          // Animate the items entrance (fade up with subtle stagger)
          const items = el.querySelectorAll('.stat-item');
          animateStagger(items, { delay: 60, duration: 550 });

          // Start synchronized count-up animation
          const DURATION = 2000;
          let startTimestamp = null;
          let rafId = null;

          const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const elapsed = timestamp - startTimestamp;
            const progress = Math.min(elapsed / DURATION, 1);
            // Ease-out cubic: smooth acceleration followed by graceful deceleration
            const ease = 1 - Math.pow(1 - progress, 3);

            setCounts({
              exp: Math.round(ease * 32),
              eyes: Math.round(ease * 10000),
              accuracy: Math.round(ease * 100),
            });

            if (progress < 1) {
              rafId = requestAnimationFrame(step);
            } else {
              setCounts({ exp: 32, eyes: 10000, accuracy: 100 });
            }
          };

          rafId = requestAnimationFrame(step);
        }
      },
      {
        threshold: 0.15,
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  const stats = [
    {
      icon: 'workspace_premium',
      displayValue: `${counts.exp}+`,
      label: 'Years Experience',
    },
    {
      icon: 'favorite',
      displayValue: `${counts.eyes.toLocaleString('en-IN')}+`,
      label: 'Happy Eyes',
    },
    {
      icon: 'science',
      displayValue: 'Certified',
      label: 'In-House Lab',
    },
    {
      icon: 'verified',
      displayValue: `${counts.accuracy}%`,
      label: 'Accurate Testing',
    },
  ];

  return (
    <div className="bg-[#CC0000] py-10 overflow-hidden border-y border-[#DC143C]/40">
      <div
        ref={containerRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="stat-item opacity-0 flex flex-col items-center text-center group"
          >
            <span
              className="material-symbols-outlined text-[#FFFF00] text-[28px] mb-2 group-hover:scale-110 transition-transform duration-200"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {stat.icon}
            </span>
            <span className="text-[32px] font-bold text-white tracking-tight leading-none tabular-nums min-h-[32px] flex items-center justify-center">
              {stat.displayValue}
            </span>
            <span className="text-[13px] font-medium text-white/85 mt-1">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});

function HeroSectionComponent({ scrollTo, navigate }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  // Only the first slide is in the initial HTML; the rest are added after the page
  // has loaded so they never compete with the LCP image for bandwidth.
  const [showAllSlides, setShowAllSlides] = useState(false);

  const handleBookingClick = () => {
    if (typeof navigate === 'function') navigate('booking');
    else if (typeof scrollTo === 'function') scrollTo('booking');
  };

  const handleGalleryClick = () => {
    if (typeof navigate === 'function') navigate('gallery');
    else if (typeof scrollTo === 'function') scrollTo('gallery');
  };

  useEffect(() => {
    let idleId;
    const reveal = () => {
      idleId = (window.requestIdleCallback || ((cb) => setTimeout(cb, 200)))(() => setShowAllSlides(true));
    };
    if (document.readyState === 'complete') reveal();
    else window.addEventListener('load', reveal, { once: true });
    return () => {
      window.removeEventListener('load', reveal);
      if (idleId && window.cancelIdleCallback) window.cancelIdleCallback(idleId);
    };
  }, []);

  // One timeout per slide (rather than a fixed interval) so a manual tap restarts the
  // timer and the mobile progress bar stays in sync with the slide.
  useEffect(() => {
    if (!showAllSlides) return undefined;
    const timer = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 4500);
    return () => clearTimeout(timer);
  }, [showAllSlides, currentSlide]);

  const goToSlide = (idx) => {
    setShowAllSlides(true);
    setCurrentSlide(idx);
  };

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <>
      {/* ── HERO ──
          Mobile (< md): full-height cinematic layout. Content sits on the lower part of
          the photo, with stacked pill CTAs and a story-style slide indicator.
          Desktop (md+): unchanged. */}
      <div className="relative min-h-[100svh] md:min-h-screen flex items-end md:items-center overflow-hidden bg-black">
        {/* Carousel background */}
        {CAROUSEL_IMAGES.map((img, idx) => (idx === 0 || showAllSlides) && (
          <div
            key={img.src}
            className="absolute inset-0 transition-opacity duration-1000"
            style={{ opacity: idx === currentSlide ? 1 : 0 }}
          >
            <img
              {...responsiveImage(img.src, '100vw')}
              alt={idx === 0 ? `${img.label} at Dey Optical, Beliatore` : img.label}
              className={`w-full h-full object-cover ${idx === currentSlide ? 'hero-kenburns' : ''}`}
              loading={idx === 0 ? 'eager' : 'lazy'}
              fetchpriority={idx === 0 ? 'high' : 'low'}
              decoding={idx === 0 ? 'sync' : 'async'}
            />
          </div>
        ))}

        {/* Mobile overlay: dark at the bottom for text, soft at the top for the nav bar,
            with a faint brand-red glow behind the content. */}
        <div
          aria-hidden="true"
          className="md:hidden absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(120% 60% at 0% 100%, rgba(204,0,0,0.38) 0%, rgba(204,0,0,0) 60%),' +
              'linear-gradient(to top, rgba(0,0,0,0.97) 0%, rgba(0,0,0,0.86) 34%, rgba(0,0,0,0.42) 62%, rgba(0,0,0,0.2) 80%, rgba(0,0,0,0.55) 100%)',
          }}
        />
        {/* Desktop overlay */}
        <div aria-hidden="true" className="hidden md:block absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/20" />
        <div aria-hidden="true" className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Hero content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 min-h-[100svh] md:min-h-0 flex flex-col justify-between gap-8 short:gap-4 pt-[4.75rem] pb-[calc(12.75rem_+_env(safe-area-inset-bottom))] short:pb-[calc(12.25rem_+_env(safe-area-inset-bottom))] md:block md:py-32 md:pt-36">
          {/* Mobile slide indicator (story style), just under the nav bar. The bottom
              padding keeps the text and buttons clear of the floating Offers/WhatsApp buttons. */}
          <div className="md:hidden hero-enter">
            <div className="flex items-end justify-between gap-4 mb-2.5">
              <span className="text-[12px] font-medium text-white/65 truncate">
                {CAROUSEL_IMAGES[currentSlide].label}
              </span>
              <span className="text-[11px] font-semibold tabular-nums tracking-[0.15em] text-white/90 flex-shrink-0">
                {pad(currentSlide + 1)}
                <span className="text-white/40"> / {pad(CAROUSEL_IMAGES.length)}</span>
              </span>
            </div>
            <div className="flex gap-1.5">
              {CAROUSEL_IMAGES.map((img, idx) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  aria-current={idx === currentSlide ? 'true' : undefined}
                  className="flex-1 py-2.5 -my-2.5 cursor-pointer"
                >
                  <span className="relative block h-[3px] rounded-full bg-white/20 overflow-hidden">
                    {idx < currentSlide && <span className="absolute inset-0 rounded-full bg-white/80" />}
                    {idx === currentSlide && (
                      <span
                        key={`fill-${currentSlide}`}
                        className={`absolute inset-0 rounded-full bg-[#FFFF00] origin-left ${showAllSlides ? 'hero-progress-fill' : ''}`}
                        style={showAllSlides ? undefined : { transform: 'scaleX(0.12)' }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="max-w-2xl">
            {/* Entrance motion is pure CSS (index.css .hero-enter*) so the hero text
                paints with the first frame instead of waiting for JavaScript. */}
            <div className="hero-enter">
              <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-white/90 text-[10px] tracking-[0.12em] min-[380px]:text-[10.5px] min-[380px]:tracking-[0.16em] whitespace-nowrap font-semibold uppercase pl-2.5 pr-3.5 py-1.5 rounded-full mb-5 short:mb-3.5 border border-white/15 md:bg-[#CC0000] md:backdrop-blur-sm md:text-white md:text-[12px] md:font-bold md:tracking-widest md:px-4 md:mb-6 md:border-[#FFFF00]/40 md:shadow-md">
                <span className="material-symbols-outlined text-[#FFFF00] text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                Bankura's Trusted Optometric Clinic
              </span>
              <h1 className="text-[clamp(2.4rem,10.5vw,3.25rem)] sm:text-[54px] md:text-[64px] lg:text-[72px] font-bold leading-[1.04] md:leading-[1.08] tracking-[-0.025em] md:tracking-tight text-white mb-5 short:mb-3 md:mb-4">
                <span className="sr-only">Dey Optical, Beliatore: eye clinic and optical shop in Bankura. </span>
                Try It.
                <br />
                <TypewriterHeadline />
              </h1>
              <span
                aria-hidden="true"
                className="md:hidden short:hidden block w-14 h-[3px] rounded-full bg-gradient-to-r from-[#FFFF00] via-[#FACC15] to-[#CC0000] mb-5"
              />
            </div>

            <p
              className="hero-enter hero-enter-2 text-[15.5px] leading-[1.65] text-white/75 mb-7 short:text-[15px] short:leading-[1.55] short:mb-5 md:text-[20px] md:leading-relaxed md:text-white/80 md:mb-8 font-normal max-w-lg"
            >
              Premium eyecare, boutique eyewear, and precision lens fabrication in Beliatore. Chamber consultations by Senior Eye Specialists &amp; Phaco Surgeons.
            </p>

            <div className="hero-enter hero-enter-3 grid grid-cols-1 gap-3 short:gap-2.5 md:flex md:flex-wrap md:gap-4">
              <Link
                to="/booking"
                onNavigate={handleBookingClick}
                className="group w-full h-14 short:h-[3.25rem] pl-6 pr-2 justify-between rounded-full bg-gradient-to-r from-[#CC0000] to-[#E11D48] shadow-[0_14px_32px_-10px_rgba(220,20,60,0.75)] ring-1 ring-inset ring-white/15 md:w-auto md:h-auto md:px-8 md:py-4 md:justify-start md:rounded-2xl md:bg-none md:bg-[#CC0000] md:shadow-xl md:ring-0 text-white text-[16px] font-bold hover:bg-[#DC143C] hover:shadow-2xl active:scale-[0.98] md:active:scale-95 transition-all duration-200 flex items-center gap-2 cursor-pointer"
              >
                <span className="flex items-center gap-2.5 md:gap-2">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_month</span>
                  Book Appointment
                </span>
                <span aria-hidden="true" className="md:hidden w-10 h-10 rounded-full bg-white text-[#CC0000] flex items-center justify-center shadow-md transition-transform duration-200 group-active:translate-x-0.5">
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </span>
              </Link>
              <Link
                to="/gallery"
                onNavigate={handleGalleryClick}
                className="w-full h-14 short:h-[3.25rem] justify-center rounded-full bg-white/[0.08] backdrop-blur-md border border-white/20 md:w-auto md:h-auto md:px-8 md:py-4 md:justify-start md:rounded-2xl md:bg-white/15 md:backdrop-blur-sm md:border-white/30 text-white hover:border-[#FFFF00]/60 hover:bg-[#FFFF00]/15 text-[16px] font-bold active:scale-[0.98] md:active:scale-95 transition-all duration-200 flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">photo_library</span>
                View Gallery
              </Link>
            </div>
          </div>
        </div>

        {/* Carousel dots (desktop) */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex gap-2 z-20">
          {CAROUSEL_IMAGES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goToSlide(idx)}
              className={`transition-all duration-300 rounded-full ${idx === currentSlide
                ? 'w-8 h-2.5 bg-[#FFFF00] shadow-sm'
                : 'w-2.5 h-2.5 bg-white/50 hover:bg-white/80'
                }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>

        {/* Current slide label */}
        <div className="absolute bottom-8 right-6 z-20 hidden md:block">
          <span className="bg-black/40 backdrop-blur-sm text-white/80 text-[12px] font-medium px-3 py-1.5 rounded-full">
            {CAROUSEL_IMAGES[currentSlide].label}
          </span>
        </div>
      </div>

      {/* ── STATS STRIP ── */}
      <StatsStrip />

      {/* ── ABOUT SECTION ── */}
      <div className="py-11 sm:py-14 lg:py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Left: Text */}
            <div data-animate="fade-up">
              <span className="inline-flex items-center gap-2 bg-primary/10 text-primary text-[12px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 sm:mb-5">
                <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
                About the Clinic
              </span>
              <h2 className="text-[30px] sm:text-[38px] md:text-[42px] font-bold text-on-surface tracking-tight leading-tight mb-4 sm:mb-5">
                Beliatore's Trusted<br />
                <span className="text-primary">Eye Care Centre</span>
              </h2>
              <p className="text-[15px] sm:text-[16px] text-on-surface-variant leading-relaxed mb-6 sm:mb-8">
                Dey Optical blends clinical diagnostic precision with comprehensive eyewear curation. Serving Beliatore and Bankura with visiting senior ophthalmic surgeons, computerized refraction, and premium lenses tailored for every visual need.
              </p>

              <ul className="space-y-2.5 sm:space-y-3 mb-8 sm:mb-10">
                {CHECKLIST.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14px] sm:text-[15px] text-on-surface-variant">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-primary text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  onClick={() => scrollTo('doctors')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-on-primary rounded-xl font-bold text-[15px] shadow-md hover:bg-primary/90 hover:shadow-lg active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>stethoscope</span>
                  <span>Visiting Doctors</span>
                </button>
                <button
                  onClick={handleBookingClick}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-surface-container-high text-on-surface rounded-xl font-bold text-[15px] hover:bg-surface-container-highest active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                  <span>Book Appointment</span>
                </button>
              </div>
            </div>

            {/* Right: Clinic showcase with Visiting Specialists badge (Fully Mobile Optimized) */}
            <div data-animate="fade-up" className="relative mt-4 lg:mt-0">
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl sm:shadow-2xl border border-outline-variant/30">
                <img
                  {...responsiveImage('images/about/about-clinic.png', '(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw')}
                  alt="Inside the Dey Optical eye clinic in Beliatore, Bankura"
                  className="w-full h-80 sm:h-96 md:h-[420px] object-cover object-[center_35%]"
                  loading="lazy"
                  decoding="async"
                />
                {/* Overlay gradient at bottom for text contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

                {/* Visiting Specialists Floating Card (Responsive Stack on Mobile) */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl p-3.5 sm:p-4.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl border border-white/60">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#CC0000]/15 text-[#CC0000] flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-[22px] sm:text-[26px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        stethoscope
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[14px] sm:text-[16px] text-on-surface truncate">Visiting Specialists</div>
                      <div className="text-[11px] sm:text-[13px] text-secondary font-medium truncate">
                        Dr. S. Dandapath &bull; Optom. A. Patra
                      </div>
                      <div className="text-[10px] sm:text-[11px] font-semibold text-[#CC0000] mt-0.5">
                        Sunday &amp; Thursday Chambers
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => scrollTo('doctors')}
                    className="w-full sm:w-auto px-4 py-2 sm:py-2.5 rounded-xl bg-[#CC0000] hover:bg-[#DC143C] text-white text-[12px] sm:text-[13px] font-bold active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shadow-xs flex items-center justify-center gap-1.5"
                  >
                    <span>View Schedule</span>
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </button>
                </div>
              </div>

              {/* Floating accent badge - safely positioned on mobile to prevent horizontal viewport overflow */}
              <div className="absolute top-3 right-3 sm:-top-3 sm:-right-3 bg-[#CC0000] text-white rounded-xl sm:rounded-2xl px-3 sm:px-4 py-1.5 sm:py-2 shadow-lg border border-[#FFFF00]/40">
                <div className="text-[15px] sm:text-[18px] font-bold leading-none text-[#FFFF00]">Beliatore</div>
                <div className="text-[10px] sm:text-[11px] font-medium text-white/90">Bankura, WB</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default memo(HeroSectionComponent);

