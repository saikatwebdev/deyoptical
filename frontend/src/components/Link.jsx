import React from 'react';

/**
 * Crawlable internal link. Renders a real <a href> (so search engines and
 * "open in new tab" work) while a plain left-click is handled by the app's
 * client-side navigation via `onNavigate`.
 */
export default function Link({ to, onNavigate, onClick, children, ...rest }) {
  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      typeof onNavigate !== 'function'
    ) {
      return;
    }
    e.preventDefault();
    onNavigate();
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
