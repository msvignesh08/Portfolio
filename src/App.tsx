import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, ExternalLink } from 'lucide-react';
import { CookieConsent } from './components/CookieConsent';
import { CornerIntegratedPortrait } from './components/CornerIntegratedPortrait';
import { CursorDialoguePanel } from './components/CursorDialoguePanel';
import { DotPortraitCanvas } from './components/DotPortraitCanvas';
import { GitHubShowcase } from './components/GitHubShowcase';
import {
  HelperDialogueStage,
  type DialogueBoxSpec,
} from './components/HelperDialogueStage';
import { InquiryStudio } from './components/InquiryStudio';
import { KineticTypewriter } from './components/KineticTypewriter';
import { LegalModal } from './components/LegalModal';
import { PrecisionCursor } from './components/PrecisionCursor';
import { ProjectCard } from './components/ProjectCard';
import { ProjectLightbox } from './components/ProjectLightbox';
import { ScrollReveal } from './components/ScrollReveal';
import { StripeBackdrop } from './components/StripeBackdrop';
import { WorkflowSimulation } from './components/WorkflowSimulation';
import type { LegalTabId } from './data/legal';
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

const FILTER_OPTIONS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Web & UI/UX' },
  { id: 'mobile', label: 'Mobile & Apps' },
  { id: 'backend', label: 'Automation & API' },
];

const INTRO_DIALOGUE_BOXES: DialogueBoxSpec[] = [
  {
    id: 'design-language',
    label: '01 · Design Language',
    text: 'The dot physics, optical liquid glass, and kinetic scroll you just moved through are my baseline for bespoke websites and professional dashboards.',
    delayMs: 120,
  },
  {
    id: 'engineering-security',
    label: '02 · Engineering & Security',
    text: 'I am M S Vignesh—an AI-Native Product Builder pursuing B.E. Mechatronics at MITE (2030), shipping encrypted servers, dashboards, and Android apps rather than fragile vibecode.',
    delayMs: 360,
  },
];

const CAPABILITY_BOXES: DialogueBoxSpec[] = CAPABILITIES.map((cap, idx) => ({
  id: `cap-${cap.number}`,
  label: cap.number,
  title: cap.title,
  text: cap.description,
  footer: cap.deliverables,
  delayMs: idx * 200,
}));

