import React, { useState, useEffect, useCallback, memo } from 'react';
import { useAdminData } from '../context/AdminDataContext.jsx';
import { generateDoctorWhatsAppMsg } from '../data/doctorsData.js';
import { responsiveImage } from '../utils/images.js';
import WhatsAppIcon from './WhatsAppIcon.jsx';

const CONTACT_PHONES = [
  { display: '7551808245', dial: '+917551808245', wa: '917551808245' },
  { display: '9434438460', dial: '+919434438460', wa: '919434438460' },
];

/**
 * Loading skeleton matching the doctor card layout
 */
function DoctorSkeletonGrid() {
  return (
    <div
      className="mx-auto grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-2 md:gap-6"
      aria-busy="true"
      aria-label="Loading doctors schedule"
    >
      {[1, 2].map((i) => (
        <div key={i} className="card animate-pulse p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="h-[104px] w-[88px] flex-shrink-0 rounded-2xl bg-ink/[0.06] sm:h-28 sm:w-24" />
            <div className="flex-1 space-y-2.5 pt-1">
              <div className="flex gap-2">
                <div className="h-5 w-24 rounded-full bg-ink/[0.06]" />
                <div className="h-5 w-20 rounded-full bg-ink/[0.04]" />
              </div>
              <div className="h-5 w-44 rounded-md bg-ink/[0.07]" />
              <div className="h-3.5 w-32 rounded-md bg-ink/[0.05]" />
              <div className="h-3 w-36 rounded-md bg-ink/[0.04]" />
            </div>
          </div>
          <div className="mt-5 h-16 rounded-2xl bg-ink/[0.04]" />
          <div className="mt-4 flex gap-1.5">
            <div className="h-6 w-28 rounded-full bg-ink/[0.04]" />
            <div className="h-6 w-36 rounded-full bg-ink/[0.04]" />
          </div>
          <div className="mt-5 h-12 rounded-full bg-ink/[0.07]" />
        </div>
      ))}
    </div>
  );
}

// Availability styling
const STATUS_STYLES = {
  full: { chip: 'bg-red-50 text-red-700 ring-red-200/80', dot: 'bg-red-500', fallback: 'Chamber Full' },
  limited: { chip: 'bg-amber-50 text-amber-800 ring-amber-200/80', dot: 'bg-amber-500 animate-pulse', fallback: 'Fast Filling' },
  leave: { chip: 'bg-gray-100 text-gray-700 ring-gray-300', dot: 'bg-gray-400', fallback: 'On Leave' },
  available: { chip: 'bg-emerald-50 text-emerald-800 ring-emerald-200/80', dot: 'bg-emerald-500', fallback: 'Booking Open' },
};

/**
 * Doctor profile card (all fields come from the database)
 */
