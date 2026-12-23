import React, { useState, useRef, useCallback, memo } from 'react';
import { animateFadeUp } from '../utils/animations.js';
import { responsiveImage } from '../utils/images.js';
import WhatsAppIcon from './WhatsAppIcon.jsx';

const SERVICES = [
  'Comprehensive Computerized Eye Examination',
  'Contact Lens Fitting & Trial Session',
  'Progressive / Multifocal Lens Consultation',
  'Pediatric Eye Screening & Myopia Control',
  'Spectacle Power Check & Frame Selection',
  'High-Index & Blue-Cut Lens Consultation',
  'Frame Fitting & Pupillary Distance Adjustment',
];

const TIME_SLOTS = [
  'Morning (9:30 AM – 11:00 AM)',
  'Mid-Day (11:30 AM – 1:00 PM)',
  'Afternoon (2:00 PM – 4:00 PM)',
  'Evening (4:30 PM – 6:30 PM)',
  'Late Evening (6:30 PM – 8:00 PM)',
];

/** Icon + title row used in the contact card. */
const InfoRow = ({ icon, title, children }) => (
  <div className="flex items-start gap-3.5">
    <span className="icon-tile h-10 w-10 rounded-xl">
      <span className="material-symbols-outlined text-[20px]">{icon}</span>
    </span>
    <div className="min-w-0 flex-1">
      <div className="text-[15px] font-semibold text-ink">{title}</div>
      {children}
    </div>
  </div>
);