const ABOUT_DIALOGUE_BOXES: DialogueBoxSpec[] = [
  {
    id: 'about-product-ethos',
    label: '01 · Builder Profile',
    text: 'I am M S Vignesh—an AI-Native Product Builder by passion and freelancer open to work, shipping practical websites, professional dashboards, mobile apps, and backend servers built on real engineering rather than fragile vibecode.',
    delayMs: 100,
  },
  {
    id: 'about-mechatronics',
    label: '02 · MITE Mechatronics (2030)',
    text: 'Currently pursuing my B.E. in Mechatronics Engineering at MITE, Moodabidri (graduating in 2030), I combine Claude with solid fundamentals in encryption, authentication flows, and clean API architecture to ship secure full-stack products with discipline.',
    delayMs: 320,
  },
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

  const [legalTab, setLegalTab] = useState<LegalTabId | null>(null);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);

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

  return (
    <div className="relative min-h-screen bg-[#000000] text-[#F4F4F0] flex flex-col overflow-x-clip">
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
            {/* Subtle light-color optical aura behind the opening dot portrait */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 -inset-x-12 rounded-full blur-[76px] transition-opacity duration-500 ${
                heroDisintegrated ? 'opacity-0' : 'opacity-55'
              }`}
              style={{
                background:
                  'radial-gradient(ellipse 56% 54% at 50% 48%, rgba(186,230,253,0.16) 0%, rgba(253,230,138,0.12) 40%, rgba(224,215,255,0.10) 68%, transparent 100%)',
              }}
            />

            {/* Monumental Real Liquid Glass Name layered behind the ~10,000-dot thinking portrait (z-10 < canvas z-20) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none transition-opacity duration-300"
              style={{
                opacity: Math.max(0, 1 - flowProgress * 5),
              }}
            >
              <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-full"
              >
                <defs>
                  {/* Real 3D specular bevel & curved refractive glass surface filter */}
                  <filter
                    id="liquid-glass-text-filter"
                    x="-10%"
                    y="-15%"
                    width="120%"
                    height="130%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feGaussianBlur
                      in="SourceAlpha"
                      stdDeviation="4.5"
                      result="glassSurface"
                    />
                    <feSpecularLighting
                      in="glassSurface"
                      surfaceScale="6.5"
                      specularConstant="1.35"
                      specularExponent="34"
                      lightingColor="#ffffff"
                      result="topLeftSpecular"
                    >
                      <fePointLight x="420" y="90" z="340" />
                    </feSpecularLighting>
                    <feComposite
                      in="topLeftSpecular"
                      in2="SourceAlpha"
                      operator="in"
                      result="clippedSpecular"
                    />
                    <feSpecularLighting
                      in="glassSurface"
                      surfaceScale="4"
                      specularConstant="0.7"
                      specularExponent="22"
                      lightingColor="#e0f2fe"
                      result="rimSpecular"
                    >
                      <fePointLight x="1320" y="760" z="260" />
                    </feSpecularLighting>
                    <feComposite
                      in="rimSpecular"
                      in2="SourceAlpha"
                      operator="in"
                      result="clippedRimSpecular"
                    />
                    <feMerge>
                      <feMergeNode in="SourceGraphic" />
                      <feMergeNode in="clippedSpecular" />
                      <feMergeNode in="clippedRimSpecular" />
                    </feMerge>
                  </filter>

                  {/* Translucent frosted optical glass body */}
                  <linearGradient
                    id="liquid-glass-body"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="rgba(255,255,255,0.38)" />
                    <stop offset="28%" stopColor="rgba(255,255,255,0.10)" />
                    <stop offset="56%" stopColor="rgba(255,255,255,0.22)" />
                    <stop offset="82%" stopColor="rgba(255,255,255,0.07)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.32)" />
                  </linearGradient>

                  {/* Luminous liquid-glass edge refraction rim */}
                  <linearGradient
                    id="liquid-glass-rim"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="rgba(255,255,255,0.88)" />
                    <stop offset="45%" stopColor="rgba(228,228,231,0.34)" />
                    <stop offset="75%" stopColor="rgba(242,183,5,0.32)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.72)" />
                  </linearGradient>
                </defs>

                <g filter="url(#liquid-glass-text-filter)">
                  <text
                    x="800"
                    y="290"
                    textAnchor="middle"
                    fill="url(#liquid-glass-body)"
                    stroke="url(#liquid-glass-rim)"
                    strokeWidth="2.2"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '126px',
                      letterSpacing: '0.28em',
                    }}
                  >
                    M S
                  </text>
                  <text
                    x="800"
                    y="598"
                    textAnchor="middle"
                    fill="url(#liquid-glass-body)"
                    stroke="url(#liquid-glass-rim)"
                    strokeWidth="3.2"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '332px',
                      letterSpacing: '-0.055em',
                    }}
                  >
                    VIGNESH
                  </text>
                </g>
              </svg>
            </div>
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

            {/* Right narrative column with next-gen auto-typing & cursor-magnetic dialogue boxes */}
            <ScrollReveal mode="section" className="lg:col-span-8">
              <div className="space-y-7">
                <h1
                  className="font-display font-bold tracking-tight text-[#F4F4F0] leading-[1.06] [text-wrap:balance]"
                  style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.75rem)' }}
                >
                  <KineticTypewriter
                    text="Crafted to be felt before a word is read— "
                    speedMs={24}
                    showCaret={false}
                  />
                  <KineticTypewriter
                    text="websites, dashboards, apps, and live servers."
                    textClassName="stripe-gradient-text"
                    speedMs={22}
                    delayMs={900}
                  />
                </h1>

                {/* Helper Cursors click-drag & size the Liquid Glass Dialogue Boxes from corner to corner, then type text inside */}
                <HelperDialogueStage boxes={INTRO_DIALOGUE_BOXES} />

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
              freelancer open to work · ui/ux websites · professional dashboards
              · engineered systems · encryption &amp; security · mobile
              applications ·
            </span>
            <span className="px-6">
              freelancer open to work · ui/ux websites · professional dashboards
              · engineered systems · encryption &amp; security · mobile
              applications ·
            </span>
            <span className="px-6">
              freelancer open to work · ui/ux websites · professional dashboards
              · engineered systems · encryption &amp; security · mobile
              applications ·
            </span>
            <span className="px-6">
              freelancer open to work · ui/ux websites · professional dashboards
              · engineered systems · encryption &amp; security · mobile
              applications ·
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
                  <KineticTypewriter text="Selected Projects" speedMs={28} />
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
                  <KineticTypewriter
                    text="Skills & Capabilities"
                    speedMs={26}
                  />
                </h2>
                <p className="text-sm sm:text-base text-zinc-200/85">
                  Templates fade quickly; tactile typography, responsive physics,
                  and optical precision stay memorable. Engineered cleanly with
                  Claude from first interaction to live deployment.
                </p>
              </div>

              <HelperDialogueStage
                variant="feature"
                columnsClassName="grid grid-cols-1 md:grid-cols-3 gap-6"
                boxes={CAPABILITY_BOXES}
              />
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
              <div className="lg:col-span-5 space-y-6">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0]">
                  <KineticTypewriter text="About & Education" speedMs={26} />
                </h2>
                <HelperDialogueStage
                  columnsClassName="grid grid-cols-1 gap-4"
                  boxes={ABOUT_DIALOGUE_BOXES}
                />
              </div>

              <CursorDialoguePanel
                label="03 · Verified Milestones"
                typedLead="Active production builds, academic track, and freelance availability."
                delayMs={180}
                className="lg:col-span-7"
                panelClassName="px-6 sm:px-8 py-6"
              >
                <div className="divide-y divide-white/15">
                  {RECOGNITIONS.map((item) => (
                    <div
                      key={`${item.year}-${item.honor}`}
                      className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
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
              </CursorDialoguePanel>
            </div>
          </ScrollReveal>
        </section>

        <div className="stripe-hairline" aria-hidden="true" />

        {/* Cinematic 4-Stage Engineering Workflow Simulation: Analysis -> Base Build -> Main Build -> Tight Encryption */}
        <section
          id="workflow"
          className="max-w-[1320px] mx-auto px-6 lg:px-10 py-20 lg:py-24"
        >
          <ScrollReveal mode="section">
            <WorkflowSimulation />
          </ScrollReveal>
        </section>

        <div className="stripe-hairline" aria-hidden="true" />

        {/* Upgraded Query & Direct Inquiry Studio */}
        <section id="contact" className="relative">
          <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
            <ScrollReveal mode="section">
              <InquiryStudio />
            </ScrollReveal>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer with Legal & Compliance Links */}
      <footer className="relative z-10 border-t border-white/15 bg-black/80 backdrop-blur-xl">
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-8 space-y-4 text-xs text-zinc-300/80">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <span>
              © 2026 {OWNER_INFO.name} · B.E. Mechatronics, MITE Moodabidri (2030)
              · Freelancer Open to Work.
            </span>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href={OWNER_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F4F4F0] transition-colors whitespace-nowrap"
              >
                GitHub
              </a>
              <a
                href="#work"
                className="hover:text-[#F4F4F0] transition-colors whitespace-nowrap"
              >
                Projects
              </a>
              <a
                href="#practice"
                className="hover:text-[#F4F4F0] transition-colors whitespace-nowrap"
              >
                Skills
              </a>
              <a
                href="#top"
                className="hover:text-[#F4F4F0] transition-colors whitespace-nowrap"
              >
                Back to top
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-zinc-400">
            <span>
              Imprint: {OWNER_INFO.name} · Moodabidri, Karnataka, India ·{' '}
              <a
                href={`mailto:${OWNER_INFO.email}`}
                className="hover:text-[#F2B705] transition-colors"
              >
                {OWNER_INFO.email}
              </a>
            </span>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <button
                type="button"
                onClick={() => setLegalTab('privacy')}
                className="hover:text-[#F4F4F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                DPDP Privacy Notice
              </button>
              <button
                type="button"
                onClick={() => setLegalTab('terms')}
                className="hover:text-[#F4F4F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                Terms of Use
              </button>
              <button
                type="button"
                onClick={() => setCookieSettingsOpen(true)}
                className="hover:text-[#F4F4F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                Consent Settings
              </button>
              <button
                type="button"
                onClick={() => setLegalTab('licenses')}
                className="hover:text-[#F4F4F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                Open Source Licenses
              </button>
            </div>
          </div>
        </div>
      </footer>

      <ProjectLightbox
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <LegalModal
        activeTab={legalTab}
        onSelectTab={setLegalTab}
        onClose={() => setLegalTab(null)}
      />

      <CookieConsent
        forceOpen={cookieSettingsOpen}
        onCloseForceOpen={() => setCookieSettingsOpen(false)}
        onOpenCookiePolicy={() => setLegalTab('cookies')}
      />

      <PrecisionCursor />
    </div>
  );
}
