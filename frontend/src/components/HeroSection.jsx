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

  // Hairline dividers: a 2×2 grid on phones, one row of four from md up.
  const dividers = [
    'border-r border-b md:border-b-0',
    'border-b md:border-b-0 md:border-r',
    'border-r',
    '',
  ];

  return (
    <div className="on-dark relative overflow-hidden bg-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'radial-gradient(60% 120% at 50% 0%, rgba(204,0,0,0.28) 0%, rgba(204,0,0,0) 70%)' }}
      />
      <div ref={containerRef} className="page-x relative grid grid-cols-2 py-4 md:grid-cols-4 md:py-6">
        {stats.map((stat, idx) => (
          <div
            key={stat.label}
            className={`stat-item group flex flex-col items-center border-white/[0.08] px-3 py-7 text-center opacity-0 md:py-8 ${dividers[idx]}`}
          >
            <span
              className="material-symbols-outlined mb-3 text-[24px] text-[#FFFF00] transition-transform duration-200 group-hover:scale-110"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {stat.icon}
            </span>
            <span className="flex min-h-[34px] items-center justify-center text-[30px] font-bold leading-none tracking-[-0.02em] text-white tabular-nums sm:text-[36px]">
              {stat.displayValue}
            </span>
            <span className="mt-2 text-[13px] font-medium text-white/65">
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

  // Story-style slide indicator: label + counter, then one progress bar per slide.
  // Shown under the nav bar on phones and at the bottom-left of the hero on desktop.
  const renderIndicator = (className) => (
    <div className={className}>
      <div className="mb-2.5 flex items-end justify-between gap-4">
        <span className="truncate text-[12px] font-medium text-white/65 md:text-[13px]">
          {CAROUSEL_IMAGES[currentSlide].label}
        </span>
        <span className="flex-shrink-0 text-[11px] font-semibold tracking-[0.15em] text-white/90 tabular-nums">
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
            className="-my-2.5 flex-1 cursor-pointer py-2.5"
          >
            <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/20">
              {idx < currentSlide && <span className="absolute inset-0 rounded-full bg-white/80" />}
              {idx === currentSlide && (
                <span
                  key={`fill-${currentSlide}`}
                  className={`absolute inset-0 origin-left rounded-full bg-[#FFFF00] ${showAllSlides ? 'hero-progress-fill' : ''}`}
                  style={showAllSlides ? undefined : { transform: 'scaleX(0.12)' }}
                />
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* ── HERO ──
          Full-height cinematic layout. On phones the content sits on the lower part of
          the photo with stacked pill CTAs; the bottom padding keeps it clear of the
          floating Offers/WhatsApp buttons. */}
      <div className="on-dark relative flex min-h-[100svh] items-end overflow-hidden bg-black md:min-h-screen md:items-center">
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
              className={`h-full w-full object-cover ${idx === currentSlide ? 'hero-kenburns' : ''}`}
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
          className="absolute inset-0 md:hidden"
          style={{
            backgroundImage:
              'radial-gradient(120% 60% at 0% 100%, rgba(204,0,0,0.38) 0%, rgba(204,0,0,0) 60%),' +
              'linear-gradient(to top, rgba(0,0,0,0.97) 0%, rgba(0,0,0,0.86) 34%, rgba(0,0,0,0.42) 62%, rgba(0,0,0,0.2) 80%, rgba(0,0,0,0.55) 100%)',
          }}
        />
        {/* Desktop overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden md:block"
          style={{
            backgroundImage:
              'radial-gradient(70% 90% at 0% 100%, rgba(204,0,0,0.32) 0%, rgba(204,0,0,0) 60%),' +
              'linear-gradient(to right, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.12) 100%),' +
              'linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.35) 100%)',
          }}
        />

        {/* Hero content */}
        <div className="page-x relative z-10 flex min-h-[100svh] flex-col justify-between gap-8 pb-[calc(12.75rem_+_env(safe-area-inset-bottom))] pt-[4.75rem] short:gap-4 short:pb-[calc(12.25rem_+_env(safe-area-inset-bottom))] md:block md:min-h-0 md:py-32 md:pt-36">
          {renderIndicator('hero-enter md:hidden')}

          <div className="max-w-2xl">
            {/* Entrance motion is pure CSS (index.css .hero-enter*) so the hero text
                paints with the first frame instead of waiting for JavaScript. */}
            <div className="hero-enter">
              <span className="mb-5 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/10 py-1.5 pl-2.5 pr-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/90 backdrop-blur-md min-[380px]:text-[10.5px] min-[380px]:tracking-[0.16em] short:mb-3.5 md:mb-7 md:py-2 md:pl-3 md:pr-4 md:text-[12px]">
                <span className="material-symbols-outlined text-[14px] text-[#FFFF00]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                Bankura's Trusted Optometric Clinic
              </span>
              <h1 className="mb-5 text-[clamp(2.4rem,10.5vw,3.25rem)] font-bold leading-[1.04] tracking-[-0.025em] text-white short:mb-3 sm:text-[54px] md:mb-6 md:text-[66px] md:leading-[1.02] md:tracking-[-0.035em] lg:text-[76px]">
                <span className="sr-only">Dey Optical, Beliatore: eye clinic and optical shop in Bankura. </span>
                Try It.
                <br />
                <TypewriterHeadline />
              </h1>
              <span
                aria-hidden="true"
                className="mb-5 block h-[3px] w-14 rounded-full bg-gradient-to-r from-[#FFFF00] via-[#FACC15] to-[#CC0000] short:hidden md:mb-7 md:w-16"
              />
            </div>

            <p className="hero-enter hero-enter-2 mb-7 max-w-lg text-[15.5px] font-normal leading-[1.65] text-white/75 short:mb-5 short:text-[15px] short:leading-[1.55] md:mb-9 md:text-[19px] md:leading-relaxed md:text-white/80">
              Premium eyecare, boutique eyewear, and precision lens fabrication in Beliatore. Chamber consultations by Senior Eye Specialists &amp; Phaco Surgeons.
            </p>

            <div className="hero-enter hero-enter-3 grid grid-cols-1 gap-3 short:gap-2.5 md:flex md:flex-wrap md:gap-4">
              <Link
                to="/booking"
                onNavigate={handleBookingClick}
                className="group flex h-14 w-full cursor-pointer items-center justify-between gap-2 rounded-full bg-gradient-to-r from-[#CC0000] to-[#E11D48] pl-6 pr-2 text-[16px] font-bold text-white shadow-[0_14px_32px_-10px_rgba(220,20,60,0.75)] ring-1 ring-inset ring-white/15 transition-all duration-200 hover:brightness-110 active:scale-[0.98] short:h-[3.25rem] md:w-auto md:gap-6"
              >
                <span className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_month</span>
                  Book Appointment
                </span>
                <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#CC0000] shadow-md transition-transform duration-200 group-hover:translate-x-0.5 group-active:translate-x-0.5">
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </span>
              </Link>
              <Link
                to="/gallery"
                onNavigate={handleGalleryClick}
                className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.08] text-[16px] font-bold text-white backdrop-blur-md transition-all duration-200 hover:border-white/40 hover:bg-white/[0.14] active:scale-[0.98] short:h-[3.25rem] short:w-[calc(100%-4.5rem)] md:w-auto md:px-8"
              >
                <span className="material-symbols-outlined text-[20px]">photo_library</span>
                View Gallery
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop slide indicator */}
        <div className="absolute inset-x-0 bottom-10 z-20 hidden md:block">
          <div className="page-x">
            {renderIndicator('max-w-sm')}
          </div>
        </div>
      </div>

      {/* ── STATS STRIP ── */}
      <StatsStrip />

      {/* ── ABOUT SECTION ── */}
      <div className="section-y bg-background">
        <div className="page-x">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
            {/* Left: Text */}
            <div data-animate="fade-up">
              <span className="eyebrow">About the Clinic</span>
              <h2 className="h-section mt-4">
                Beliatore's Trusted<br />
                <span className="text-primary">Eye Care Centre</span>
              </h2>
              <p className="lead mt-5">
                Dey Optical combines clinical eye testing with a full eyewear store. We serve Beliatore and Bankura with visiting senior ophthalmic surgeons, computerized refraction and premium lenses for every prescription.
              </p>

              <ul className="mt-8 divide-y divide-ink/[0.07] border-y border-ink/[0.07]">
                {CHECKLIST.map((item) => (
                  <li key={item} className="flex items-start gap-3.5 py-3.5 text-[15px] font-medium leading-snug text-ink/80">
                    <span className="mt-px flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-[0_4px_10px_-4px_rgba(204,0,0,0.7)]">
                      <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1, 'wght' 600" }}>check</span>
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => scrollTo('doctors')} className="btn btn-primary w-full sm:w-auto">
                  <span className="material-symbols-outlined text-[19px]" style={{ fontVariationSettings: "'FILL' 1" }}>stethoscope</span>
                  <span>Visiting Doctors</span>
                </button>
                <Link to="/booking" onNavigate={handleBookingClick} className="btn btn-light w-full sm:w-auto">
                  <span className="material-symbols-outlined text-[19px] text-primary">calendar_month</span>
                  <span>Book Appointment</span>
                </Link>
              </div>
            </div>

            {/* Right: Clinic photo with the visiting specialists card */}
            <div data-animate="fade-up" className="relative">
              <div className="relative overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-ink/[0.06]">
                <img
                  {...responsiveImage('images/about/about-clinic.png', '(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw')}
                  alt="Inside the Dey Optical eye clinic in Beliatore, Bankura"
                  className="h-[25rem] w-full object-cover object-[center_35%] sm:h-[28rem] lg:h-[34rem]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Location badge */}
                <div className="on-dark absolute left-4 top-4 rounded-2xl border border-white/15 bg-black/40 px-3.5 py-2 backdrop-blur-md sm:left-5 sm:top-5">
                  <div className="text-[15px] font-bold leading-none text-[#FFFF00] sm:text-[17px]">Beliatore</div>
                  <div className="mt-1 text-[11px] font-medium text-white/80">Bankura, WB</div>
                </div>

                {/* Visiting Specialists card */}
                <div className="absolute inset-x-3 bottom-3 flex flex-col gap-3.5 rounded-[1.4rem] border border-white/60 bg-white/[0.96] p-4 shadow-lift backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="icon-tile">
                      <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>stethoscope</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[15px] font-bold text-ink sm:text-[16px]">Visiting Specialists</div>
                      <div className="truncate text-[13px] font-medium text-ink/65">
                        Dr. S. Dandapath &bull; Optom. A. Patra
                      </div>
                      <div className="mt-0.5 text-[12px] font-semibold text-primary">
                        Sunday &amp; Thursday Chambers
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={() => scrollTo('doctors')} className="btn btn-dark btn-sm w-full whitespace-nowrap sm:w-auto">
                    <span>View Schedule</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default memo(HeroSectionComponent);