function BookingSectionComponent() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    service: '',
    date: '',
    timeSlot: '',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const successRef = useRef(null);

  const validate = useCallback(() => {
    const e = {};
    if (!form.name.trim()) e.name = 'Please enter your full name';
    if (!form.phone.trim() || !/^\+?[\d\s\-]{7,15}$/.test(form.phone)) e.phone = 'Valid phone number required';
    if (!form.service) e.service = 'Please select an in-store service';
    if (!form.date) e.date = 'Please pick a preferred date';
    if (!form.timeSlot) e.timeSlot = 'Please select a time slot';
    return e;
  }, [form]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    const msg = encodeURIComponent(
      `Hello Dey Optical (Beliatore)! 🙏\n\n` +
      `I would like to book a shop / clinic optical appointment:\n\n` +
      `👤 *Name:* ${form.name.trim()}\n` +
      `📱 *Phone:* ${form.phone.trim()}\n` +
      `👁️ *Service:* ${form.service}\n` +
      `📅 *Preferred Date:* ${form.date}\n` +
      `🕐 *Time Slot:* ${form.timeSlot}\n` +
      (form.notes.trim() ? `📝 *Notes / Concern:* ${form.notes.trim()}\n` : '') +
      `\nPlease confirm the appointment slot at Dey Optical, Beliatore. Thank you!`
    );

    window.open(`https://wa.me/917551808245?text=${msg}`, '_blank');
    setSubmitted(true);
    if (successRef.current) animateFadeUp(successRef.current, { duration: 500 });
  }, [form, validate]);

  const resetForm = useCallback(() => {
    setForm({ name: '', phone: '', service: '', date: '', timeSlot: '', notes: '' });
    setSubmitted(false);
    setErrors({});
  }, []);

  const getTodayDate = () => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  };

  const inputClass = (field) => `field ${errors[field] ? 'field-invalid' : ''}`;

  return (
    <div className="relative">
      {/* Form first on phones; contact card beside it from lg up */}
      <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-10">

          {/* ── Contact, chamber & address card ── */}
          <div data-animate="fade-up" className="order-2 lg:order-1 lg:col-span-5">
            <div className="card p-5 sm:p-7">
              {/* Clinic header */}
              <div className="flex items-center gap-3.5 border-b border-ink/[0.07] pb-5">
                <span className="flex flex-shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-soft ring-1 ring-ink/[0.06]">
                  <img
                    {...responsiveImage('images/other/newlogo.png', '44px')}
                    alt="Dey Optical logo"
                    className="h-10 w-auto object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    Official Chamber &amp; Store
                  </div>
                  <h3 className="mt-0.5 text-[19px] font-bold leading-tight text-ink">Dey Optical, Beliatore</h3>
                  <p className="text-[13px] text-ink/60">Precision Eye Care &amp; Boutique Eyewear</p>
                </div>
              </div>

              <div className="space-y-5 border-b border-ink/[0.07] py-5">
                <InfoRow icon="location_on" title="Clinic Address">
                  <p className="mt-0.5 text-[14px] leading-relaxed text-ink/65">
                    Super Market Stall No-15 (Near Panchayat),<br />
                    Beliatore, Bankura, West Bengal – 722203
                  </p>
                  <a
                    href="https://maps.google.com/?q=Dey+Optical+Beliatore+Bankura"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-[36px] items-center gap-1 text-[13.5px] font-bold text-primary hover:underline"
                  >
                    <span>View on Google Maps</span>
                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                  </a>
                </InfoRow>

                <InfoRow icon="visibility" title="Optical & Store Services">
                  <div className="mt-2 space-y-2">
                    <div className="rounded-2xl bg-mist p-3">
                      <span className="block text-[13.5px] font-bold text-ink">Computerized Eye Testing</span>
                      <span className="text-[13px] text-ink/65">Precision auto-refractometer vision check &amp; trial session</span>
                    </div>
                    <div className="rounded-2xl bg-mist p-3">
                      <span className="block text-[13.5px] font-bold text-ink">Boutique Eyewear &amp; Lenses</span>
                      <span className="text-[13px] text-ink/65">Digital progressive, blue-cut defense &amp; custom fitting</span>
                    </div>
                  </div>
                </InfoRow>

                <InfoRow icon="schedule" title="Opening Hours">
                  <div className="mt-0.5 space-y-0.5 text-[14px] text-ink/65">
                    <div><strong className="font-semibold text-ink">Mon – Sat:</strong> 10:00 AM – 8:00 PM</div>
                    <div><strong className="font-semibold text-ink">Sunday:</strong> 10:30 AM – 3:00 PM</div>
                  </div>
                </InfoRow>
              </div>

              {/* Call & WhatsApp */}
              <div className="pt-5">
                <div className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink/55">
                  Direct Phone Enquiries:
                </div>
                <div className="mb-3 grid grid-cols-2 gap-2.5">
                  <a href="tel:+917551808245" className="btn btn-light btn-sm px-3">
                    <span className="material-symbols-outlined text-[17px] text-primary">call</span>
                    <span>7551808245</span>
                  </a>
                  <a href="tel:+919434438460" className="btn btn-light btn-sm px-3">
                    <span className="material-symbols-outlined text-[17px] text-primary">call</span>
                    <span>9434438460</span>
                  </a>
                </div>
                <a
                  href="https://wa.me/917551808245?text=Hello%20Dey%20Optical%20(Beliatore)%2C%20I%20would%20like%20to%20enquire%20about%20your%20eye%20testing%20services%20and%20eyewear."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp w-full"
                >
                  <WhatsAppIcon size={18} />
                  <span>Quick WhatsApp Enquiry</span>
                </a>
              </div>
            </div>
          </div>

          {/* ── Booking form ── */}
          <div data-animate="fade-up" className="order-1 lg:order-2 lg:col-span-7">
            {submitted ? (
              <div ref={successRef} className="card p-7 text-center opacity-0 sm:p-10">
                <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 sm:h-20 sm:w-20">
                  <span className="material-symbols-outlined text-[38px] sm:text-[44px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    check_circle
                  </span>
                </span>
                <h3 className="mb-2 text-[24px] font-bold tracking-[-0.01em] text-ink sm:text-[28px]">Booking Request Ready!</h3>
                <p className="mx-auto mb-7 max-w-md text-[15px] leading-relaxed text-ink/65">
                  Your appointment details are ready in WhatsApp. Send the message there and we will confirm your preferred slot promptly.
                </p>

                <div className="mx-auto mb-7 max-w-md space-y-3 rounded-[1.5rem] bg-mist p-5 text-left">
                  <div className="mb-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink/55">
                    Booking Summary
                  </div>
                  {[
                    { icon: 'person', label: 'Name', val: form.name },
                    { icon: 'call', label: 'Phone', val: form.phone },
                    { icon: 'medical_services', label: 'Service', val: form.service },
                    { icon: 'calendar_month', label: 'Date', val: form.date },
                    { icon: 'schedule', label: 'Time', val: form.timeSlot },
                  ].map((row) => (
                    <div key={row.label} className="flex items-start gap-2.5 text-[14px]">
                      <span className="material-symbols-outlined mt-0.5 text-[18px] text-primary">{row.icon}</span>
                      <span className="w-16 flex-shrink-0 text-ink/60">{row.label}:</span>
                      <span className="flex-1 break-words font-semibold text-ink">{row.val}</span>
                    </div>
                  ))}
                  {form.notes && (
                    <div className="flex items-start gap-2.5 border-t border-ink/[0.07] pt-3 text-[14px]">
                      <span className="material-symbols-outlined mt-0.5 text-[18px] text-primary">notes</span>
                      <span className="w-16 flex-shrink-0 text-ink/60">Notes:</span>
                      <span className="flex-1 break-words italic text-ink">{form.notes}</span>
                    </div>
                  )}
                </div>

                <button type="button" onClick={resetForm} className="btn btn-primary">
                  Book Another Appointment
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-5 sm:p-8 md:p-9">
                <div className="flex items-start gap-3.5">
                  <span className="icon-tile">
                    <span className="material-symbols-outlined text-[23px]" style={{ fontVariationSettings: "'FILL' 1" }}>storefront</span>
                  </span>
                  <div>
                    <h3 className="text-[20px] font-bold tracking-[-0.01em] text-ink sm:text-[22px]">Shop &amp; Clinic Appointment</h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink/65">
                      Reserve your slot for computerized vision checkup, contact lens session, or frame trial.
                    </p>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label htmlFor="bk-name" className="field-label">
                    Full Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Subir Mukherjee"
                    aria-invalid={!!errors.name}
                    className={inputClass('name')}
                  />
                  {errors.name && <p className="field-error">{errors.name}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="bk-phone" className="field-label">
                    Phone / WhatsApp Number <span className="text-error">*</span>
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="e.g. 98300 XXXXX"
                    aria-invalid={!!errors.phone}
                    className={inputClass('phone')}
                  />
                  {errors.phone && <p className="field-error">{errors.phone}</p>}
                </div>

                {/* Service */}
                <div>
                  <label htmlFor="bk-service" className="field-label">
                    Select In-Store Service <span className="text-error">*</span>
                  </label>
                  <select
                    id="bk-service"
                    value={form.service}
                    onChange={(e) => setForm((f) => ({ ...f, service: e.target.value }))}
                    aria-invalid={!!errors.service}
                    className={`${inputClass('service')} cursor-pointer`}
                  >
                    <option value="">-- Choose an eye care service --</option>
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errors.service && <p className="field-error">{errors.service}</p>}
                </div>

                {/* Date & time */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
                  <div>
                    <label htmlFor="bk-date" className="field-label">
                      Preferred Date <span className="text-error">*</span>
                    </label>
                    <input
                      id="bk-date"
                      type="date"
                      value={form.date}
                      min={getTodayDate()}
                      onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                      aria-invalid={!!errors.date}
                      className={`${inputClass('date')} cursor-pointer`}
                    />
                    {errors.date && <p className="field-error">{errors.date}</p>}
                  </div>

                  <div>
                    <label htmlFor="bk-slot" className="field-label">
                      Preferred Time Slot <span className="text-error">*</span>
                    </label>
                    <select
                      id="bk-slot"
                      value={form.timeSlot}
                      onChange={(e) => setForm((f) => ({ ...f, timeSlot: e.target.value }))}
                      aria-invalid={!!errors.timeSlot}
                      className={`${inputClass('timeSlot')} cursor-pointer`}
                    >
                      <option value="">-- Select time slot --</option>
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    {errors.timeSlot && <p className="field-error">{errors.timeSlot}</p>}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label htmlFor="bk-notes" className="field-label">
                    Specific Symptoms / Notes <span className="font-normal text-ink/50">(Optional)</span>
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="e.g. Blurry distant vision, digital screen fatigue, progressive power check, contact lens trial..."
                    className={`${inputClass('notes')} resize-none`}
                  />
                </div>

                {/* Submit via WhatsApp */}
                <button type="submit" className="btn btn-whatsapp btn-lg mt-1 w-full">
                  <WhatsAppIcon size={21} />
                  <span>Confirm Appointment via WhatsApp</span>
                </button>

                <p className="text-center text-[13px] leading-normal text-ink/60">
                  Zero waiting queue upon arrival. Your appointment will be confirmed by our front desk within 1 hour.
                </p>
              </form>
            )}
          </div>

        </div>
    </div>
  );
}

export default memo(BookingSectionComponent);
