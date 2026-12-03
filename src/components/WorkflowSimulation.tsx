import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react';
import { KineticTypewriter } from './KineticTypewriter';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';

interface WorkflowStage {
  id: string;
  step: string;
  label: string;
  headline: string;
  summary: string;
  badge: string;
  metrics: { label: string; value: string }[];
}

interface ScenarioPreset {
  id: string;
  name: string;
  problemStatement: string;
  blueprintTag: string;
  encryptionCipher: string;
}

const SCENARIOS: ScenarioPreset[] = [
  {
    id: 'fullstack',
    name: 'Encrypted Web & API',
    problemStatement:
      'Slow template site with exposed API keys & unverified client payloads.',
    blueprintTag: 'React + Express TLS + AES-256-GCM',
    encryptionCipher: 'AES-256-GCM · HKDF-SHA256 · ZERO EXPOSED KEYS',
  },
  {
    id: 'mobile',
    name: 'Android APK & Sync',
    problemStatement:
      'Cross-device rooms drifting out of sync on unstable mobile networks.',
    blueprintTag: 'Android APK + Render REST Engine',
    encryptionCipher: 'HMAC-SHA256 TOKENS · SIGNED APK · TLS 1.3',
  },
  {
    id: 'uiux',
    name: 'Bespoke Motion UI',
    problemStatement:
      'Static SaaS product failing to communicate engineering quality in 3 seconds.',
    blueprintTag: '60fps Canvas + Liquid Glass UI',
    encryptionCipher: 'CSP HARDENED · SUBTLE CRYPTO · DPDP READY',
  },
];

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'analysis',
    step: '01',
    label: 'Analysis',
    headline: 'Deconstructing constraints, failure modes & security surface',
    summary:
      'Before writing a single component, I map bottlenecks, data boundaries, latency targets, and edge-case threats so the architecture solves the root problem.',
    badge: 'DIAGNOSTIC SCAN',
    metrics: [
      { label: 'Bottlenecks Mapped', value: '04 Nodes' },
      { label: 'Target Frame Budget', value: '16.6 ms' },
      { label: 'Threat Boundary', value: 'Isolated' },
    ],
  },
  {
    id: 'base',
    step: '02',
    label: 'Base Build',
    headline: 'Assembling typed schemas, core routes & structural grid',
    summary:
      'Clean TypeScript contracts, database/API schemas, and a responsive optical layout skeleton lock together—no fragile vibecode or patched-on shortcuts.',
    badge: 'STRUCTURAL SKELETON',
    metrics: [
      { label: 'Type Contracts', value: 'Strict TS' },
      { label: 'API Surface', value: 'Normalized' },
      { label: 'Layout Grid', value: '12-Col Fluid' },
    ],
  },
  {
    id: 'main',
    step: '03',
    label: 'Main Build',
    headline: 'Compiling interactive Liquid Glass UI & live backend workers',
    summary:
      'Full interactive motion layers, GPU-accelerated visuals, mobile/APK bindings, and live Render backend endpoints are wired and stress-tested end to end.',
    badge: 'PRODUCTION ASSEMBLY',
    metrics: [
      { label: 'UI Physics', value: '60–120 Hz' },
      { label: 'Bundle Split', value: 'Chunked' },
      { label: 'Runtime State', value: 'Live Sync' },
    ],
  },
  {
    id: 'encryption',
    step: '04',
    label: 'Tight Encryption',
    headline: 'Sealing payloads with Web Crypto AES-256-GCM & strict headers',
    summary:
      'Every channel is locked down—AES-256-GCM envelope integrity, HSTS/TLS enforcement, sanitized boundaries, and India DPDP Act 2023 compliance.',
    badge: 'CRYPTOGRAPHIC SEAL',
    metrics: [
      { label: 'Cipher Suite', value: 'AES-256-GCM' },
      { label: 'Transport Lock', value: 'TLS 1.3 + HSTS' },
      { label: 'Compliance', value: 'DPDP 2023' },
    ],
  },
];

const STAGE_DURATION_MS = 3400;