const DoctorCard = memo(function DoctorCard({ doc, idx, onBook }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = React.useRef(null);
  const isPriority = idx === 0;

  // Prerendered <img> may finish loading before hydration attaches onLoad.
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) setImgLoaded(true);
  }, []);
  const isFull = doc.availabilityStatus === 'full';

  const style = STATUS_STYLES[doc.availabilityStatus] || STATUS_STYLES.available;
  const statusLabel = doc.availabilityLabel || style.fallback;

  return (
    <article className="card card-hover group relative flex flex-col overflow-hidden p-5 sm:p-6">
      {/* Top accent line */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#CC0000] via-[#FFD400] to-[#DC143C]" />

      <div className="flex-1">
        {/* Photo + identity */}
        <div className="flex items-start gap-4">
          <div className="relative h-[104px] w-[88px] flex-shrink-0 overflow-hidden rounded-2xl bg-mist ring-1 ring-ink/[0.06] sm:h-28 sm:w-24">
            {!imgLoaded && !isPriority && (
              <div className="absolute inset-0 flex animate-pulse items-center justify-center bg-ink/[0.05]">
                <span className="material-symbols-outlined text-[26px] text-ink/20">person</span>
              </div>
            )}
            <img
              ref={imgRef}
              {...responsiveImage(doc.photo, '96px')}
              alt={`${doc.name}${doc.title ? `, ${doc.title}` : ''}`}
              className={`h-full w-full object-cover object-top transition-all duration-500 group-hover:scale-105 ${
                imgLoaded || isPriority ? 'opacity-100' : 'opacity-0'
              }`}
              loading={isPriority ? 'eager' : 'lazy'}
              fetchpriority={isPriority ? 'high' : 'low'}
              decoding="async"
              onLoad={() => setImgLoaded(true)}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <span className={`chip ring-1 ring-inset ${style.chip}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                <span>{statusLabel}</span>
              </span>
              {doc.scheduleBadge && <span className="chip chip-red">{doc.scheduleBadge}</span>}
            </div>

            <h3 className="text-[18px] font-bold leading-snug tracking-[-0.01em] text-ink sm:text-[19px]">
              {doc.name}
            </h3>
            <p className="mt-0.5 text-[13px] font-semibold text-primary">{doc.degree}</p>
            {doc.title && <p className="mt-0.5 text-[13px] font-medium text-ink/65">{doc.title}</p>}
            {doc.hospital && (
              <p className="mt-1.5 flex items-start gap-1.5 text-[12.5px] leading-snug text-ink/60">
                <span className="material-symbols-outlined mt-px text-[15px] text-primary">local_hospital</span>
                <span>{doc.hospital}</span>
              </p>
            )}
          </div>
        </div>

        {/* Schedule */}
        <div className="mt-5 flex items-center gap-3.5 rounded-2xl bg-mist p-3.5 ring-1 ring-inset ring-ink/[0.04]">
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-soft">
            <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_month</span>
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-[15px] font-bold text-ink">{doc.scheduleDay}</span>
              <span className="text-[13.5px] font-medium text-ink/65">{doc.scheduleTime}</span>
            </div>
            {doc.nextDate && doc.nextDate !== doc.scheduleDay && (
              <div className="mt-1 flex items-center gap-1 text-[12.5px] font-bold text-primary">
                <span className="material-symbols-outlined text-[15px]">event</span>
                <span>Next: {doc.nextDate}</span>
              </div>
            )}
          </div>
        </div>

        {/* Chamber notice */}
        {doc.notice && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-50 px-3.5 py-2.5 text-[13px] font-medium text-amber-900 ring-1 ring-inset ring-amber-200/70">
            <span className="material-symbols-outlined mt-px text-[17px] text-amber-600">campaign</span>
            <span>{doc.notice}</span>
          </div>
        )}

        {/* Specialisations */}
        {doc.highlights && doc.highlights.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {doc.highlights.slice(0, 3).map((h, i) => (
              <span key={i} className="chip chip-neutral font-medium">{h}</span>
            ))}
          </div>
        )}
      </div>

      {/* Booking CTA */}
      <div className="mt-6">
        <button
          type="button"
          onClick={() => onBook(doc)}
          disabled={isFull}
          className={`btn w-full ${isFull ? 'bg-ink/[0.05] text-ink/40 shadow-none' : 'btn-whatsapp'}`}
        >
          <WhatsAppIcon size={19} />
          <span className="truncate">
            {isFull ? 'Chamber Slots Full' : `Book Appointment with ${doc.name.split(' ')[1] || doc.name}`}
          </span>
        </button>

        <div className="mt-3 flex items-center justify-between px-1 text-[12px] text-ink/60">
          <span className="flex items-center gap-1">
            <span className={`material-symbols-outlined text-[15px] ${isFull ? 'text-red-500' : 'text-emerald-600'}`}>
              {isFull ? 'block' : 'verified'}
            </span>
            <span>{isFull ? 'Booking Closed' : 'Direct Clinic Confirmation'}</span>
          </span>
          <span className="font-semibold text-primary">Zero Waiting</span>
        </div>
      </div>
    </article>
  );
});

function DoctorPosterSectionComponent({ isEmbedded = false }) {
  const { doctors, doctorsLoading, doctorsLoaded, doctorsError, fetchDoctors } = useAdminData();

  const isLoading = doctorsLoading && !doctorsLoaded;
  const rawDoctors = doctors || [];

  // Ensure doctors data is loaded if not already
  useEffect(() => {
    if (!doctorsLoaded && !doctorsLoading && typeof fetchDoctors === 'function') {
      fetchDoctors();
    }
  }, [doctorsLoaded, doctorsLoading, fetchDoctors]);

  const handleOpenWhatsApp = useCallback((doctor) => {
    if (doctor.availabilityStatus === 'full') return;
    const encoded = doctor.whatsappMsg || generateDoctorWhatsAppMsg(doctor);
    window.open(`https://wa.me/917551808245?text=${encoded}`, '_blank');
  }, []);

  return (
    <div className={isEmbedded ? '' : 'section-y relative overflow-hidden bg-mist'}>
      <div className={isEmbedded ? '' : 'page-x relative'}>
        {/* Section Header */}
        <div data-animate="fade-up" className={isEmbedded ? 'mb-7 sm:mb-8' : 'mx-auto mb-10 max-w-2xl text-center sm:mb-12'}>
          {isEmbedded ? (
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <span className="eyebrow">Visiting Specialists · Beliatore Chamber</span>
                <h2 className="mt-3 text-[26px] font-bold tracking-[-0.02em] text-ink sm:text-[30px]">
                  Consult Senior Eye Specialists
                </h2>
              </div>
              <p className="max-w-md text-[15px] leading-relaxed text-ink/65">
                Choose a specialist below and pre-book your consultation on WhatsApp to skip the waiting queue.
              </p>
            </div>
          ) : (
            <>
              <span className="eyebrow eyebrow-center">Visiting Specialists · Beliatore Chamber</span>
              <h2 className="h-section mt-4">
                Consult Our Senior <span className="text-primary">Eye Specialists</span>
              </h2>
              <p className="lead mx-auto mt-4 max-w-xl">
                Experienced ophthalmic surgeons and clinical optometrists at Dey Optical, Beliatore. Pre-book your slot to avoid waiting.
              </p>
            </>
          )}
        </div>

        {/* ── SKELETON LOADING STATE ── */}
        {isLoading && <DoctorSkeletonGrid />}

        {/* ── ERROR STATE (Database connection failure) ── */}
        {!isLoading && doctorsError && rawDoctors.length === 0 && (
          <div className="card mx-auto max-w-md p-7 text-center">
            <span className="icon-tile mx-auto mb-4 h-12 w-12">
              <span className="material-symbols-outlined text-[26px]">cloud_off</span>
            </span>
            <h3 className="mb-1 text-[17px] font-bold text-ink">Unable to Load Doctors</h3>
            <p className="mb-5 text-[14px] leading-relaxed text-ink/65">
              Could not retrieve visiting doctor schedules from the database. Please try again.
            </p>
            <button type="button" onClick={() => fetchDoctors && fetchDoctors()} className="btn btn-primary btn-sm">
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              <span>Retry Loading</span>
            </button>
          </div>
        )}

        {/* ── EMPTY STATE (No doctors in database) ── */}
        {!isLoading && !doctorsError && rawDoctors.length === 0 && (
          <div className="mx-auto max-w-md rounded-[1.75rem] border border-dashed border-ink/15 bg-white/60 p-8 text-center">
            <span className="material-symbols-outlined mb-2 text-[36px] text-ink/30">person_off</span>
            <h3 className="mb-1 text-[17px] font-bold text-ink">No Doctors Scheduled</h3>
            <p className="text-[14px] text-ink/65">
              Visiting doctor chamber schedules will appear here once announced.
            </p>
          </div>
        )}

        {/* ── DOCTOR CARDS (database-driven) ── */}
        {!isLoading && rawDoctors.length > 0 && (
          <div data-animate-stagger className="mx-auto grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            {rawDoctors.map((doc, idx) => (
              <DoctorCard
                key={doc.id || doc.doctorId || doc._id || idx}
                doc={doc}
                idx={idx}
                onBook={handleOpenWhatsApp}
              />
            ))}
          </div>
        )}

        {/* ── CONTACT & CHAMBER BANNER ── */}
        <div data-animate="fade-up" className="mx-auto mt-6 max-w-5xl sm:mt-8">
          <div className="on-dark relative overflow-hidden rounded-[1.75rem] bg-ink p-5 text-white shadow-lift sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ backgroundImage: 'radial-gradient(60% 120% at 100% 0%, rgba(204,0,0,0.35) 0%, rgba(204,0,0,0) 70%)' }}
            />
            <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3.5">
                <span className="flex flex-shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-soft">
                  <img
                    {...responsiveImage('images/other/newlogo.png', '36px')}
                    alt="Dey Optical logo"
                    className="h-9 w-auto object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <div className="text-left">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFFF00]">
                    Official Chamber Desk
                  </span>
                  <h3 className="text-[17px] font-bold leading-tight text-white">Dey Optical, Beliatore</h3>
                  <p className="text-[13px] text-white/60">Super Market Stall No-15, Beliatore</p>
                </div>
              </div>

              {/* Phone & WhatsApp */}
              <div className="grid grid-cols-2 gap-2.5 md:flex md:items-center">
                {CONTACT_PHONES.map((phone) => (
                  <a key={phone.display} href={`tel:${phone.dial}`} className="btn btn-glass btn-sm px-4">
                    <span className="material-symbols-outlined text-[17px] text-[#FFFF00]">call</span>
                    <span>{phone.display}</span>
                  </a>
                ))}
                <a
                  href="https://wa.me/917551808245?text=Hello%20Dey%20Optical%20Beliatore%2C%20I%20would%20like%20to%20enquire%20about%20doctor%20appointments."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-sm col-span-2 whitespace-nowrap"
                >
                  <WhatsAppIcon size={17} />
                  <span>WhatsApp Desk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(DoctorPosterSectionComponent);
