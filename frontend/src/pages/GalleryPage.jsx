import React, { memo } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import GallerySection from '../components/GallerySection.jsx';

function GalleryPageComponent({ navigate }) {
  return (
    <div className="min-h-screen bg-background pb-16 sm:pb-24">
      <PageHeader navigate={navigate} title="Photo Gallery" label="Dey Optical" />

      <div className="page-x pt-8 sm:pt-12">
        <GallerySection />
      </div>
    </div>
  );
}

export default memo(GalleryPageComponent);
