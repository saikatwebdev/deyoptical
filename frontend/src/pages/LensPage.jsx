import React, { memo } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import EyewearSection from '../components/EyewearSection.jsx';

function LensPageComponent({ navigate }) {
  return (
    <div className="min-h-screen bg-background pb-16 sm:pb-24">
      <PageHeader navigate={navigate} title="Lenses & Eyewear" label="Dey Optical Collection" />

      <div className="page-x pt-8 sm:pt-12">
        <EyewearSection />
      </div>
    </div>
  );
}

export default memo(LensPageComponent);
