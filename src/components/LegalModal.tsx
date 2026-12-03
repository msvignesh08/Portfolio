import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  COOKIE_POLICY_SECTIONS,
  LEGAL_LAST_UPDATED,
  PRIVACY_POLICY_SECTIONS,
  TERMS_OF_USE_SECTIONS,
  type LegalTabId,
} from '../data/legal';
import { OPEN_SOURCE_LICENSES, OWNER_INFO } from '../data/portfolio';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';

interface LegalModalProps {
  activeTab: LegalTabId | null;
  onSelectTab: (tab: LegalTabId) => void;
  onClose: () => void;
}

const LEGAL_TABS: { id: LegalTabId; label: string }[] = [
  { id: 'privacy', label: 'DPDP Privacy Notice' },
  { id: 'terms', label: 'Terms of Use' },
  { id: 'cookies', label: 'Storage Notice' },
  { id: 'licenses', label: 'Open Source Licenses' },
];

export const LegalModal: React.FC<LegalModalProps> = ({
  activeTab,
  onSelectTab,
  onClose,
}) => {
  const [expandedLicense, setExpandedLicense] = useState<string | null>(null);

  useEffect(() => {
    if (!activeTab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  const sections =
    activeTab === 'privacy'
      ? PRIVACY_POLICY_SECTIONS
      : activeTab === 'terms'
        ? TERMS_OF_USE_SECTIONS
        : COOKIE_POLICY_SECTIONS;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-xl"
      onClick={onClose}
    >
      <div
        onPointerMove={handleLiquidGlassPointerMove}
        onPointerLeave={handleLiquidGlassPointerLeave}
        className="relative w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl liquid-glass-panel text-[#F4F4F0] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-white/15 bg-black/40 backdrop-blur-2xl shrink-0">
          <div className="flex items-center gap-2.5">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <polygon
                points="8,2 16,2 22,8 22,16 16,22 8,22 2,16 2,8"
                stroke="#F2B705"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="3" fill="#F4F4F0" />
            </svg>
            <div>
              <h2
                id="legal-modal-title"
                className="font-display text-sm sm:text-base font-semibold text-[#F4F4F0]"
              >
                Legal &amp; Compliance Notice
              </h2>
              <p className="text-[11px] text-zinc-400">
                Last updated {LEGAL_LAST_UPDATED} · {OWNER_INFO.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            onPointerMove={handleLiquidGlassPointerMove}
            onPointerLeave={handleLiquidGlassPointerLeave}
            aria-label="Close legal notice"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full liquid-glass-control text-zinc-100 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F2B705]"
          >
            <X className="w-4 h-4 relative z-10" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="relative z-10 px-6 py-3 border-b border-white/10 bg-black/25 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {LEGAL_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'liquid-glass-cta'
                    : 'text-zinc-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="relative z-10 flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'licenses' ? (
            <div className="space-y-3">
              <p className="text-xs text-zinc-300 leading-relaxed">
                Attribution and license terms for open-source packages and fonts
                included in this build:
              </p>
              <div className="divide-y divide-white/10 border border-white/10 rounded-2xl overflow-hidden">
                {OPEN_SOURCE_LICENSES.map((item) => {
                  const isOpen = expandedLicense === item.name;
                  return (
                    <div key={item.name} className="p-4 space-y-2 bg-white/[0.02]">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-xs font-semibold text-[#F4F4F0]">
                          {item.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#F2B705] whitespace-nowrap shrink-0">
                          {item.license}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        {item.copyright}
                      </p>
                      <div className="flex items-center gap-4 text-[11px]">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLicense(isOpen ? null : item.name)
                          }
                          className="text-zinc-200 hover:text-[#F2B705] underline underline-offset-4 cursor-pointer"
                        >
                          {isOpen ? 'Hide notice' : 'View license text'}
                        </button>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-zinc-400 hover:text-white"
                        >
                          Official terms
                        </a>
                      </div>
                      {isOpen && (
                        <p className="pt-2 text-[11px] leading-relaxed text-zinc-300 border-t border-white/10">
                          {item.notice}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {sections.map((section) => (
                <section key={section.heading} className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#F4F4F0]">
                    {section.heading}
                  </h3>
                  {section.body.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-xs sm:text-sm leading-relaxed text-zinc-300"
                    >
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          )}

          {/* Imprint / Legal Contact */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-zinc-400">
            <span>
              Imprint: {OWNER_INFO.name} · {OWNER_INFO.institution} · India
            </span>
            <a
              href={`mailto:${OWNER_INFO.email}`}
              className="font-mono text-zinc-200 hover:text-[#F2B705]"
            >
              {OWNER_INFO.email}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
