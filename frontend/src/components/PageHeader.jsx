import React, { memo } from 'react';
import Link from './Link.jsx';

/**
 * Shared header for inner pages (Booking, Lenses, Gallery): breadcrumb, label and the
 * page's single H1. Sits under the fixed nav bar.
 */
function PageHeaderComponent({ navigate, title, label, children }) {
  return (
    <header className="relative overflow-hidden border-b border-ink/[0.06] bg-mist">
      {/* Soft brand glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(60% 90% at 100% 0%, rgba(204,0,0,0.09) 0%, rgba(204,0,0,0) 60%),' +
            'radial-gradient(40% 70% at 0% 100%, rgba(255,214,0,0.10) 0%, rgba(255,214,0,0) 70%)',
        }}
      />
      <div className="page-x relative pb-8 pt-24 sm:pb-12 sm:pt-28 lg:pt-32">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1 text-[13px] font-medium text-ink/60">
            <li>
              <Link
                to="/"
                onNavigate={() => navigate('home')}
                className="-mx-1.5 inline-flex min-h-[32px] items-center gap-1 rounded-full px-1.5 transition-colors hover:text-primary"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">home</span>
                <span>Home</span>
              </Link>
            </li>
            <li aria-hidden="true" className="flex items-center">
              <span className="material-symbols-outlined text-[16px] text-ink/30">chevron_right</span>
            </li>
            <li aria-current="page" className="truncate font-semibold text-ink/80">
              {title}
            </li>
          </ol>
        </nav>

        <div className="mt-5 flex flex-col gap-5 sm:mt-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            {label && <span className="eyebrow">{label}</span>}
            <h1 className="mt-3 text-[36px] font-bold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[46px] lg:text-[54px]">
              {title}
            </h1>
          </div>
          {children}
        </div>
      </div>
    </header>
  );
}

export default memo(PageHeaderComponent);
