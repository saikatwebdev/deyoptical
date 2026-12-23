import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { useAdminData } from '../context/AdminDataContext.jsx';
import { animateModalIn } from '../utils/animations.js';
import { responsiveImage } from '../utils/images.js';

const GALLERY_TAGS = ['All', 'Store', 'Eyewear'];

/**
 * Individual Gallery Card with viewport priority & per-image lazy loading
 */
const GalleryCard = memo(function GalleryCard({ item, idx, onOpen }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef(null);
  // Prioritize top 4 photos for immediate above-the-fold visibility
  const isPriority = idx < 4;

  // With server-rendered HTML the image can finish loading before React attaches
  // onLoad, so also check the element's state once mounted.
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) setImgLoaded(true);
  }, []);

  return (
    <div
      style={{ animationDelay: `${Math.min(idx, 12) * 45}ms` }}
      className="gallery-card gallery-card-enter group relative aspect-[4/5] cursor-pointer select-none overflow-hidden rounded-[1.25rem] bg-mist shadow-soft ring-1 ring-ink/[0.05] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift sm:aspect-[4/3] sm:rounded-[1.5rem]"
      onClick={() => onOpen(idx)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(idx);
        }
      }}
      aria-label={`View photo: ${item.title}`}
    >
      {/* Shimmer placeholder while image bytes download */}
      {!imgLoaded && (
        <div className="absolute inset-0 flex animate-pulse items-center justify-center bg-ink/[0.05]">
          <span className="material-symbols-outlined text-[28px] text-ink/20">
            image
          </span>
        </div>
      )}

      {/* Image with uniform dimensions and gentle hover scale */}
      <img
        ref={imgRef}
        {...responsiveImage(item.img, '(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw')}
        alt={item.sub ? `${item.title} – ${item.sub}` : item.title}
        className={`h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.06] ${
          imgLoaded || isPriority ? 'opacity-100' : 'opacity-0'
        }`}
        loading={isPriority ? 'eager' : 'lazy'}
        fetchpriority={isPriority ? 'high' : 'low'}
        decoding="async"
        onLoad={() => setImgLoaded(true)}
      />

      {/* Caption: always shown on phones (no hover there); revealed on hover from md up */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/75 via-black/10 to-transparent p-3 transition-opacity duration-300 sm:p-4 md:opacity-0 md:group-hover:opacity-100">
        <div className="flex justify-end">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-md">
            <span className="material-symbols-outlined text-[18px]">fullscreen</span>
          </span>
        </div>
        <div>
          <span className="mb-1 inline-block text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#FFFF00]">
            {item.cat}
          </span>
          <h2 className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-white sm:text-[15px]">
            {item.title}
          </h2>
        </div>
      </div>
    </div>
  );
});

/**
 * Loading Skeletons matching exact 2-col (mobile) and 4-col (desktop) grid
 */
