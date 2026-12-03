import React, { useEffect, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';

export interface CookieConsentState {
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  standard: 'DPDP_ACT_2023_IN';
  updatedAt: string;
}

const STORAGE_KEY = 'msv_dpdp_consent_v1';

interface CookieConsentProps {
  forceOpen: boolean;
  onCloseForceOpen: () => void;
  onOpenCookiePolicy: () => void;
}

export const CookieConsent: React.FC<CookieConsentProps> = ({
  forceOpen,
  onCloseForceOpen,
  onOpenCookiePolicy,
}) => {
  const [visible, setVisible] = useState<boolean>(false);
  const [showCustomize, setShowCustomize] = useState<boolean>(false);
  // Under DPDP Act 2023 (Section 6), optional toggles default to unchecked until affirmative opt-in
  const [preferencesEnabled, setPreferencesEnabled] = useState<boolean>(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      } else {
        const parsed = JSON.parse(saved) as Partial<CookieConsentState>;
        if (typeof parsed.preferences === 'boolean') {
          setPreferencesEnabled(parsed.preferences);
        }
        if (typeof parsed.analytics === 'boolean') {
          setAnalyticsEnabled(parsed.analytics);
        }
      }
    } catch {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (forceOpen) {
      setVisible(true);
      setShowCustomize(true);
    }
  }, [forceOpen]);

  const persistConsent = (prefs: boolean, analytics: boolean) => {
    const payload: CookieConsentState = {
      necessary: true,
      preferences: prefs,
      analytics,
      standard: 'DPDP_ACT_2023_IN',
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors in restricted browsing contexts
    }
    setPreferencesEnabled(prefs);
    setAnalyticsEnabled(analytics);
    setVisible(false);
    setShowCustomize(false);
    onCloseForceOpen();
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="DPDP Act 2023 Notice and Consent"
      className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:right-6 sm:bottom-6 z-40 sm:w-[420px] pointer-events-auto"
    >
      <div
        onPointerMove={handleLiquidGlassPointerMove}
        onPointerLeave={handleLiquidGlassPointerLeave}
        className="rounded-2xl liquid-glass-panel bg-black/88 p-4 sm:p-5 space-y-3.5 shadow-2xl"
      >
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {/* Custom Geometric Prism-Vault Emblem */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <polygon
                points="12,2 21,7 21,17 12,22 3,17 3,7"
                stroke="#F2B705"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <polygon
                points="12,7 16.5,12 12,17 7.5,12"
                fill="rgba(244,244,240,0.9)"
              />
            </svg>
            <div>
              <h2 className="font-display text-xs sm:text-sm font-semibold text-[#F4F4F0]">
                DPDP Act, 2023 · Consent Notice
              </h2>
              <p className="text-[10px] font-mono text-zinc-400">
                India Digital Personal Data Protection
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => persistConsent(false, false)}
            aria-label="Continue with strictly necessary storage only"
            className="text-zinc-400 hover:text-white transition-colors p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <p className="relative z-10 text-[11px] sm:text-xs leading-relaxed text-zinc-300">
          Under Section 5 &amp; 6 of India&apos;s DPDP Act, 2023: only strictly
          essential browser storage runs automatically for security. Optional UI
          preferences require your clear consent, and zero ad trackers are used.{' '}
          <button
            type="button"
            onClick={onOpenCookiePolicy}
            className="text-[#F2B705] hover:underline underline-offset-4 cursor-pointer"
          >
            View DPDP Notice
          </button>
        </p>

        {showCustomize && (
          <div className="relative z-10 pt-2.5 border-t border-white/10 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-medium text-[#F4F4F0]">
                  Strictly Necessary
                </div>
                <div className="text-[11px] text-zinc-400">
                  Consent log, TLS checks &amp; core page security
                </div>
              </div>
              <span className="font-mono text-[11px] text-[#F2B705] whitespace-nowrap shrink-0">
                Essential
              </span>
            </div>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="font-medium text-[#F4F4F0]">
                  UI Preferences
                </div>
                <div className="text-[11px] text-zinc-400">
                  Stores selected project filters locally on device
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferencesEnabled}
                onChange={(e) => setPreferencesEnabled(e.target.checked)}
                className="accent-[#F2B705] w-4 h-4 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="font-medium text-[#F4F4F0]">
                  Performance Diagnostics
                </div>
                <div className="text-[11px] text-zinc-400">
                  Non-identifying interface metrics (opt-in only)
                </div>
              </div>
              <input
                type="checkbox"
                checked={analyticsEnabled}
                onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                className="accent-[#F2B705] w-4 h-4 cursor-pointer"
              />
            </label>
          </div>
        )}

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setShowCustomize((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
            <span>{showCustomize ? 'Hide choices' : 'Choose purposes'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => persistConsent(false, false)}
              className="px-3 py-1.5 text-[11px] font-medium text-zinc-200 liquid-glass-control rounded-full cursor-pointer whitespace-nowrap shrink-0"
            >
              Essential Only
            </button>

            {showCustomize ? (
              <button
                type="button"
                onClick={() =>
                  persistConsent(preferencesEnabled, analyticsEnabled)
                }
                className="px-3.5 py-1.5 text-[11px] font-semibold liquid-glass-cta rounded-full cursor-pointer whitespace-nowrap shrink-0"
              >
                Save Consent
              </button>
            ) : (
              <button
                type="button"
                onClick={() => persistConsent(true, true)}
                className="px-3.5 py-1.5 text-[11px] font-semibold liquid-glass-cta rounded-full cursor-pointer whitespace-nowrap shrink-0"
              >
                Give Consent
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
