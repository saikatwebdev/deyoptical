import React, { memo } from 'react';
import Link from './Link.jsx';
import { NAV_HREF } from '../seo.js';

const ITEMS = [
  { id: 'booking', label: 'Booking', icon: 'calendar_month' },
  { id: 'gallery', label: 'Gallery', icon: 'photo_library' },
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'lenses', label: 'Lens Info', icon: 'visibility' },
];

function MobileBottomNavComponent({ currentPage, navigate }) {
  const handleItemClick = (id) => {
    navigate(id);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-40 select-none border-t border-ink/[0.06] bg-white/[0.92] pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_32px_-20px_rgba(20,20,22,0.35)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-4 items-center px-2">
        {ITEMS.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <Link
              key={item.id}
              to={NAV_HREF[item.id]}
              onNavigate={() => handleItemClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="group flex h-full flex-col items-center justify-center gap-1 rounded-2xl transition-transform duration-200 active:scale-95"
            >
              <span
                className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-300 ${
                  isActive ? 'bg-primary/[0.1] text-primary' : 'text-ink/60 group-hover:bg-ink/[0.04]'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                >
                  {item.icon}
                </span>
              </span>
              <span
                className={`text-[11px] leading-none tracking-tight transition-colors duration-200 ${
                  isActive ? 'font-bold text-primary' : 'font-medium text-ink/65'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default memo(MobileBottomNavComponent);
