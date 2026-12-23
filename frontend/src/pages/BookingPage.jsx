import React, { useState, useEffect, memo } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import BookingSection from '../components/BookingSection.jsx';
import DoctorPosterSection from '../components/DoctorPosterSection.jsx';
import { useAdminData } from '../context/AdminDataContext.jsx';

const TABS = [
  { id: 'doctors', label: 'Visiting Doctor', icon: 'stethoscope' },
  { id: 'shop', label: 'Shop & Clinic', icon: 'storefront' },
];

function BookingPageComponent({ navigate }) {
  const { doctors } = useAdminData();
  const doctorsCount = (doctors || []).length;

  // Default tab is rendered on the server; a #shop hash is applied after hydration.
  const [activeTab, setActiveTab] = useState('doctors');

  // Sync hash changes if user navigates with #shop or #doctors
  useEffect(() => {
    if (window.location.hash.toLowerCase().includes('shop')) setActiveTab('shop');
    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.includes('shop')) {
        setActiveTab('shop');
      } else if (hash.includes('doctor')) {
        setActiveTab('doctors');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  return (
    <div className="min-h-screen bg-background pb-16 sm:pb-24">
      <PageHeader navigate={navigate} title="Book an Eye Appointment" label="Online Chamber Desk">
        {/* Category switcher: Visiting Doctor (default) vs Shop & Clinic */}
        <div
          role="tablist"
          aria-label="Appointment type"
          className="grid w-full grid-cols-2 gap-1 rounded-full border border-ink/[0.06] bg-white/70 p-1 shadow-soft backdrop-blur md:w-auto md:min-w-[22rem]"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-[14px] font-semibold transition-all duration-200 active:scale-[0.98] sm:px-5 ${
                  isActive ? 'bg-ink text-white shadow-soft' : 'text-ink/65 hover:text-ink'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: `'FILL' ${isActive ? 1 : 0}` }}
                >
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
                {tab.id === 'doctors' && doctorsCount > 0 && (
                  <span
                    className={`filter-count ${isActive ? 'bg-white/20 text-[#FFFF00]' : 'bg-ink/[0.06] text-ink/60'}`}
                  >
                    {doctorsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </PageHeader>

      {/* ── Content View ── */}
      <div className="page-x pt-8 sm:pt-12">
        {activeTab === 'doctors' ? (
          <div data-animate="fade-up">
            <DoctorPosterSection isEmbedded={true} />
          </div>
        ) : (
          <div data-animate="fade-up">
            <BookingSection />
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(BookingPageComponent);
