import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

/**
 * Server render used by scripts/prerender.mjs to produce static HTML for every
 * route at build time (SSG). Must stay free of browser-only APIs during render.
 */
export function render(page, initialData) {
  return renderToString(
    <React.StrictMode>
      <App initialPage={page} initialData={initialData} />
    </React.StrictMode>
  );
}
