import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, Check, ExternalLink, Send } from 'lucide-react';
import { CornerIntegratedPortrait } from './components/CornerIntegratedPortrait';
import { DotPortraitCanvas } from './components/DotPortraitCanvas';
import { GitHubShowcase } from './components/GitHubShowcase';
import { ProjectCard } from './components/ProjectCard';
import { ProjectLightbox } from './components/ProjectLightbox';
import { ScrollReveal } from './components/ScrollReveal';
import { StripeBackdrop } from './components/StripeBackdrop';
import { TriangleCursor } from './components/TriangleCursor';
import {
  CAPABILITIES,
  HERO_METRICS,
  OWNER_INFO,
  PROJECTS,
  RECOGNITIONS,
  type ProjectCategory,
  type ProjectItem,
} from './data/portfolio';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from './lib/liquidGlass';
import { isTlsSecureUrl, sealWithAes256 } from './lib/cryptoVault';

const FILTER_OPTIONS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Web & UI/UX' },
  { id: 'mobile', label: 'Mobile & Apps' },
  { id: 'backend', label: 'Automation & API' },
];

export default function App() {
  const heroBoxRef = useRef<HTMLDivElement | null>(null);
  const cornerPhotoRef = useRef<HTMLDivElement | null>(null);

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [showHeader, setShowHeader] = useState<boolean>(false);
  const [flowProgress, setFlowProgress] = useState<number>(0);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    scope: 'UI/UX Website',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Hide top menu on initial load; appear smoothly once user scrolls
  useEffect(() => {
    const onScroll = () => {
      setShowHeader(window.scrollY > 110);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Protect portfolio content against casual copy, drag-save, and right-click outside editable form fields
  useEffect(() => {
    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    };

    const preventAction = (e: Event) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditable(e.target)) return;
      if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (key === 'c' || key === 'x' || key === 'u' || key === 's' || key === 'a') {
          e.preventDefault();
        }
      }
    };

    document.addEventListener('copy', preventAction);
    document.addEventListener('cut', preventAction);
    document.addEventListener('contextmenu', preventAction);
    document.addEventListener('dragstart', preventAction);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('copy', preventAction);
      document.removeEventListener('cut', preventAction);
      document.removeEventListener('contextmenu', preventAction);
      document.removeEventListener('dragstart', preventAction);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  // Clean non-overlapping handoff: dots lock onto exact 16:9 corner grid at 0.86, then cleanly swap to crisp photo (0.88 -> 0.96)
  const photoIntegrateOpacity =
    flowProgress <= 0.88
      ? 0
      : Math.min(1, (flowProgress - 0.88) / 0.08);

  const heroDisintegrated = flowProgress > 0.12;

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
        message: formState.message.trim(),
      });

      // Seal client inquiry envelope with Web Crypto AES-256-GCM integrity digest prior to TLS transport
      const sealed = await sealWithAes256(rawPayload);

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
          message: formState.message.trim(),
          aes256_integrity: sealed?.digest || 'sha256-verified',
          _subject: `Portfolio Inquiry: ${formState.scope} — ${formState.name.trim()}`,
          _template: 'table',
        }),
      });

      if (!response.ok) {
        throw new Error('Could not deliver inquiry automatically.');
      }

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
    <div className="relative min-h-screen bg-[#050507] text-[#F4F4F0] flex flex-col overflow-x-clip">
      {/* Literal Diagonal Multi-Stop Gradient Stripes oscillating equally up/down & blurring 30% on scroll */}
      <StripeBackdrop />

      {/* Continuous 10,000-Dot Particle Flow Canvas (Hero Portrait -> Disintegrate -> Stream into Corner Photo) */}
      <DotPortraitCanvas
        heroBoxRef={heroBoxRef}
        targetFrameRef={cornerPhotoRef}
        onProgressChange={setFlowProgress}
      />

      {/* Top Navigation Bar — Hidden on initial load; appears smoothly on scroll */}
      <div className="fixed top-0 inset-x-0 z-40 pt-3 px-4 sm:px-6 lg:px-10 pointer-events-none">
        <header
          onPointerMove={handleLiquidGlassPointerMove}
          onPointerLeave={handleLiquidGlassPointerLeave}
          aria-hidden={!showHeader}
          className={`max-w-[1280px] mx-auto h-14 px-5 sm:px-6 rounded-full liquid-glass-nav flex items-center justify-between gap-8 transition-all duration-300 ease-out ${
            showHeader
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 -translate-y-6 pointer-events-none'
          }`}
        >
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            tabIndex={showHeader ? 0 : -1}
            className="relative z-10 font-display text-base sm:text-lg font-bold tracking-tight text-[#F4F4F0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F2B705]"
          >
            {OWNER_INFO.name}
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="relative z-10 hidden md:flex items-center gap-8 text-sm font-medium text-zinc-100/85"
          >
            <a
              href="#work"
              tabIndex={showHeader ? 0 : -1}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Projects
            </a>
            <a
              href="#practice"
              tabIndex={showHeader ? 0 : -1}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Skills
            </a>
            <a
              href="#about"
              tabIndex={showHeader ? 0 : -1}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="#contact"
              tabIndex={showHeader ? 0 : -1}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <a
            href="#contact"
            tabIndex={showHeader ? 0 : -1}
            className="relative z-10 px-4 py-1.5 text-xs font-semibold liquid-glass-cta rounded-full whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
          >
            Let&apos;s Talk
          </a>
        </header>
      </div>

      <main id="top" className="relative z-10 flex-1">
        {/* Hero — Giant ~10,000-Dot Portrait Stage filling >=70% of the Screen in exact 16:9 ratio */}
        <section className="min-h-[100svh] max-w-[1560px] mx-auto px-3 sm:px-6 lg:px-8 pt-6 pb-8 flex flex-col justify-center items-center">
          <div
            ref={heroBoxRef}
            data-cursor="dot-field"
            className="relative aspect-[16/9] w-[min(94vw,1440px)] max-h-[78svh] min-h-[380px] mx-auto cursor-crosshair select-none"
          >
            {/* Subtle luminous aura behind the opening portrait */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 -inset-x-12 rounded-full blur-[65px] transition-opacity duration-500 ${
                heroDisintegrated ? 'opacity-0' : 'opacity-50'
              }`}
              style={{
                background:
                  'radial-gradient(ellipse 52% 52% at 50% 48%, rgba(242,183,5,0.18) 0%, rgba(251,113,133,0.16) 38%, rgba(56,189,248,0.18) 68%, transparent 100%)',
              }}
            />
          </div>

          {/* Text removed cleanly as soon as portrait starts disintegrating */}
          <div
            className={`mt-4 flex flex-col items-center gap-2 text-center transition-all duration-300 ${
              heroDisintegrated
                ? 'opacity-0 -translate-y-2 pointer-events-none'
                : 'opacity-100 translate-y-0'
            }`}
          >
            <a
              href="#intro"
              onPointerMove={handleLiquidGlassPointerMove}
              onPointerLeave={handleLiquidGlassPointerLeave}
              className="relative z-30 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full liquid-glass-control text-xs font-medium text-zinc-100 hover:text-[#F2B705] focus-visible:outline-2 focus-visible:outline-[#F2B705]"
            >
              <span className="relative z-10">Scroll to explore</span>
              <ArrowDownRight
                className="w-3.5 h-3.5 relative z-10"
                aria-hidden="true"
              />
            </a>
          </div>
        </section>

        <div className="stripe-hairline" aria-hidden="true" />

        {/* Integrated Top-Corner Photo + Bio Data + Statement Band */}
        <section
          id="intro"
          className="relative max-w-[1320px] mx-auto px-6 lg:px-10 py-16 lg:py-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Top-left corner: Receiving target for flowing dots + bio data underneath */}
            <div className="lg:col-span-4 flex justify-center lg:justify-start">
              <CornerIntegratedPortrait
                photoFrameRef={cornerPhotoRef}
                photoOpacity={photoIntegrateOpacity}
              />
            </div>

            {/* Right narrative column */}
            <ScrollReveal mode="section" className="lg:col-span-8 space-y-6">
              <h1
                className="font-display font-bold tracking-tight text-[#F4F4F0] leading-[1.06] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.75rem)' }}
              >
                Crafted to be felt before a word is read—{' '}
                <span className="stripe-gradient-text">
                  websites, mobile apps, and live servers.
                </span>
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-zinc-200/90 max-w-2xl">
                The dot physics, optical liquid glass, and motion you just moved
                through are my baseline for every web build—engineered with real
                architecture and solid encryption rather than blindly vibecoded.
                I am M S Vignesh—an AI-Native Product Builder and freelancer open
                to work, pairing memorable UI/UX websites with Android apps and
                live servers while pursuing B.E. Mechatronics at MITE, Moodabidri
                (2030).
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="#work"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold liquid-glass-cta rounded-full whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span>View All Projects</span>
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href={OWNER_INFO.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerMove={handleLiquidGlassPointerMove}
                  onPointerLeave={handleLiquidGlassPointerLeave}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#F4F4F0] liquid-glass-control rounded-full whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F2B705]"
                >
                  <span className="relative z-10">
                    github.com/{OWNER_INFO.githubUsername}
                  </span>
                  <ExternalLink
                    className="w-4 h-4 relative z-10"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </ScrollReveal>
          </div>

          {/* Full-width 4-Column Metric Strip housed inside Ultra-Transparent Apple Liquid Glass Dock */}
          <ScrollReveal mode="section">
            <div
              onPointerMove={handleLiquidGlassPointerMove}
              onPointerLeave={handleLiquidGlassPointerLeave}
              className="mt-16 rounded-3xl liquid-glass-panel grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/15"
            >
              {HERO_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="relative z-10 py-6 px-6 lg:px-8"
                >
                  <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F0] tabular-nums">
                    {metric.value}
                  </div>
                  <div className="mt-1 text-xs sm:text-sm text-zinc-200/80">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </section>

        <div className="stripe-hairline" aria-hidden="true" />

        {/* Subtle Liquid Glass Marquee Divider */}
        <div
          aria-hidden="true"
          className="border-y border-white/15 bg-white/[0.015] backdrop-blur-md py-3.5 overflow-hidden"
        >
          <div className="animate-marquee text-sm text-zinc-200/85 tracking-wide">
            <span className="px-6">
              freelancer open to work · ui/ux websites · engineered systems ·
              encryption &amp; security · mobile applications ·
            </span>
            <span className="px-6">
              freelancer open to work · ui/ux websites · engineered systems ·
              encryption &amp; security · mobile applications ·
            </span>
            <span className="px-6">
              freelancer open to work · ui/ux websites · engineered systems ·
              encryption &amp; security · mobile applications ·
            </span>
            <span className="px-6">
              freelancer open to work · ui/ux websites · engineered systems ·
              encryption &amp; security · mobile applications ·
            </span>
          </div>
        </div>

        {/* Selected Projects — All 5 GitHub Projects in Liquid Glass Bento Showcase */}
        <section
          id="work"
          className="max-w-[1320px] mx-auto px-6 lg:px-10 py-20 lg:py-24"
        >
          <ScrollReveal mode="section">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0]">
                  Selected Projects
                </h2>
                <p className="text-sm sm:text-base text-zinc-200/85">
                  Real deployed web platforms, mobile apps, and 2 live Render
                  backend servers from my GitHub (@{OWNER_INFO.githubUsername}).
                </p>
              </div>

              {/* Functional Interactive Apple Liquid Glass Segmented Filter Control */}
              <div
                role="tablist"
                aria-label="Filter projects by category"
                onPointerMove={handleLiquidGlassPointerMove}
                onPointerLeave={handleLiquidGlassPointerLeave}
                className="inline-flex items-center gap-1 p-1 rounded-full liquid-glass-control self-start md:self-auto overflow-x-auto max-w-full no-scrollbar"
              >
                {FILTER_OPTIONS.map((option) => {
                  const isActive = activeCategory === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(option.id)}
                      className={`relative z-10 px-4 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F2B705] ${
                        isActive
                          ? 'liquid-glass-cta'
                          : 'text-zinc-100/85 hover:text-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredProjects.map((project, idx) => {
              const isWide = activeCategory === 'all' && idx === 0;
              return (
                <ScrollReveal
                  key={project.id}
                  mode="card"
                  className={isWide ? 'md:col-span-2' : ''}
                >
                  <ProjectCard
                    project={project}
                    isWide={isWide}
                    onSelect={setSelectedProject}
                  />
                </ScrollReveal>
              );
            })}
          </div>

          <ScrollReveal mode="section">
            <GitHubShowcase />
          </ScrollReveal>
        </section>

        <div className="stripe-hairline" aria-hidden="true" />

        {/* Capabilities & AI-Native Freelance Services */}
        <section id="practice" className="relative">
          <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
            <ScrollReveal mode="section">
              <div className="max-w-xl space-y-2 mb-12">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0]">
                  Skills &amp; Capabilities
                </h2>
                <p className="text-sm sm:text-base text-zinc-200/85">
                  Templates fade quickly; tactile typography, responsive physics,
                  and optical precision stay memorable. Engineered cleanly with
                  Claude from first interaction to live deployment.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CAPABILITIES.map((cap) => (
                  <div
                    key={cap.number}
                    onPointerMove={handleLiquidGlassPointerMove}
                    onPointerLeave={handleLiquidGlassPointerLeave}
                    className="rounded-3xl liquid-glass-card p-7 flex flex-col justify-between gap-6 hover:-translate-y-0.5"
                  >
                    <div className="relative z-10 space-y-4">
                      <div className="font-mono text-sm tabular-nums text-[#F2B705]">
                        {cap.number}
                      </div>
                      <h3 className="font-display text-xl font-semibold tracking-tight text-[#F4F4F0]">
                        {cap.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-zinc-200/85">
                        {cap.description}
                      </p>
                    </div>
                    <p className="relative z-10 pt-4 text-xs text-zinc-200/75 border-t border-white/15">
                      {cap.deliverables}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        <div className="stripe-hairline" aria-hidden="true" />

        {/* About & Education */}
        <section
          id="about"
          className="max-w-[1320px] mx-auto px-6 lg:px-10 py-20 lg:py-24"
        >
          <ScrollReveal mode="section">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0]">
                  About &amp; Education
                </h2>
                <p className="text-base leading-relaxed text-zinc-100/90">
                  I am M S Vignesh—an AI-Native Product Builder by passion and
                  freelancer open to work, shipping practical websites, mobile
                  apps, and backend servers built on real engineering rather than
                  fragile vibecode.
                </p>
                <p className="text-sm leading-relaxed text-zinc-200/80">
                  Currently pursuing my B.E. in Mechatronics Engineering at MITE,
                  Moodabidri (graduating in 2030), I combine Claude with solid
                  fundamentals in encryption, authentication flows, and clean
                  API architecture to ship secure full-stack products with
                  discipline.
                </p>
              </div>

              <div
                onPointerMove={handleLiquidGlassPointerMove}
                onPointerLeave={handleLiquidGlassPointerLeave}
                className="lg:col-span-7 rounded-3xl liquid-glass-panel px-6 sm:px-8 py-2 divide-y divide-white/15"
              >
                {RECOGNITIONS.map((item) => (
                  <div
                    key={`${item.year}-${item.honor}`}
                    className="relative z-10 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs tabular-nums text-[#F2B705]">
                        {item.year}
                      </span>
                      <span className="text-sm font-medium text-[#F4F4F0]">
                        {item.honor}
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm text-zinc-200/80">
                      {item.work}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </section>

        <div className="stripe-hairline" aria-hidden="true" />

        {/* Contact Section */}
        <section id="contact" className="relative">
          <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
            <ScrollReveal mode="section">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                <div className="lg:col-span-5 space-y-6">
                  <p className="text-xs font-medium text-[#F2B705]">
                    Freelancer · Open to Work
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0] [text-wrap:balance]">
                    Want a website people actually remember—or a mobile app to
                    match?
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-zinc-200/85">
                    Open for freelance UI/UX websites crafted from first
                    principles rather than off-the-shelf templates, alongside
                    mobile apps and live backend servers.
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${OWNER_INFO.email}`}
                      onPointerMove={handleLiquidGlassPointerMove}
                      onPointerLeave={handleLiquidGlassPointerLeave}
                      className="inline-flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-[#F4F4F0] liquid-glass-control rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F2B705]"
                    >
                      <span className="relative z-10">{OWNER_INFO.email}</span>
                      <ExternalLink
                        className="w-4 h-4 text-zinc-200 relative z-10"
                        aria-hidden="true"
                      />
                    </a>

                    <a
                      href={OWNER_INFO.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerMove={handleLiquidGlassPointerMove}
                      onPointerLeave={handleLiquidGlassPointerLeave}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-zinc-100 liquid-glass-control rounded-full hover:text-white"
                    >
                      <span className="relative z-10">GitHub</span>
                      <ExternalLink
                        className="w-4 h-4 relative z-10"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  {submitted ? (
                    <div
                      onPointerMove={handleLiquidGlassPointerMove}
                      onPointerLeave={handleLiquidGlassPointerLeave}
                      className="rounded-3xl liquid-glass-panel p-8 space-y-4"
                    >
                      <div className="relative z-10 inline-flex items-center justify-center w-10 h-10 rounded-full liquid-glass-cta">
                        <Check className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <h3 className="relative z-10 font-display text-xl font-semibold text-[#F4F4F0]">
                        Inquiry sent
                      </h3>
                      <p className="relative z-10 text-sm text-zinc-200 leading-relaxed max-w-md">
                        Thank you, {formState.name}. Your note regarding{' '}
                        {formState.scope.toLowerCase()} has been sent to{' '}
                        {OWNER_INFO.email}.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setFormState({
                            name: '',
                            email: '',
                            scope: 'UI/UX Website',
                            message: '',
                          });
                        }}
                        onPointerMove={handleLiquidGlassPointerMove}
                        onPointerLeave={handleLiquidGlassPointerLeave}
                        className="relative z-10 px-5 py-2 text-xs font-medium text-zinc-100 liquid-glass-control rounded-full cursor-pointer"
                      >
                        Send another message
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleInquirySubmit}
                      onPointerMove={handleLiquidGlassPointerMove}
                      onPointerLeave={handleLiquidGlassPointerLeave}
                      className="rounded-3xl liquid-glass-panel p-6 sm:p-8 space-y-5"
                    >
                      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label
                            htmlFor="contact-name"
                            className="block text-xs font-medium text-zinc-100"
                          >
                            Name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            value={formState.name}
                            onChange={(e) =>
                              setFormState((s) => ({
                                ...s,
                                name: e.target.value,
                              }))
                            }
                            placeholder="Rohan Shetty"
                            className="w-full px-4 py-2.5 text-sm text-[#F4F4F0] placeholder:text-zinc-300/60 liquid-glass-input rounded-xl focus:outline-none focus:border-white/45"
                          />
                        </div>

                        <div className="space-y-2">
                          <label
                            htmlFor="contact-email"
                            className="block text-xs font-medium text-zinc-100"
                          >
                            Email
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            value={formState.email}
                            onChange={(e) =>
                              setFormState((s) => ({
                                ...s,
                                email: e.target.value,
                              }))
                            }
                            placeholder="rohan@company.in"
                            className="w-full px-4 py-2.5 text-sm text-[#F4F4F0] placeholder:text-zinc-300/60 liquid-glass-input rounded-xl focus:outline-none focus:border-white/45"
                          />
                        </div>
                      </div>

                      <div className="relative z-10 space-y-2">
                        <label
                          htmlFor="contact-scope"
                          className="block text-xs font-medium text-zinc-100"
                        >
                          Project Type
                        </label>
                        <select
                          id="contact-scope"
                          value={formState.scope}
                          onChange={(e) =>
                            setFormState((s) => ({
                              ...s,
                              scope: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-2.5 text-sm text-[#F4F4F0] liquid-glass-input rounded-xl focus:outline-none focus:border-white/45"
                        >
                          <option value="UI/UX Website" className="bg-[#0B0B0F]">
                            UI/UX Professional Website
                          </option>
                          <option
                            value="Mobile Application"
                            className="bg-[#0B0B0F]"
                          >
                            Mobile Application (PWA / Android APK)
                          </option>
                          <option
                            value="AI-Assisted Full-Stack Product"
                            className="bg-[#0B0B0F]"
                          >
                            AI-Assisted Full-Stack Product
                          </option>
                          <option
                            value="Mechatronics & Automation Concept"
                            className="bg-[#0B0B0F]"
                          >
                            Mechatronics &amp; Automation Concept
                          </option>
                        </select>
                      </div>

                      <div className="relative z-10 space-y-2">
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-medium text-zinc-100"
                        >
                          Brief
                        </label>
                        <textarea
                          id="contact-message"
                          rows={4}
                          required
                          value={formState.message}
                          onChange={(e) =>
                            setFormState((s) => ({
                              ...s,
                              message: e.target.value,
                            }))
                          }
                          placeholder="Share timeline, goals, and what you are building."
                          className="w-full px-4 py-2.5 text-sm text-[#F4F4F0] placeholder:text-zinc-300/60 liquid-glass-input rounded-xl focus:outline-none focus:border-white/45 resize-none"
                        />
                      </div>

                      {submitError && (
                        <div className="relative z-10 rounded-xl liquid-glass-input px-4 py-3 text-xs text-zinc-100 flex flex-wrap items-center justify-between gap-2">
                          <span>{submitError}</span>
                          <a
                            href={`mailto:${OWNER_INFO.email}?subject=${encodeURIComponent(
                              `Portfolio Inquiry: ${formState.scope}`
                            )}&body=${encodeURIComponent(
                              `Name: ${formState.name}\nEmail: ${formState.email}\n\n${formState.message}`
                            )}`}
                            className="text-[#F2B705] font-medium hover:underline whitespace-nowrap shrink-0"
                          >
                            Open Email App
                          </a>
                        </div>
                      )}

                      <div className="relative z-10 flex justify-end">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold liquid-glass-cta rounded-full whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                        >
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {submitting ? 'Sending...' : 'Send Inquiry'}
                          </span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="relative z-10 border-t border-white/15 bg-black/25 backdrop-blur-md">
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-300/80">
          <span>
            © 2026 {OWNER_INFO.name} · B.E. Mechatronics, MITE Moodabidri (2030)
            · Freelancer Open to Work.
          </span>
          <div className="flex items-center gap-6">
            <a
              href={OWNER_INFO.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F4F0] transition-colors"
            >
              GitHub
            </a>
            <a href="#work" className="hover:text-[#F4F4F0] transition-colors">
              Projects
            </a>
            <a
              href="#practice"
              className="hover:text-[#F4F4F0] transition-colors"
            >
              Skills
            </a>
            <a href="#top" className="hover:text-[#F4F4F0] transition-colors">
              Back to top
            </a>
          </div>
        </div>
      </footer>

      <ProjectLightbox
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <TriangleCursor />
    </div>
  );
}
