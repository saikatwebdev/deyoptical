import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { AT_DATA } from '../data/mockData.js';
import { animateModalIn } from '../utils/animations.js';
import { responsiveImage } from '../utils/images.js';

// Pre-computed rotation angles for stacked card realism (Aceternity style)
const ROTATIONS = [-6, 5, -8, 7, -4, 6, -5, 8];

// ─── Star Rating Component ────────────────────────────────────────────────────
const StarRating = memo(function StarRating({ rating = 5, interactive = false, onRate }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= (interactive ? hovered || rating : rating);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRate && onRate(star)}
            onMouseEnter={() => interactive && setHovered(star)}
            onMouseLeave={() => interactive && setHovered(0)}
            className={`focus:outline-none transition-transform ${interactive ? 'cursor-pointer hover:scale-115' : 'cursor-default'
              }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] transition-colors duration-150 ${filled ? 'text-[#F59E0B]' : 'text-outline-variant/60'
                }`}
              style={{ fontVariationSettings: `'FILL' ${filled ? 1 : 0}` }}
            >
              star
            </span>
          </button>
        );
      })}
    </div>
  );
});

// ─── Animated Word Component ──────────────────────────────────────────────────
const AnimatedWord = memo(function AnimatedWord({ text, delay }) {
  return (
    <span
      className="at-word-blur"
      style={{ animationDelay: `${delay}ms` }}
    >
      {text}&nbsp;
    </span>
  );
});