function GallerySkeletonGrid() {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5"
      aria-busy="true"
      aria-label="Loading gallery photos"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="relative aspect-[4/5] animate-pulse overflow-hidden rounded-[1.25rem] bg-ink/[0.05] sm:aspect-[4/3] sm:rounded-[1.5rem]"
        >
          {/* Shimmer gradient */}
          <div className="absolute inset-0 bg-gradient-to-tr from-ink/[0.03] via-ink/[0.07] to-ink/[0.03]" />

          {/* Center icon placeholder */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="material-symbols-outlined text-[32px] text-ink/15">
              image
            </span>
          </div>

          {/* Bottom tag & title placeholder */}
          <div className="absolute bottom-2.5 sm:bottom-3.5 left-2.5 sm:left-3.5 right-2.5 sm:right-3.5 space-y-1.5">
            <div className="h-2.5 w-12 rounded-full bg-ink/10 sm:h-3 sm:w-14" />
            <div className="h-3 w-2/3 rounded-full bg-ink/[0.07] sm:h-3.5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function GallerySectionComponent() {
  const adminData = useAdminData();
  const rawGallery = adminData?.gallery || [];
  const isLoading = adminData?.galleryLoading && !adminData?.galleryLoaded;
  const error = adminData?.galleryError;
  const fetchGallery = adminData?.fetchGallery;

  const [selectedTag, setSelectedTag] = useState('All');
  const [lightbox, setLightbox] = useState(null); // { index: number, items: array }
  const modalRef = useRef(null);
  const gridRef = useRef(null);

  // Trigger initial database fetch if not loaded yet
  useEffect(() => {
    if (!adminData?.galleryLoaded && !adminData?.galleryLoading && typeof fetchGallery === 'function') {
      fetchGallery();
    }
  }, [adminData?.galleryLoaded, adminData?.galleryLoading, fetchGallery]);

  // Filter items based on selected tag
  const filteredItems = selectedTag === 'All'
    ? rawGallery
    : rawGallery.filter((item) => item.cat === selectedTag);

  // Card entrance is a CSS stagger (.gallery-card-enter) so photos paint with the
  // server-rendered HTML instead of waiting for JavaScript.

  // Lightbox open/close modal zoom animation & body scroll lock
  useEffect(() => {
    if (lightbox !== null && modalRef.current) {
      animateModalIn(modalRef.current);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [lightbox]);

  const openLightbox = useCallback((index) => {
    setLightbox({ index, items: filteredItems });
  }, [filteredItems]);

  const closeLightbox = useCallback(() => setLightbox(null), []);

  const lightboxNext = useCallback(() => {
    if (!lightbox) return;
    setLightbox((lb) => ({ ...lb, index: (lb.index + 1) % lb.items.length }));
  }, [lightbox]);

  const lightboxPrev = useCallback(() => {
    if (!lightbox) return;
    setLightbox((lb) => ({ ...lb, index: (lb.index - 1 + lb.items.length) % lb.items.length }));
  }, [lightbox]);

  useEffect(() => {
    const onKey = (e) => {
      if (!lightbox) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') lightboxNext();
      if (e.key === 'ArrowLeft') lightboxPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, closeLightbox, lightboxNext, lightboxPrev]);

  const currentItem = lightbox ? lightbox.items[lightbox.index] : null;

  return (
    <div className="w-full relative">
      {/* ── FILTER PILLS (All, Store, Eyewear) ── */}
      <div className="scrollbar-none -mx-5 mb-6 flex items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:mb-8 sm:px-0">
        {GALLERY_TAGS.map((tag) => {
          const count = tag === 'All'
            ? rawGallery.length
            : rawGallery.filter((g) => g.cat === tag).length;
          const isActive = selectedTag === tag;
          return (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              disabled={isLoading}
              aria-pressed={isActive}
              className={`filter-pill ${isActive ? 'filter-pill-active' : 'filter-pill-idle'}`}
            >
              <span>{tag}</span>
              <span
                className={`filter-count ${isActive ? 'bg-white/20 text-[#FFFF00]' : 'bg-ink/[0.06] text-ink/60'}`}
              >
                {isLoading ? '…' : count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── LOADING SKELETON STATE ── */}
      {isLoading && <GallerySkeletonGrid />}

      {/* ── ERROR STATE (Database connection failed) ── */}
      {!isLoading && error && rawGallery.length === 0 && (
        <div className="card mx-auto my-4 max-w-lg p-7 text-center sm:p-10">
          <div className="icon-tile mx-auto mb-4 h-14 w-14">
            <span className="material-symbols-outlined text-[30px]">cloud_off</span>
          </div>
          <h3 className="mb-1 text-[17px] font-bold text-ink sm:text-[19px]">
            Unable to Load Gallery
          </h3>
          <p className="mb-5 text-[14px] leading-relaxed text-ink/65">
            Could not connect to the database to fetch gallery photos. Please check your connection and try again.
          </p>
          <button
            onClick={() => fetchGallery && fetchGallery()}
            type="button"
            className="btn btn-primary btn-sm"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            <span>Retry Loading</span>
          </button>
        </div>
      )}

      {/* ── EMPTY STATE (No photos in database) ── */}
      {!isLoading && !error && rawGallery.length === 0 && (
        <div className="mx-auto my-4 max-w-lg rounded-[1.75rem] border border-dashed border-ink/15 bg-white/60 p-8 text-center sm:p-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink/[0.05]">
            <span className="material-symbols-outlined text-[30px] text-ink/35">photo_library</span>
          </div>
          <h3 className="mb-1 text-[17px] font-bold text-ink sm:text-[19px]">
            No Photos in Gallery
          </h3>
          <p className="text-[14px] leading-relaxed text-ink/65">
            No photos have been uploaded yet. Photos uploaded through the Admin Panel will appear here automatically.
          </p>
        </div>
      )}

      {/* ── RESPONSIVE PHOTO GALLERY GRID (Database items only) ── */}
      {!isLoading && rawGallery.length > 0 && (
        <div
          ref={gridRef}
          className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5"
        >
          {filteredItems.map((item, idx) => (
            <GalleryCard
              key={item.id || item.galleryId || item._id || idx}
              item={item}
              idx={idx}
              onOpen={openLightbox}
            />
          ))}
        </div>
      )}

      {/* ── TAG-FILTER EMPTY STATE ── */}
      {!isLoading && rawGallery.length > 0 && filteredItems.length === 0 && (
        <div className="mt-4 rounded-[1.5rem] border border-dashed border-ink/15 bg-white/60 py-14 text-center text-ink/65">
          <span className="material-symbols-outlined mb-2 text-[40px] text-ink/30">photo_library</span>
          <p className="text-[14px] font-medium">No photos found in "{selectedTag}".</p>
          <button
            onClick={() => setSelectedTag('All')}
            type="button"
            className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center text-[14px] font-bold text-primary hover:underline"
          >
            View all photos ({rawGallery.length})
          </button>
        </div>
      )}

      {/* ── LIGHTBOX MODAL (Full Preview & Gallery Navigation) ── */}
      {lightbox && currentItem && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
          onClick={(e) => e.target === e.currentTarget && closeLightbox()}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
            onClick={closeLightbox}
          />

          {/* Modal Container */}
          <div
            ref={modalRef}
            className="relative z-10 max-w-4xl w-full opacity-0 flex flex-col items-center"
          >
            {/* Close button */}
            <button
              onClick={closeLightbox}
              type="button"
              className="on-dark fixed right-3 top-3 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 active:scale-95 sm:right-5 sm:top-5"
              aria-label="Close photo viewer"
            >
              <span className="material-symbols-outlined text-[20px] sm:text-[22px]">close</span>
            </button>

            {/* Main Full Photo View */}
            <div className="relative flex w-full items-center justify-center overflow-hidden rounded-[1.25rem] border border-white/10 bg-black shadow-2xl sm:rounded-[1.5rem]">
              <img
                src={responsiveImage(currentItem.img).src}
                alt={currentItem.title}
                className="w-full max-h-[68vh] sm:max-h-[72vh] object-contain"
              />

              {/* Prev / Next navigation buttons */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  lightboxPrev();
                }}
                type="button"
                className="on-dark absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-all hover:bg-black/80 active:scale-90 sm:left-4 sm:h-12 sm:w-12"
                aria-label="Previous photo"
              >
                <span className="material-symbols-outlined text-[20px] sm:text-[24px]">chevron_left</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  lightboxNext();
                }}
                type="button"
                className="on-dark absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-all hover:bg-black/80 active:scale-90 sm:right-4 sm:h-12 sm:w-12"
                aria-label="Next photo"
              >
                <span className="material-symbols-outlined text-[20px] sm:text-[24px]">chevron_right</span>
              </button>
            </div>

            {/* Photo Caption & Info */}
            <div className="mt-3 sm:mt-4 text-center max-w-xl px-4">
              <h3 className="text-[16px] font-bold text-white sm:text-[18px]">
                {currentItem.title}
              </h3>
              {currentItem.sub && (
                <p className="mt-0.5 text-[13.5px] text-white/70">
                  {currentItem.sub}
                </p>
              )}
              <div className="flex items-center justify-center gap-2.5 mt-2">
                <span className="chip bg-primary text-white">
                  {currentItem.cat}
                </span>
                <span className="text-[13px] font-medium text-white/60 tabular-nums">
                  {lightbox.index + 1} of {lightbox.items.length}
                </span>
              </div>
            </div>

            {/* Quick-Jump Thumbnail Strip */}
            <div className="scrollbar-none mt-4 flex max-w-full justify-start gap-2 overflow-x-auto px-2 pb-1 sm:justify-center">
              {lightbox.items.map((item, idx) => (
                <button
                  key={item.id || item.galleryId || item._id || idx}
                  onClick={() => setLightbox((lb) => ({ ...lb, index: idx }))}
                  type="button"
                  className={`h-12 w-12 flex-shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all duration-200 sm:h-14 sm:w-14 ${
                    idx === lightbox.index
                      ? 'border-[#FFFF00] opacity-100 shadow-md'
                      : 'border-transparent opacity-50 hover:opacity-85'
                  }`}
                  aria-label={`Jump to photo ${idx + 1}`}
                >
                  <img
                    {...responsiveImage(item.img, '56px')}
                    alt=""
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                    width="56"
                    height="56"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(GallerySectionComponent);
