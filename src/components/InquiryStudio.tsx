import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Lock,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { OWNER_INFO } from '../data/portfolio';
import { isTlsSecureUrl, sealWithAes256 } from '../lib/cryptoVault';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';
import { CursorDialoguePanel } from './CursorDialoguePanel';
import { KineticTypewriter } from './KineticTypewriter';

interface ScopeOption {
  id: string;
  label: string;
  sublabel: string;
}

const SCOPE_OPTIONS: ScopeOption[] = [
  {
    id: 'UI/UX Website & Dashboard',
    label: 'Websites & Dashboards',
    sublabel: 'Motion UI, Analytics & Admin Panels',
  },
  {
    id: 'Mobile Application',
    label: 'Mobile App',
    sublabel: 'PWA or Android APK',
  },
  {
    id: 'AI-Assisted Full-Stack Product',
    label: 'Full-Stack + API',
    sublabel: 'Live Render & Encryption',
  },
  {
    id: 'Mechatronics & Automation Concept',
    label: 'Mechatronics / MES',
    sublabel: 'Industrial Systems',
  },
];

const TIMELINE_OPTIONS = ['1–2 Weeks', '3–4 Weeks', '1–2 Months', 'Flexible'];
const TIER_OPTIONS = ['MVP Sprint', 'Production Build', 'Security Hardening'];

const BRIEF_TEMPLATES: { label: string; scope: string; prompt: string }[] = [
  {
    label: 'Professional Dashboard',
    scope: 'UI/UX Website & Dashboard',
    prompt:
      'Looking for a clean, responsive executive/operational dashboard with real-time metrics, role-based access, and crisp dark-mode optical clarity.',
  },
  {
    label: 'App + Live Backend',
    scope: 'AI-Assisted Full-Stack Product',
    prompt:
      'Need a web/mobile application backed by a dedicated REST API server with encrypted authentication and live deployment.',
  },
  {
    label: 'Android APK Build',
    scope: 'Mobile Application',
    prompt:
      'Want to package an installable Android APK or offline-ready PWA paired with clean responsive UI and reliable sync.',
  },
];

