import React, { useState, memo } from 'react';
import { PRODUCT_CATEGORIES } from '../data/mockData.js';
import { responsiveImage } from '../utils/images.js';
import WhatsAppIcon from './WhatsAppIcon.jsx';

const FRAME_CATEGORIES = PRODUCT_CATEGORIES.filter((c) =>
  ['cat-eyeglasses', 'cat-sunglasses', 'cat-designer', 'cat-kids'].includes(c.id)
);
const LENS_CATEGORIES = PRODUCT_CATEGORIES.filter((c) =>
  ['cat-bluecut', 'cat-lenses'].includes(c.id)
);

const ICON_MAP = {
  eyeglasses: 'eyeglasses',
  sunny: 'wb_sunny',
  diamond: 'diamond',
  laptop: 'laptop_chromebook',
  child_care: 'child_care',
  lens: 'blur_circular',
};

const openWhatsApp = (text) => {
  window.open(`https://wa.me/919064272877?text=${encodeURIComponent(text)}`, '_blank');
};

const CheckItem = ({ children }) => (
  <li className="flex items-start gap-2.5 text-[13.5px] leading-snug text-ink/70">
    <span className="mt-px flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-full bg-primary/[0.1] text-primary">
      <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1, 'wght' 600" }}>check</span>
    </span>
    <span>{children}</span>
  </li>
);

const CategoryCard = memo(function CategoryCard({ cat }) {
  const handleWhatsApp = () => {
    openWhatsApp(
      `Hello Dey Optical! 👋\n\nI'm interested in: *${cat.name}*\n\n` +
      `Tagline: ${cat.tagline}\n\n` +
      `Could you please share more details, pricing, and availability? Thank you!`
    );
  };

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      {/* Photo */}
      <div className="relative aspect-[4/3] overflow-hidden bg-mist">
        <img
          {...responsiveImage(cat.image, '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw')}
          alt={`${cat.name} at Dey Optical, Beliatore`}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        <span className="on-dark absolute left-3 top-3 rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-md">
          {cat.badge}
        </span>
        <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-primary shadow-soft">
          <span className="material-symbols-outlined text-[21px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            {ICON_MAP[cat.icon] || 'eyeglasses'}
          </span>
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[17px] font-bold leading-snug tracking-[-0.01em] text-ink">{cat.name}</h3>
        <p className="mt-1 text-[13px] font-semibold leading-snug text-primary">{cat.tagline}</p>

        <ul className="mb-4 mt-4 flex-1 space-y-2">
          {cat.highlights.slice(0, 2).map((h) => (
            <CheckItem key={h}>{h}</CheckItem>
          ))}
        </ul>

        {cat.availableBrands && cat.availableBrands.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-1.5">
            {cat.availableBrands.slice(0, 3).map((b) => (
              <span key={b} className="chip chip-neutral font-medium">{b}</span>
            ))}
          </div>
        )}

        <button type="button" onClick={handleWhatsApp} className="btn btn-whatsapp btn-sm w-full">
          <WhatsAppIcon size={17} />
          <span>Enquire on WhatsApp</span>
        </button>
      </div>
    </article>
  );
});

const SubsectionHeader = memo(function SubsectionHeader({ title, count, icon }) {
  return (
    <div className="mb-5 flex items-center gap-3 sm:mb-7">
      <span className="icon-tile h-10 w-10 rounded-xl">
        <span className="material-symbols-outlined text-[21px]" style={{ fontVariationSettings: "'FILL' 1" }}>
          {icon}
        </span>
      </span>
      <h2 className="text-[20px] font-bold tracking-[-0.015em] text-ink sm:text-[24px]">{title}</h2>
      {count !== undefined && <span className="chip chip-red tabular-nums">{count}</span>}
      <div className="ml-1 hidden h-px flex-1 bg-ink/[0.08] sm:block" />
    </div>
  );
});

