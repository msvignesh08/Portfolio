import React from 'react';
import { DEFAULT_PORTRAIT_SRC, OWNER_INFO } from '../data/portfolio';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';

interface CornerIntegratedPortraitProps {
  photoFrameRef: React.RefObject<HTMLDivElement | null>;
  photoOpacity: number;
}

export const CornerIntegratedPortrait: React.FC<
  CornerIntegratedPortraitProps
> = ({ photoFrameRef, photoOpacity }) => {
  return (
    <div className="w-full max-w-[360px]">
      <div
        onPointerMove={handleLiquidGlassPointerMove}
        onPointerLeave={handleLiquidGlassPointerLeave}
        className="rounded-3xl liquid-glass-card p-3 space-y-4"
      >
        {/* Top-corner Destination Frame where the ~10,000 dots stream in and reform the crisp portrait photo */}
        <div
          ref={photoFrameRef}
          className="relative z-10 aspect-[16/9] w-full rounded-xl overflow-hidden bg-black/30 border border-white/15"
        >
          <img
            src={DEFAULT_PORTRAIT_SRC}
            alt="M S Vignesh portrait"
            referrerPolicy="no-referrer"
            style={{
              opacity: photoOpacity,
              transition: 'opacity 120ms linear',
            }}
            className="w-full h-full object-cover object-center grayscale contrast-115 brightness-95"
          />
        </div>

        {/* Bio Data directly under the integrated corner portrait */}
        <div className="relative z-10 px-2 pb-2 space-y-3">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#F4F4F0]">
              {OWNER_INFO.name}
            </h2>
            <p className="text-xs text-[#F2B705] font-medium mt-0.5">
              {OWNER_INFO.title}
            </p>
          </div>

          <dl className="pt-3 border-t border-white/15 space-y-2 text-xs">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-zinc-400 shrink-0">Education</dt>
              <dd className="text-zinc-100 text-right">
                B.E. Mechatronics · {OWNER_INFO.institution}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-zinc-400 shrink-0">Graduation</dt>
              <dd className="font-mono tabular-nums text-zinc-100">
                {OWNER_INFO.graduationYear}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-zinc-400 shrink-0">Workflow</dt>
              <dd className="text-zinc-100 text-right">
                Claude · Full-Stack Systems
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-zinc-400 shrink-0">GitHub</dt>
              <dd className="font-mono text-zinc-100">
                @{OWNER_INFO.githubUsername}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-zinc-400 shrink-0">Email</dt>
              <dd className="font-mono text-zinc-100 truncate">
                {OWNER_INFO.email}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};
