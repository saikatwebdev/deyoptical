import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { useAdminData } from '../context/AdminDataContext.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';

const WHATSAPP_NUMBER = '917551808245';
const DRAG_THRESHOLD = 5; // px before we decide it's a drag, not a tap

const OfferCard = memo(function OfferCard({ offer, onClaim }) {
  return (
    <article className="rounded-[1.4rem] border border-ink/[0.07] bg-white p-4 shadow-soft sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="chip bg-primary text-[10.5px] uppercase tracking-[0.12em] text-[#FFFF00]">
          {offer.badge}
        </span>
        <span className="text-[12px] font-medium text-ink/55">{offer.validTill}</span>
      </div>
      <h4 className="mb-1.5 text-[16px] font-bold leading-snug text-ink">
        {offer.title}
      </h4>
      <p className="mb-4 text-[14px] leading-relaxed text-ink/65">
        {offer.description}
      </p>
      <button type="button" onClick={() => onClaim(offer)} className="btn btn-whatsapp btn-sm w-full">
        <WhatsAppIcon size={17} />
        Claim via WhatsApp
      </button>
    </article>
  );
});

function OffersFloatingButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [pos, setPos] = useState(null); // null = not yet measured
  const panelRef = useRef(null);
  const buttonRef = useRef(null);

  // Single stable ref object — mutate properties, never replace the object
  const drag = useRef({
    active: false,    // currently dragging?
    moved: false,     // crossed threshold?
    startClientX: 0,
    startClientY: 0,
    startBtnX: 0,
    startBtnY: 0,
  });

  const { offers } = useAdminData();
  const activeOffers = useMemo(() => offers.filter((o) => o.active), [offers]);

  // ── Set initial position: just on top of the WhatsApp floating button ──
  useEffect(() => {
    const place = () => {
      const btn = buttonRef.current;
      const btnW = btn ? btn.offsetWidth : 120;
      const btnH = btn ? btn.offsetHeight : 44;
      const isMobile = window.innerWidth < 768;
      const waBottom = isMobile ? 80 : 24; // account for mobile bottom nav bar
      setPos({
        x: Math.max(8, window.innerWidth - btnW - (isMobile ? 20 : 24)),
        y: Math.max(8, window.innerHeight - btnH - (waBottom + 56 + 12)),
      });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, []);

  // ── Drag event listeners (attached once, stable ref handles everything) ─
  useEffect(() => {
    const getXY = (e) => {
      const src = e.touches ? e.touches[0] : e;
      return { x: src.clientX, y: src.clientY };
    };

    const onMove = (e) => {
      if (!drag.current.active) return;

      const { x, y } = getXY(e);
      const dx = x - drag.current.startClientX;
      const dy = y - drag.current.startClientY;

      if (!drag.current.moved) {
        if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
        drag.current.moved = true;
      }

      if (e.cancelable) e.preventDefault();

      const btn = buttonRef.current;
      const btnW = btn ? btn.offsetWidth : 120;
      const btnH = btn ? btn.offsetHeight : 44;
      const isMobile = window.innerWidth < 768;
      const maxX = window.innerWidth - btnW - 8;
      const maxY = window.innerHeight - btnH - (isMobile ? 74 : 8);

      setPos({
        x: Math.min(Math.max(drag.current.startBtnX + dx, 8), maxX),
        y: Math.min(Math.max(drag.current.startBtnY + dy, 8), maxY),
      });
    };

    const onUp = () => {
      drag.current.active = false;
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    window.addEventListener('touchcancel', onUp);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('touchcancel', onUp);
    };
  }, []); // runs once — reads from stable `drag` ref

  // ── Pointer-down: begin drag ──────────────────────────────────────────
  const onPointerDown = useCallback((e) => {
    if (isOpen || !pos) return;
    const src = e.touches ? e.touches[0] : e;
    drag.current.active = true;
    drag.current.moved = false;
    drag.current.startClientX = src.clientX;
    drag.current.startClientY = src.clientY;
    drag.current.startBtnX = pos.x;
    drag.current.startBtnY = pos.y;
  }, [isOpen, pos]);

  // ── Click: open only if the user didn't drag ─────────────────────────
  const handleClick = useCallback(() => {
    if (drag.current.moved) return;
    setIsOpen((prev) => !prev);
  }, []);

  // ── Close on outside click ────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (
        panelRef.current && !panelRef.current.contains(e.target) &&
        buttonRef.current && !buttonRef.current.contains(e.target)
      ) setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [isOpen]);

  // ── Escape key ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') setIsOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen]);

  // ── Lock scroll when panel open ───────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleClaim = useCallback((offer) => {
    const msg = encodeURIComponent(offer.whatsappMessage);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  }, []);

  if (activeOffers.length === 0) return null;

  return (
    <>
      {/* ── Draggable Floating Offers Button ── */}
      <button
        ref={buttonRef}
        onMouseDown={onPointerDown}
        onTouchStart={onPointerDown}
        onClick={handleClick}
        aria-label="View current offers"
        className="offers-fab fixed z-[60] flex h-14 w-14 touch-none select-none flex-col items-center justify-center gap-0 rounded-full bg-gradient-to-br from-[#CC0000] to-[#DC143C] ring-2 ring-[#FFFF00] sm:h-auto sm:min-h-[46px] sm:w-auto sm:flex-row sm:gap-2 sm:py-2.5 sm:pl-3.5 sm:pr-4"
        style={{
          left: pos ? `${pos.x}px` : 'auto',
          right: pos ? 'auto' : '1.5rem',
          top: pos ? `${pos.y}px` : 'auto',
          bottom: pos ? 'auto' : '5.75rem',
          transform: 'none',
          opacity: pos ? 1 : 0,
          cursor: 'grab',
        }}
      >
        <span className="material-symbols-outlined pointer-events-none text-[21px] leading-none text-[#FFFF00]" style={{ fontVariationSettings: "'FILL' 1" }}>redeem</span>
        <span className="pointer-events-none mt-0.5 text-[9.5px] font-bold uppercase leading-none tracking-[0.06em] text-white sm:mt-0 sm:text-[13px] sm:tracking-[0.08em]">Offers</span>
        <span className="pointer-events-none absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FFFF00] px-1 text-[11px] font-bold text-[#CC0000] shadow ring-2 ring-white">
          {activeOffers.length}
        </span>
      </button>

      {/* ── Backdrop ── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[65] bg-ink/50 backdrop-blur-sm"
          aria-hidden="true"
        />
      )}

      {/* ── Offers Panel: bottom sheet on phones, centred card from sm up ── */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="offers-title"
        aria-hidden={!isOpen}
        className={`fixed inset-x-0 bottom-0 z-[70] transition-all duration-300 ease-out sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[440px] sm:-translate-x-1/2 ${
          isOpen
            ? 'pointer-events-auto translate-y-0 opacity-100 sm:-translate-y-1/2'
            : 'pointer-events-none translate-y-full opacity-0 sm:translate-y-[calc(-50%+16px)]'
        }`}
      >
        <div className="flex max-h-[85svh] flex-col overflow-hidden rounded-t-[1.75rem] bg-mist shadow-lift sm:max-h-[80vh] sm:rounded-[1.75rem]">
          <div className="sheet-handle" aria-hidden="true" />
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-ink/[0.06] bg-white px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#CC0000] to-[#DC143C] text-[#FFFF00] shadow-glow">
                <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>redeem</span>
              </span>
              <div>
                <h3 id="offers-title" className="text-[17px] font-bold leading-tight text-ink">Special Offers</h3>
                <p className="text-[12.5px] font-medium text-ink/55">Dey Optical, Beliatore</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="icon-btn bg-ink/[0.05] text-ink/60 hover:bg-ink/10 hover:text-ink"
              aria-label="Close offers"
              tabIndex={isOpen ? 0 : -1}
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Offers List */}
          <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
            {activeOffers.map((offer, idx) => (
              <OfferCard key={offer.id || offer.offerId || offer._id || idx} offer={offer} onClaim={handleClaim} />
            ))}
          </div>

          {/* Footer */}
          <div className="border-t border-ink/[0.06] bg-white px-5 py-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] text-center sm:pb-3">
            <p className="text-[12px] text-ink/55">
              Tap an offer to claim via WhatsApp • Terms apply
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default memo(OffersFloatingButton);