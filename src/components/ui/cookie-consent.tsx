'use client';

import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const CONSENT_KEY = 'aura_cookie_consent';

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let shouldShow = false;
    try {
      const existing = localStorage.getItem(CONSENT_KEY);
      if (!existing) shouldShow = true;
    } catch {
      // localStorage unavailable — show banner so user can decide
      shouldShow = true;
    }
    setVisible(shouldShow);
    if (shouldShow) {
      document.documentElement.dataset.cookieBanner = 'open';
    } else {
      delete document.documentElement.dataset.cookieBanner;
      document.documentElement.style.removeProperty('--cookie-banner-offset');
    }
    return () => {
      delete document.documentElement.dataset.cookieBanner;
      document.documentElement.style.removeProperty('--cookie-banner-offset');
    };
  }, []);

  useEffect(() => {
    if (!visible || !bannerRef.current) return;
    const el = bannerRef.current;
    const updateOffset = () => {
      const height = Math.ceil(el.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--cookie-banner-offset', `${height + 16}px`);
    };
    updateOffset();
    const ro = new ResizeObserver(updateOffset);
    ro.observe(el);
    return () => {
      ro.disconnect();
    };
  }, [visible]);

  function handleChoice(accepted: boolean) {
    try {
      localStorage.setItem(CONSENT_KEY, accepted ? 'accepted' : 'declined');
    } catch {
      // silently fail
    }
    delete document.documentElement.dataset.cookieBanner;
    document.documentElement.style.removeProperty('--cookie-banner-offset');
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      ref={bannerRef}
      role="region"
      aria-label="Cookie consent"
      className={`fixed bottom-0 inset-x-0 z-40 p-4 sm:p-6 ${
        reducedMotion ? '' : 'animate-fade-in-up'
      }`}
    >
      <div className="container-content">
        <div className="glass-card rounded-[var(--radius-card)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
          {/* Icon + Text */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg" aria-hidden="true">🍪</span>
              <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-semibold text-foreground">
                We value your privacy
              </h3>
            </div>
            <p className="text-sm text-foreground-muted leading-relaxed max-w-prose">
              We use essential cookies to keep the site running. Optional analytics
              cookies help us improve your experience. You can accept or decline — your
              choice, no tracking until you agree.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => handleChoice(false)}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-[var(--radius-button)] border border-border-strong text-sm font-medium text-foreground-muted hover:text-foreground hover:border-foreground-muted transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Decline
            </button>
            <button
              onClick={() => handleChoice(true)}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-[var(--radius-button)] bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Accept
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