function EyewearSectionComponent() {
  const [activeTab, setActiveTab] = useState('all');

  const filterTabs = [
    { id: 'all', label: 'All Collections', count: 6 },
    { id: 'frames', label: 'Spectacle Frames & Sun', count: 4 },
    { id: 'lenses', label: 'Lens Technologies', count: 2 },
  ];

  const showFrames = activeTab === 'all' || activeTab === 'frames';
  const showLenses = activeTab === 'all' || activeTab === 'lenses';

  return (
    <div className="relative">
      {/* Category filter pills (scroll sideways on small phones) */}
      <div className="scrollbar-none -mx-5 mb-8 flex items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:mb-10 sm:flex-wrap sm:px-0">
        {filterTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={isActive}
              className={`filter-pill ${isActive ? 'filter-pill-active' : 'filter-pill-idle'}`}
            >
              <span>{tab.label}</span>
              <span className={`filter-count ${isActive ? 'bg-white/20 text-white' : 'bg-ink/[0.06] text-ink/60'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Spectacle Frames Section */}
      {showFrames && (
        <div data-animate="fade-up" className="mb-12 sm:mb-16">
          <SubsectionHeader
            title="Spectacle Frames &amp; Sunglasses"
            count={FRAME_CATEGORIES.length}
            icon="eyeglasses"
          />
          <div data-animate-stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {FRAME_CATEGORIES.map((cat) => (
              <CategoryCard key={cat.id} cat={cat} />
            ))}
          </div>
        </div>
      )}

      {/* Lens Technologies Section */}
      {showLenses && (
        <div data-animate="fade-up" className="mb-12 sm:mb-16">
          <SubsectionHeader
            title="Lens Technologies &amp; Coatings"
            count={LENS_CATEGORIES.length}
            icon="blur_circular"
          />
          <div data-animate-stagger className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            {LENS_CATEGORIES.map((cat) => (
              <article key={cat.id} className="card card-hover group flex flex-col overflow-hidden md:flex-row">
                {/* Image */}
                <div className="relative aspect-[16/10] flex-shrink-0 overflow-hidden bg-mist md:aspect-auto md:w-60 lg:w-56 xl:w-64">
                  <img
                    {...responsiveImage(cat.image, '(min-width: 768px) 256px, 100vw')}
                    alt={`${cat.name} at Dey Optical, Beliatore`}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent md:bg-gradient-to-r" />
                  <span className="on-dark absolute left-3 top-3 rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-md">
                    {cat.badge}
                  </span>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="mb-3 flex items-start gap-3">
                    <span className="icon-tile h-10 w-10 rounded-xl">
                      <span className="material-symbols-outlined text-[21px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {ICON_MAP[cat.icon] || 'lens'}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[17px] font-bold leading-snug tracking-[-0.01em] text-ink">{cat.name}</h3>
                      <p className="mt-0.5 text-[13px] font-semibold leading-snug text-primary">{cat.tagline}</p>
                    </div>
                  </div>

                  <p className="mb-4 line-clamp-3 text-[14px] leading-relaxed text-ink/65">{cat.description}</p>

                  <ul className="mb-4 flex-1 space-y-2">
                    {cat.highlights.slice(0, 2).map((h) => (
                      <CheckItem key={h}>{h}</CheckItem>
                    ))}
                  </ul>

                  <div className="mb-5 rounded-2xl bg-mist px-3.5 py-2.5 text-[12.5px] leading-snug text-ink/65">
                    <span className="font-bold text-ink">Compatible: </span>
                    {cat.lensCompatibility}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openWhatsApp(
                        `Hello Dey Optical! 👋\n\nI'm interested in: *${cat.name}*\n\n` +
                        `${cat.tagline}\n\nCould you share more details and pricing? Thank you!`
                      )
                    }
                    className="btn btn-whatsapp btn-sm w-full sm:w-auto sm:self-start"
                  >
                    <WhatsAppIcon size={17} />
                    <span>Enquire on WhatsApp</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Bottom CTA */}
      <div data-animate="fade-up">
        <div className="on-dark relative mx-auto max-w-4xl overflow-hidden rounded-[1.75rem] bg-ink p-6 text-white shadow-lift sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundImage: 'radial-gradient(60% 140% at 100% 0%, rgba(204,0,0,0.35) 0%, rgba(204,0,0,0) 70%)' }}
          />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="hidden h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-white/[0.08] text-[#FFFF00] sm:flex">
                <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>support_agent</span>
              </span>
              <div>
                <h2 className="mb-1 text-[19px] font-bold leading-snug text-white sm:text-[21px]">Need help choosing your lenses or frame?</h2>
                <p className="text-[14.5px] leading-relaxed text-white/65">Our optometrists will help you choose the right frame and lens power for your eyes.</p>
              </div>
            </div>
            <a
              href="https://wa.me/917551808245?text=Hello%20Dey%20Optical%20(Beliatore)!%20I%20need%20help%20choosing%20the%20right%20eyewear%20for%20my%20prescription."
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp w-full flex-shrink-0 whitespace-nowrap sm:w-auto"
            >
              <WhatsAppIcon size={19} />
              <span>Get Expert Advice</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(EyewearSectionComponent);