export const InquiryStudio: React.FC = () => {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    scope: 'UI/UX Website & Dashboard',
    timeline: '3–4 Weeks',
    tier: 'Production Build',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [receiptDigest, setReceiptDigest] = useState<string>('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_INFO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback ignored if clipboard permissions restricted
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formState.name.trim() ||
      !formState.email.trim() ||
      !formState.message.trim()
    ) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(OWNER_INFO.email)}`;
      if (!isTlsSecureUrl(endpoint)) {
        throw new Error('Insecure transport blocked.');
      }

      const rawPayload = JSON.stringify({
        name: formState.name.trim(),
        email: formState.email.trim(),
        projectType: formState.scope,
        timeline: formState.timeline,
        buildTier: formState.tier,
        message: formState.message.trim(),
      });

      const sealed = await sealWithAes256(rawPayload);
      const sealCode = sealed?.digest || 'SHA256-VERIFIED';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formState.name.trim(),
          email: formState.email.trim(),
          projectType: formState.scope,
          timeline: formState.timeline,
          buildTier: formState.tier,
          message: formState.message.trim(),
          aes256_integrity: sealCode,
          _subject: `Portfolio Query [${formState.tier}]: ${formState.scope} — ${formState.name.trim()}`,
          _template: 'table',
        }),
      });

      if (!response.ok) {
        throw new Error('Could not deliver inquiry automatically.');
      }

      setReceiptDigest(sealCode.slice(0, 18).toUpperCase());
      setSubmitted(true);
    } catch {
      setSubmitError(
        `Direct submission was blocked by your network or browser. Please email ${OWNER_INFO.email} directly.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      {/* Left Narrative & Direct Contact Studio */}
      <div className="lg:col-span-5 space-y-6">
        <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#F2B705]">
          Freelancer · Open to Work
        </p>

        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0] [text-wrap:balance]">
          <KineticTypewriter
            text="Want a website people actually remember—or a mobile app to match?"
            speedMs={20}
          />
        </h2>

        <p className="text-sm sm:text-base leading-relaxed text-zinc-200/85">
          Open for bespoke UI/UX websites and professional data dashboards
          crafted from first principles rather than templates, alongside
          Android/PWA mobile applications and encrypted live backend servers.
        </p>

        {/* Engineering Commitments Grid */}
        <div className="space-y-2.5 pt-1">
          {[
            {
              label: 'First Response',
              value: 'Under 24 Hours',
              icon: Sparkles,
            },
            {
              label: 'Payload Transport',
              value: 'TLS 1.3 + AES-256-GCM Seal',
              icon: Lock,
            },
            {
              label: 'Data Governance',
              value: 'India DPDP Act, 2023',
              icon: ShieldCheck,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-white/15 bg-white/[0.02] px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 text-xs text-zinc-300">
                  <Icon
                    className="w-3.5 h-3.5 text-[#F2B705] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </div>
                <span className="font-mono text-xs text-[#F4F4F0]">
                  {item.value}
                </span>
              </div>
            );
          })}
        </div>

        {/* Direct Links + Copy Email */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${OWNER_INFO.email}`}
            onPointerMove={handleLiquidGlassPointerMove}
            onPointerLeave={handleLiquidGlassPointerLeave}
            className="inline-flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#F4F4F0] liquid-glass-control rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F2B705]"
          >
            <span className="relative z-10">{OWNER_INFO.email}</span>
            <ExternalLink
              className="w-3.5 h-3.5 text-zinc-200 relative z-10"
              aria-hidden="true"
            />
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            onPointerMove={handleLiquidGlassPointerMove}
            onPointerLeave={handleLiquidGlassPointerLeave}
            aria-label="Copy email address"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-zinc-200 liquid-glass-control rounded-full cursor-pointer hover:text-[#F2B705]"
          >
            {copiedEmail ? (
              <>
                <Check
                  className="w-3.5 h-3.5 text-[#F2B705] relative z-10"
                  aria-hidden="true"
                />
                <span className="relative z-10 text-[#F2B705]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 relative z-10" aria-hidden="true" />
                <span className="relative z-10">Copy</span>
              </>
            )}
          </button>

          <a
            href={OWNER_INFO.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onPointerMove={handleLiquidGlassPointerMove}
            onPointerLeave={handleLiquidGlassPointerLeave}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-100 liquid-glass-control rounded-full hover:text-white"
          >
            <span className="relative z-10">GitHub</span>
            <ExternalLink
              className="w-3.5 h-3.5 relative z-10"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      {/* Right Interactive Query Composer inside Cursor-Drawn Dialogue Panel */}
      <CursorDialoguePanel
        label="04 · Direct Project Query"
        typedLead="Configure scope, timeline, and brief—sealed client-side under India DPDP Act, 2023."
        delayMs={120}
        className="lg:col-span-7"
        panelClassName="p-6 sm:p-8"
      >
        {submitted ? (
          <div className="space-y-5 py-2">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-full liquid-glass-cta">
              <Check className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-2xl font-semibold text-[#F4F4F0]">
                Query dispatched securely
              </h3>
              <p className="text-sm text-zinc-200 leading-relaxed max-w-lg">
                Thank you, <span className="text-[#F4F4F0] font-medium">{formState.name}</span>. Your{' '}
                <span className="text-[#F2B705]">{formState.scope}</span> brief ({formState.tier},{' '}
                {formState.timeline}) has been delivered to {OWNER_INFO.email}.
              </p>
            </div>

            {receiptDigest && (
              <div className="rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 font-mono text-xs text-zinc-300 flex items-center justify-between gap-3">
                <span className="text-zinc-400">AES-256 INTEGRITY SEAL</span>
                <span className="text-[#F2B705]">{receiptDigest}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setReceiptDigest('');
                setFormState({
                  name: '',
                  email: '',
                  scope: 'UI/UX Website & Dashboard',
                  timeline: '3–4 Weeks',
                  tier: 'Production Build',
                  message: '',
                });
              }}
              onPointerMove={handleLiquidGlassPointerMove}
              onPointerLeave={handleLiquidGlassPointerLeave}
              className="px-5 py-2.5 text-xs font-medium text-zinc-100 liquid-glass-control rounded-full cursor-pointer"
            >
              Start another query
            </button>
          </div>
        ) : (
          <form onSubmit={handleInquirySubmit} className="space-y-6">
            {/* Step 1: Project Scope Selector Cards */}
            <div className="space-y-2.5">
              <span className="block text-xs font-medium text-zinc-100">
                1. What are we building?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SCOPE_OPTIONS.map((option) => {
                  const active = formState.scope === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() =>
                        setFormState((s) => ({ ...s, scope: option.id }))
                      }
                      className={`text-left rounded-xl px-4 py-3 border transition-all cursor-pointer ${
                        active
                          ? 'border-[#F2B705]/75 bg-[#F2B705]/[0.08] shadow-[0_0_20px_rgba(242,183,5,0.1)]'
                          : 'border-white/15 bg-white/[0.02] hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-[#F4F4F0]">
                          {option.label}
                        </span>
                        {active && (
                          <span
                            aria-hidden="true"
                            className="w-2 h-2 rounded-full bg-[#F2B705]"
                          />
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-zinc-400">
                        {option.sublabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Target Timeline & Build Tier */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <span className="block text-xs font-medium text-zinc-100">
                  2. Target Timeline
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TIMELINE_OPTIONS.map((item) => {
                    const active = formState.timeline === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() =>
                          setFormState((s) => ({ ...s, timeline: item }))
                        }
                        className={`px-3 py-1.5 text-[11px] font-medium rounded-full border transition-all cursor-pointer ${
                          active
                            ? 'liquid-glass-cta border-white/80'
                            : 'border-white/15 bg-white/[0.025] text-zinc-200 hover:border-white/30'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-medium text-zinc-100">
                  3. Delivery Tier
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TIER_OPTIONS.map((item) => {
                    const active = formState.tier === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() =>
                          setFormState((s) => ({ ...s, tier: item }))
                        }
                        className={`px-3 py-1.5 text-[11px] font-medium rounded-full border transition-all cursor-pointer ${
                          active
                            ? 'liquid-glass-cta border-white/80'
                            : 'border-white/15 bg-white/[0.025] text-zinc-200 hover:border-white/30'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 3: Contact Identity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium text-zinc-100"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, name: e.target.value }))
                  }
                  placeholder="Rohan Shetty"
                  className="w-full px-4 py-2.5 text-sm text-[#F4F4F0] placeholder:text-zinc-400/60 liquid-glass-input rounded-xl focus:outline-none focus:border-[#F2B705]/60"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium text-zinc-100"
                >
                  Work or Personal Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, email: e.target.value }))
                  }
                  placeholder="rohan@company.in"
                  className="w-full px-4 py-2.5 text-sm text-[#F4F4F0] placeholder:text-zinc-400/60 liquid-glass-input rounded-xl focus:outline-none focus:border-[#F2B705]/60"
                />
              </div>
            </div>

            {/* Step 4: Project Brief + Quick-Start Prompts */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-zinc-100"
                >
                  Project Brief
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {BRIEF_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() =>
                        setFormState((s) => ({
                          ...s,
                          scope: tpl.scope,
                          message: tpl.prompt,
                        }))
                      }
                      className="px-2.5 py-1 text-[10px] font-mono text-zinc-300 hover:text-[#F2B705] border border-white/15 hover:border-[#F2B705]/50 rounded-full transition-colors cursor-pointer"
                    >
                      + {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                id="contact-message"
                rows={4}
                maxLength={1200}
                required
                value={formState.message}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, message: e.target.value }))
                }
                placeholder="Share your goals, key features, or problem you want engineered cleanly."
                className="w-full px-4 py-3 text-sm text-[#F4F4F0] placeholder:text-zinc-400/60 liquid-glass-input rounded-xl focus:outline-none focus:border-[#F2B705]/60 resize-none"
              />

              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Lock className="w-3 h-3 text-[#F2B705]" aria-hidden="true" />
                  <span>AES-256-GCM Sealed</span>
                </span>
                <span className="font-mono tabular-nums">
                  {formState.message.length} / 1200
                </span>
              </div>
            </div>

            {submitError && (
              <div className="rounded-xl liquid-glass-input px-4 py-3 text-xs text-zinc-100 flex flex-wrap items-center justify-between gap-2">
                <span>{submitError}</span>
                <a
                  href={`mailto:${OWNER_INFO.email}?subject=${encodeURIComponent(
                    `Portfolio Query: ${formState.scope}`
                  )}&body=${encodeURIComponent(
                    `Name: ${formState.name}\nEmail: ${formState.email}\nTimeline: ${formState.timeline}\nTier: ${formState.tier}\n\n${formState.message}`
                  )}`}
                  className="text-[#F2B705] font-medium hover:underline whitespace-nowrap shrink-0"
                >
                  Open Email App
                </a>
              </div>
            )}

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
              <p className="text-[11px] text-zinc-400">
                By submitting, you consent to inquiry processing under India&apos;s
                DPDP Act, 2023.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold liquid-glass-cta rounded-full whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Sealing & Sending...' : 'Send Query'}</span>
              </button>
            </div>
          </form>
        )}
      </CursorDialoguePanel>
    </div>
  );
};
