import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/inter';
import App from './App.jsx';
import './index.css';

// Build-time data snapshot embedded by scripts/prerender.mjs (doctors / gallery / offers).
const readInitialData = () => {
  const el = document.getElementById('__DEY_DATA__');
  if (!el) return undefined;
  try {
    return JSON.parse(el.textContent);
  } catch {
    return undefined;
  }
};

const container = document.getElementById('root');
const app = (
  <React.StrictMode>
    <App initialData={readInitialData()} />
  </React.StrictMode>
);

// Pages are prerendered to static HTML at build time: hydrate when markup is present,
// otherwise (vite dev server) render from scratch.
if (container.hasChildNodes()) {
  ReactDOM.hydrateRoot(container, app);
} else {
  ReactDOM.createRoot(container).render(app);
}
