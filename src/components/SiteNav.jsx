import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { applyTheme, getCurrentTheme } from '../theme';
import BackgroundMusic from './BackgroundMusic';
import { listenForFirstTap } from './reelPlayers';
import '../styles/SiteNav.css';

// Pages whose videos have their own sound: the background music keeps quiet there.
const QUIET_PAGES = ['/ceske-realie'];

const SiteNav = () => {
  const navRef = useRef(null);
  const { pathname } = useLocation();
  const quiet = QUIET_PAGES.some((page) => pathname.startsWith(page));
  const [theme, setTheme] = useState(getCurrentTheme);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    setTheme(next);
  };

  // The first tap anywhere on the site lets the book page's reels play with sound later (reelPlayers.js).
  useEffect(() => listenForFirstTap(), []);

  // The nav's height isn't fixed — the subnav link text wraps to 2-3 lines on
  // narrow viewports or when the OS font scale is increased, so pages that
  // reserve space for it via a static padding-top get overlapped. Measuring
  // the real rendered height keeps content clear of the nav in every case.
  useEffect(() => {
    const el = navRef.current;
    if (!el) return undefined;

    const setHeightVar = () => {
      document.documentElement.style.setProperty('--site-nav-height', `${el.offsetHeight}px`);
    };

    setHeightVar();
    const observer = new ResizeObserver(setHeightVar);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="site-nav" ref={navRef} aria-label="Primary navigation">
      <div className="site-actions">
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-pressed={theme === 'dark'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
        <BackgroundMusic quiet={quiet} />
      </div>
    </nav>
  );
};

export default SiteNav;
