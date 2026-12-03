import React, { useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';

interface ProjectCardProps {
  project: ProjectItem;
  isWide?: boolean;
  onSelect: (project: ProjectItem) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isWide = false,
  onSelect,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      onPointerMove={handleLiquidGlassPointerMove}
      onPointerLeave={handleLiquidGlassPointerLeave}
      className={`group relative rounded-3xl liquid-glass-card overflow-hidden hover:-translate-y-1 ${
        isWide ? 'md:col-span-2' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(project)}
        className="relative z-10 w-full h-full text-left flex flex-col p-3 focus-visible:outline-2 focus-visible:outline-[#F2B705] cursor-pointer"
      >
        {/* Nested Media Frame (r_inner = 24px - 12px = 12px) */}
        <div
          className={`relative w-full rounded-xl overflow-hidden bg-black/35 border border-white/15 ${
            isWide ? 'aspect-[16/10] md:aspect-[16/9]' : 'aspect-[4/3]'
          }`}
        >
          {!imgError ? (
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 bg-gradient-to-br from-white/5 to-black/50 text-zinc-400">
              <Layers className="w-6 h-6 text-[#F2B705]" aria-hidden="true" />
              <span className="text-sm font-medium text-zinc-200 text-center">
                {project.title}
              </span>
            </div>
          )}
        </div>

        {/* Unboxed Metadata & Title */}
        <div className="flex flex-1 flex-col justify-between gap-4 px-3 pt-5 pb-3">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-200/85">
              <span className="font-mono tabular-nums text-[#F2B705]">
                {project.index}
              </span>
              <span aria-hidden="true">·</span>
              <span>{project.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <h3 className="text-xl font-semibold tracking-tight text-[#F4F4F0] group-hover:text-white transition-colors">
                {project.title}
              </h3>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full liquid-glass-control shrink-0">
                <ArrowUpRight
                  className="w-4 h-4 text-zinc-100 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F2B705]"
                  aria-hidden="true"
                />
              </span>
            </div>

            <p className="text-sm leading-relaxed text-zinc-200/85 line-clamp-2">
              {project.summary}
            </p>
          </div>

          <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-3 text-xs text-zinc-200/80">
            <span className="font-mono truncate">{project.stack}</span>
            <span className="text-white/95 group-hover:text-[#F2B705] transition-colors whitespace-nowrap shrink-0">
              Inspect project
            </span>
          </div>
        </div>
      </button>
    </div>
  );
};