export const WorkflowSimulation: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [digestPreview, setDigestPreview] = useState('A9F4·82C1·E70B·3D99');

  const scenario = SCENARIOS[scenarioIdx];
  const stage = WORKFLOW_STAGES[activeStageIdx];

  // Start playback smoothly once scrolled into viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setInView(true);
      setIsPlaying(false);
      setStageProgress(1);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Compute an authentic Web Crypto SHA-256 digest snippet for the active scenario
  useEffect(() => {
    let cancelled = false;
    const computeDigest = async () => {
      try {
        if (!window.crypto?.subtle) return;
        const encoded = new TextEncoder().encode(
          `${scenario.id}:${scenario.blueprintTag}:2026`
        );
        const hash = await window.crypto.subtle.digest('SHA-256', encoded);
        const bytes = Array.from(new Uint8Array(hash).slice(0, 8));
        const hex = bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase());
        if (!cancelled) {
          setDigestPreview(
            `${hex[0]}${hex[1]}·${hex[2]}${hex[3]}·${hex[4]}${hex[5]}·${hex[6]}${hex[7]}`
          );
        }
      } catch {
        // Fallback already set
      }
    };
    computeDigest();
    return () => {
      cancelled = true;
    };
  }, [scenario]);

  // Smooth rAF progression across stages 0 -> 1 -> 2 -> 3
  useEffect(() => {
    if (!inView || !isPlaying) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    let rafId = 0;
    let lastTime = performance.now();
    let localElapsed = stageProgress * STAGE_DURATION_MS;

    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      localElapsed += dt;

      if (localElapsed >= STAGE_DURATION_MS) {
        localElapsed = 0;
        setActiveStageIdx((prev) => (prev + 1) % WORKFLOW_STAGES.length);
        setStageProgress(0);
      } else {
        setStageProgress(localElapsed / STAGE_DURATION_MS);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, isPlaying, activeStageIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectStage = (idx: number) => {
    setActiveStageIdx(idx);
    setStageProgress(idx === activeStageIdx ? stageProgress : 0);
  };

  const handleReplay = () => {
    setActiveStageIdx(0);
    setStageProgress(0);
    setIsPlaying(true);
  };

  return (
    <div ref={containerRef} className="space-y-8">
      {/* Header + Problem Preset Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#F2B705]">
            Live Engineering Simulation
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0]">
            <KineticTypewriter
              text="How I solve a problem—from diagnosis to sealed encryption"
              speedMs={18}
              showCaret={false}
            />
          </h2>
          <p className="text-sm sm:text-base text-zinc-200/85">
            Select a real build scenario below to watch how problems pass
            through root analysis, typed base construction, full UI/server
            assembly, and strict cryptographic hardening.
          </p>
        </div>

        {/* Scenario Switcher */}
        <div
          role="tablist"
          aria-label="Select problem scenario"
          onPointerMove={handleLiquidGlassPointerMove}
          onPointerLeave={handleLiquidGlassPointerLeave}
          className="inline-flex items-center gap-1 p-1 rounded-full liquid-glass-control self-start lg:self-auto overflow-x-auto max-w-full no-scrollbar"
        >
          {SCENARIOS.map((item, idx) => {
            const active = idx === scenarioIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setScenarioIdx(idx);
                  setActiveStageIdx(0);
                  setStageProgress(0);
                  setIsPlaying(true);
                }}
                className={`relative z-10 px-3.5 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'liquid-glass-cta'
                    : 'text-zinc-200/85 hover:text-white'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Cinematic Simulation Console */}
      <div
        data-cursor="dialogue"
        onPointerMove={handleLiquidGlassPointerMove}
        onPointerLeave={handleLiquidGlassPointerLeave}
        className="rounded-3xl liquid-glass-panel liquid-glass-dialogue p-5 sm:p-8 space-y-7 overflow-hidden"
      >
        {/* Top Stage Progress Bar & Playback Controls */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/15">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1">
            {WORKFLOW_STAGES.map((item, idx) => {
              const isCurrent = idx === activeStageIdx;
              const isCompleted = idx < activeStageIdx;
              const fillPct = isCompleted
                ? 100
                : isCurrent
                  ? Math.round(stageProgress * 100)
                  : 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  className={`group relative text-left rounded-2xl px-3.5 py-2.5 border transition-all cursor-pointer overflow-hidden ${
                    isCurrent
                      ? 'border-[#F2B705]/65 bg-white/[0.06] shadow-[0_0_24px_rgba(242,183,5,0.12)]'
                      : isCompleted
                        ? 'border-white/25 bg-white/[0.03]'
                        : 'border-white/10 bg-white/[0.015] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span
                      className={
                        isCurrent || isCompleted
                          ? 'text-[#F2B705]'
                          : 'text-zinc-400'
                      }
                    >
                      {item.step}
                    </span>
                    {isCompleted && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#38BDF8]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="mt-0.5 text-xs sm:text-sm font-semibold text-[#F4F4F0] truncate">
                    {item.label}
                  </div>
                  {/* Live stage fill bar */}
                  <div className="mt-2 h-[2px] w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-75"
                      style={{
                        width: `${fillPct}%`,
                        background:
                          idx === 3
                            ? 'linear-gradient(90deg, #38BDF8, #F2B705)'
                            : '#F2B705',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full liquid-glass-control text-xs font-medium text-zinc-100 hover:text-[#F2B705] cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Play</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Restart workflow simulation"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full liquid-glass-control text-zinc-100 hover:text-[#F2B705] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 relative z-10" />
            </button>
          </div>
        </div>

        {/* Center Visual Stage Canvas + Live Narrative Readout */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive Visual Simulation Viewport (7 cols) */}
          <div className="lg:col-span-7 relative rounded-2xl border border-white/15 bg-black/80 p-5 sm:p-6 min-h-[300px] sm:min-h-[325px] flex flex-col justify-between overflow-hidden">
            {/* Subtle Coordinate Blueprint Grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />

            {/* Top Blueprint Header Strip */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-[#F2B705]">{stage.badge}</span>
              <span className="text-zinc-400 truncate max-w-full">
                {scenario.blueprintTag}
              </span>
            </div>

            {/* Stage-Specific Animated Architectural Diagram */}
            <div className="relative z-10 my-5 flex-1 flex items-center justify-center">
              {activeStageIdx === 0 && (
                /* STAGE 01: Problem Analysis Sweep */
                <div className="w-full max-w-md space-y-4">
                  <div className="rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 flex items-start gap-3">
                    <ScanSearch
                      className="w-4 h-4 text-[#F2B705] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono text-zinc-400">
                        INCOMING PROBLEM BRIEF
                      </div>
                      <p className="text-xs sm:text-sm text-[#F4F4F0]">
                        {scenario.problemStatement}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { name: 'Attack Surface', state: 'Audited' },
                      { name: 'State Bottleneck', state: 'Isolated' },
                      { name: 'Latency Target', state: '< 45 ms' },
                      { name: 'DPDP Boundary', state: 'Scoped' },
                    ].map((node, i) => {
                      const lit = stageProgress > i * 0.22;
                      return (
                        <div
                          key={node.name}
                          className={`rounded-xl px-3.5 py-2.5 border transition-all duration-300 ${
                            lit
                              ? 'border-[#F2B705]/55 bg-[#F2B705]/[0.07]'
                              : 'border-white/10 bg-white/[0.02] opacity-55'
                          }`}
                        >
                          <div className="text-[11px] text-zinc-400">
                            {node.name}
                          </div>
                          <div className="mt-0.5 font-mono text-xs font-medium text-[#F4F4F0]">
                            {lit ? node.state : 'Scanning...'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeStageIdx === 1 && (
                /* STAGE 02: Base Foundation Assembly */
                <div className="w-full max-w-md space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 px-1">
                    <span>CORE ARCHITECTURE FOUNDATION</span>
                    <span className="text-[#F2B705]">
                      {Math.min(100, Math.round(stageProgress * 120))}% LOCKED
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { layer: '01 · Types', desc: 'Strict Schema' },
                      { layer: '02 · Auth', desc: 'Token Guard' },
                      { layer: '03 · Engine', desc: 'REST / State' },
                    ].map((block, i) => {
                      const ready = stageProgress > i * 0.25;
                      return (
                        <div
                          key={block.layer}
                          className={`rounded-xl p-3 border transition-all duration-500 ${
                            ready
                              ? 'border-white/30 bg-white/[0.06] translate-y-0 opacity-100'
                              : 'border-dashed border-white/15 bg-transparent translate-y-2 opacity-40'
                          }`}
                        >
                          <Layers
                            className={`w-4 h-4 mb-2 ${
                              ready ? 'text-[#F2B705]' : 'text-zinc-500'
                            }`}
                            aria-hidden="true"
                          />
                          <div className="font-mono text-[11px] text-[#F2B705]">
                            {block.layer}
                          </div>
                          <div className="text-xs font-medium text-[#F4F4F0] mt-0.5">
                            {block.desc}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {/* Interlocking Signal Bus */}
                  <div className="rounded-xl border border-white/15 bg-white/[0.025] px-4 py-2.5 flex items-center justify-between text-xs">
                    <span className="font-mono text-zinc-300">
                      Base Bus · Contract Parity
                    </span>
                    <span className="font-mono text-[#38BDF8]">
                      {stageProgress > 0.7 ? 'VERIFIED' : 'WIRING...'}
                    </span>
                  </div>
                </div>
              )}

              {activeStageIdx === 2 && (
                /* STAGE 03: Main Build (Liquid Glass UI + Live Execution) */
                <div className="w-full max-w-md space-y-3.5">
                  <div className="rounded-2xl border border-white/25 bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-[#38BDF8]/[0.07] p-4 shadow-[0_12px_32px_rgba(0,0,0,0.6)] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Cpu
                          className="w-4 h-4 text-[#38BDF8]"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-xs text-[#F4F4F0]">
                          {scenario.name} · Live Build
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#F2B705]">
                        60 FPS
                      </span>
                    </div>

                    <div className="space-y-2">
                      {[
                        {
                          label: 'Liquid Glass UI & Micro-Motion',
                          pct: Math.min(100, Math.round(stageProgress * 150)),
                        },
                        {
                          label: 'Backend Worker & API Endpoints',
                          pct: Math.min(
                            100,
                            Math.round(Math.max(0, stageProgress - 0.15) * 145)
                          ),
                        },
                        {
                          label: 'Responsive Viewport & Bundle Split',
                          pct: Math.min(
                            100,
                            Math.round(Math.max(0, stageProgress - 0.3) * 155)
                          ),
                        },
                      ].map((bar) => (
                        <div key={bar.label} className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-zinc-300">{bar.label}</span>
                            <span className="font-mono text-zinc-400">
                              {bar.pct}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#F2B705] to-[#38BDF8] transition-[width] duration-75"
                              style={{ width: `${bar.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeStageIdx === 3 && (
                /* STAGE 04: Tight Encryption Vault Seal */
                <div className="w-full max-w-md flex flex-col items-center text-center space-y-4">
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    {/* Rotating outer octagonal ring */}
                    <svg
                      viewBox="0 0 100 100"
                      className="w-24 h-24 transition-transform duration-700"
                      style={{
                        transform: `rotate(${Math.round(stageProgress * 90)}deg)`,
                      }}
                      aria-hidden="true"
                    >
                      <polygon
                        points="30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30"
                        fill="none"
                        stroke="#F2B705"
                        strokeWidth="1.8"
                        strokeDasharray="6 4"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="34"
                        fill="rgba(56,189,248,0.06)"
                        stroke="rgba(56,189,248,0.65)"
                        strokeWidth="1.2"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      {stageProgress > 0.55 ? (
                        <ShieldCheck
                          className="w-8 h-8 text-[#F2B705]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Lock
                          className="w-7 h-7 text-[#38BDF8]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </div>

                  <div className="w-full rounded-xl border border-[#F2B705]/40 bg-[#F2B705]/[0.06] px-4 py-2.5 space-y-1">
                    <div className="font-mono text-[11px] text-[#F2B705]">
                      {scenario.encryptionCipher}
                    </div>
                    <div className="font-mono text-xs text-zinc-200 tracking-wider">
                      SHA-256 SEAL · {digestPreview}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Stage Progress Indicator */}
            <div className="relative z-10 flex items-center justify-between gap-4 pt-3 border-t border-white/10 text-[11px] font-mono text-zinc-400">
              <span>STAGE {stage.step} OF 04</span>
              <span className="text-zinc-200">
                {activeStageIdx === 3 && stageProgress > 0.55
                  ? 'BUILD HARDENED & READY'
                  : 'EXECUTING PIPELINE'}
              </span>
            </div>
          </div>

          {/* Right Architectural Narrative & Live Specs (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[#F2B705]">
                <span>STAGE {stage.step}</span>
                <span aria-hidden="true">·</span>
                <span>{stage.label.toUpperCase()}</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F0] leading-tight">
                {stage.headline}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-200/85">
                {stage.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 pt-2">
              {stage.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-white/15 bg-white/[0.025] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <span className="text-xs text-zinc-300/85">
                    {metric.label}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#F4F4F0]">
                    {metric.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