// ─── Aceternity Animated Testimonials Core Component ──────────────────────────
export const AnimatedTestimonials = memo(function AnimatedTestimonials({
  testimonials,
  autoplay = true,
  onOpenReviewModal,
}) {
  const [active, setActive] = useState(0);
  const [animSeed, setAnimSeed] = useState(0);
  const timerRef = useRef(null);

  const handleNext = useCallback(() => {
    setActive((prev) => (prev + 1) % testimonials.length);
    setAnimSeed((s) => s + 1);
  }, [testimonials.length]);

  const handlePrev = useCallback(() => {
    setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    setAnimSeed((s) => s + 1);
  }, [testimonials.length]);

  const handleSelect = useCallback((idx) => {
    setActive(idx);
    setAnimSeed((s) => s + 1);
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    timerRef.current = setInterval(handleNext, 5500);
    return () => clearInterval(timerRef.current);
  }, [autoplay, handleNext]);

  const current = testimonials[active] || testimonials[0];
  const words = useMemo(() => (current?.quote ? current.quote.split(' ') : []), [current?.quote]);

  return (
    <div className="relative grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-14 lg:gap-20">
      {/* ── LEFT: stacked photos ── */}
      <div className="relative px-4 pt-6 sm:px-6 md:px-0 md:pt-0">
        <div className="relative mx-auto h-[19rem] w-full max-w-[22rem] sm:h-[22rem] md:h-[26rem] md:max-w-md">
          {testimonials.map((testimonial, index) => {
            const isActive = index === active;
            const rot = ROTATIONS[index % ROTATIONS.length];
            // Calculate stacking order relative to active item
            const diff = (index - active + testimonials.length) % testimonials.length;
            const zIndex = isActive ? 40 : 30 - diff;

            return (
              <div
                key={isActive ? `active-${testimonial.id || index}-${animSeed}` : `item-${testimonial.id || index}`}
                className={`absolute inset-0 origin-bottom transition-all duration-500 ease-out ${isActive ? 'at-image-active' : ''}`}
                style={{
                  zIndex,
                  opacity: isActive ? 1 : Math.max(0.3, 0.8 - diff * 0.18),
                  transform: isActive
                    ? undefined
                    : `rotate(${rot}deg) scale(${Math.max(0.88, 0.95 - diff * 0.03)}) translateY(${diff * 4}px)`,
                }}
              >
                <div className="relative h-full w-full overflow-hidden rounded-[1.75rem] bg-mist shadow-lift ring-1 ring-black/5">
                  <img
                    {...responsiveImage(testimonial.src || testimonial.img, '(min-width: 768px) 448px, 90vw')}
                    alt={`${testimonial.name}, Dey Optical customer`}
                    draggable={false}
                    className="h-full w-full select-none object-cover object-center"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  {/* Rating pill */}
                  <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3 py-1.5 backdrop-blur-md">
                    <span className="material-symbols-outlined text-[16px] text-[#FFFF00]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                    <span className="text-[12px] font-bold text-white">{testimonial.rating || 5}.0</span>
                  </div>

                  {/* Verified badge */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center text-white/90">
                    <span className="flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-[12px] font-semibold tracking-wide backdrop-blur-md">
                      <span className="material-symbols-outlined text-[15px] text-[#FFFF00]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        verified
                      </span>
                      Verified Consultation
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── RIGHT: quote and controls ── */}
      <div className="flex flex-col justify-between md:py-4">
        <div key={`text-block-${animSeed}`} className="min-h-[17rem] sm:min-h-[14rem]">
          <div className="at-meta-in">
            <div className="mb-4 flex items-center justify-between gap-3">
              <StarRating rating={current.rating || 5} />
              <span className="chip chip-red uppercase tracking-[0.12em]">Patient Story</span>
            </div>

            <h3 className="text-[26px] font-bold tracking-[-0.02em] text-ink sm:text-[30px]">{current.name}</h3>
            <p className="mt-1 text-[14px] font-medium text-ink/60">
              {current.designation || current.role || 'Eyewear Patient'}
            </p>
          </div>

          {/* Quote: word-by-word blur-in */}
          <blockquote className="relative mt-6 text-[16.5px] font-normal leading-[1.7] text-ink/75 sm:text-[18px] md:mt-8">
            <span aria-hidden="true" className="absolute -left-1 -top-5 select-none font-serif text-[64px] leading-none text-primary/15">“</span>
            <span className="relative">
              {words.map((word, index) => (
                <AnimatedWord key={`${animSeed}-${index}`} text={word} delay={index * 20} />
              ))}
            </span>
          </blockquote>
        </div>

        {/* ── Controls ── */}
        <div className="flex flex-wrap items-center gap-3 border-t border-ink/[0.07] pt-6 md:mt-10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="icon-btn border border-ink/10 bg-white text-ink shadow-soft hover:border-primary hover:bg-primary hover:text-white"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="icon-btn border border-ink/10 bg-white text-ink shadow-soft hover:border-primary hover:bg-primary hover:text-white"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </button>
          </div>

          {/* Progress dots */}
          <div className="flex items-center">
            {testimonials.map((_, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => handleSelect(idx)}
                aria-label={`Jump to testimonial ${idx + 1}`}
                aria-current={idx === active ? 'true' : undefined}
                className="flex h-11 cursor-pointer items-center px-1"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${idx === active ? 'h-2 w-6 bg-primary' : 'h-2 w-2 bg-ink/15 hover:bg-primary/50'}`}
                />
              </button>
            ))}
          </div>

          {onOpenReviewModal && (
            <button type="button" onClick={onOpenReviewModal} className="btn btn-soft btn-sm ml-auto px-4">
              <span className="material-symbols-outlined text-[18px]">rate_review</span>
              <span className="hidden sm:inline">Share Experience</span>
              <span className="sm:hidden">Review</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
});


// ─── Section Wrapper with Header, Trust Strip, and Review Modal ───────────────
function TestimonialsSectionComponent() {
  const [testimonials, setTestimonials] = useState(() =>
    AT_DATA.map((t, idx) => ({
      ...t,
      id: idx,
      rating: 5,
      designation: t.role,
      src: t.img,
    }))
  );

  const [showModal, setShowModal] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', role: '', rating: 5, comment: '' });
  const modalRef = useRef(null);

  // Modal open animation & body scroll locking
  useEffect(() => {
    if (showModal && modalRef.current) {
      animateModalIn(modalRef.current);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showModal]);

  // Escape key closes modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && showModal) setShowModal(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showModal]);

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.comment.trim()) return;

    const newTestimonial = {
      id: testimonials.length,
      name: form.name.trim(),
      designation: form.role.trim() || 'Valued Patient',
      role: form.role.trim() || 'Valued Patient',
      rating: form.rating,
      quote: form.comment.trim(),
      src: 'images/testimonials/testimonial-debashis.jpg',
      img: 'images/testimonials/testimonial-debashis.jpg',
    };

    setTestimonials((prev) => [newTestimonial, ...prev]);
    setSubmitted(true);

    setTimeout(() => {
      setShowModal(false);
      setSubmitted(false);
      setForm({ name: '', role: '', rating: 5, comment: '' });
    }, 1800);
  };

  return (
    <div className="section-y relative overflow-hidden bg-background">
      <div className="page-x relative max-w-6xl">
        {/* ── Section Header ── */}
        <div data-animate="fade-up" className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <h2 className="h-section">
            Stories of Restored <span className="text-primary">Vision</span>
          </h2>
          <p className="lead mx-auto mt-4 max-w-xl">
            Here is what our patients say about their experience at Dey Optical.
          </p>
        </div>

        {/* ── Testimonials slider ── */}
        <div data-animate="fade-up" className="card p-5 sm:p-10 lg:p-12">
          <AnimatedTestimonials
            testimonials={testimonials}
            autoplay={!showModal}
            onOpenReviewModal={() => setShowModal(true)}
          />
        </div>

        {/* ── Trust Metrics ── */}
        <div data-animate-stagger className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-5">
          {[
            {
              icon: 'star',
              value: '4.9 / 5.0',
              label: 'Verified Patient Rating',
              sub: 'Across 1,200+ Clinical Consultations',
              tile: 'bg-amber-500/10 text-amber-600',
            },
            {
              icon: 'recommend',
              value: '99.4%',
              label: 'Refraction Accuracy',
              sub: 'Zero Eyestrain Guarantee',
              tile: 'bg-primary/[0.08] text-primary',
            },
            {
              icon: 'diversity_3',
              value: '10,000+',
              label: 'Spectacles Dispensed',
              sub: 'Precision Zeiss & Essilor Partner',
              tile: 'bg-tertiary/10 text-tertiary',
            },
          ].map((stat) => (
            <div key={stat.label} className="card card-hover flex items-center gap-4 p-5">
              <span className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl ${stat.tile}`}>
                <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {stat.icon}
                </span>
              </span>
              <div className="min-w-0">
                <div className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-ink tabular-nums">{stat.value}</div>
                <div className="mt-0.5 text-[14px] font-semibold text-ink">{stat.label}</div>
                <div className="text-[12.5px] text-ink/60">{stat.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Patient Review Submission Dialog (bottom sheet on phones) ── */}
      {showModal && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-dialog-title"
        >
          <div className="sheet-backdrop" onClick={() => setShowModal(false)} />

          <div ref={modalRef} className="sheet opacity-0">
            <div className="sheet-handle" aria-hidden="true" />
            <div className="p-5 pb-[calc(1.25rem_+_env(safe-area-inset-bottom))] sm:p-8">
              {submitted ? (
                <div className="py-8 text-center">
                  <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <span className="material-symbols-outlined text-[36px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      check_circle
                    </span>
                  </span>
                  <h3 id="review-dialog-title" className="mb-2 text-[24px] font-bold text-ink">
                    Thank You for Your Feedback!
                  </h3>
                  <p className="mx-auto max-w-sm text-[14px] text-ink/65">
                    Your review has been successfully submitted and added to our live patient testimonials.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div>
                      <h3 id="review-dialog-title" className="text-[22px] font-bold tracking-[-0.01em] text-ink sm:text-[24px]">
                        Share Your Experience
                      </h3>
                      <p className="mt-1 text-[13.5px] text-ink/60">Your feedback helps fellow patients find great eyecare</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      aria-label="Close review modal"
                      className="icon-btn -mr-2 -mt-1 text-ink/60 hover:bg-ink/[0.05] hover:text-ink"
                    >
                      <span className="material-symbols-outlined text-[22px]">close</span>
                    </button>
                  </div>

                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="review-name" className="field-label">
                          Your Full Name <span className="text-error">*</span>
                        </label>
                        <input
                          id="review-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={form.name}
                          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                          placeholder="e.g. Rahul Sen"
                          className="field"
                        />
                      </div>
                      <div>
                        <label htmlFor="review-role" className="field-label">Profession / Area</label>
                        <input
                          id="review-role"
                          type="text"
                          value={form.role}
                          onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                          placeholder="e.g. Architect, Bankura"
                          className="field"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="field-label">Your Rating</span>
                      <div className="inline-block rounded-2xl border border-ink/[0.12] bg-white px-3 py-2">
                        <StarRating
                          rating={form.rating}
                          interactive
                          onRate={(r) => setForm((f) => ({ ...f, rating: r }))}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="review-comment" className="field-label">
                        Your Review & Experience <span className="text-error">*</span>
                      </label>
                      <textarea
                        id="review-comment"
                        required
                        rows={4}
                        value={form.comment}
                        onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                        placeholder="Share details about your consultation with Dr. Dey, frame trial, lens fitting..."
                        className="field resize-none"
                      />
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg mt-2 w-full">
                      <span className="material-symbols-outlined text-[19px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        send
                      </span>
                      Publish Patient Story
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(TestimonialsSectionComponent);
