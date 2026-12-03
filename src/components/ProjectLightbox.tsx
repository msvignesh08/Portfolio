import React, { useEffect, useState } from 'react';
import { ExternalLink, Layers, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectLightbox: React.FC<ProjectLightboxProps> = ({
  project,
  onClose,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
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
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/60 backdrop-blur-xl"
      onClick={onClose}
    >
      <div
        onPointerMove={handleLiquidGlassPointerMove}
        onPointerLeave={handleLiquidGlassPointerLeave}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl liquid-glass-panel text-[#F4F4F0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar inside modal */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 border-b border-white/15 bg-black/25 backdrop-blur-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-200">
            <span className="font-mono tabular-nums text-[#F2B705]">
              {project.index}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{project.repoName}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            onPointerMove={handleLiquidGlassPointerMove}
            onPointerLeave={handleLiquidGlassPointerLeave}
            aria-label="Close case study"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full liquid-glass-control text-zinc-100 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F2B705]"
          >
            <X className="w-4 h-4 relative z-10" aria-hidden="true" />
          </button>
        </div>

        {/* Visual Frame */}
        <div className="relative z-10 aspect-[16/9] w-full bg-black/45 border-b border-white/15 overflow-hidden">
          {!imgError ? (
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-contain bg-black/45"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 text-zinc-400">
              <Layers className="w-8 h-8 text-[#F2B705]" aria-hidden="true" />
              <span className="text-base font-medium text-zinc-200">
                {project.title}
              </span>
            </div>
          )}
        </div>

        {/* Case Study Details */}
        <div className="relative z-10 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <h2
                id="lightbox-title"
                className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F0]"
              >
                {project.title}
              </h2>
              <p className="text-sm text-zinc-200/80">
                {project.client} · {project.role} · {project.stack}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onPointerMove={handleLiquidGlassPointerMove}
                onPointerLeave={handleLiquidGlassPointerLeave}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#F4F4F0] liquid-glass-control rounded-full whitespace-nowrap shrink-0"
              >
                <span className="relative z-10">GitHub Repo</span>
                <ExternalLink
                  className="w-3.5 h-3.5 relative z-10"
                  aria-hidden="true"
                />
              </a>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold liquid-glass-cta rounded-full whitespace-nowrap shrink-0"
                >
                  <span>Live App</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <p className="text-base leading-relaxed text-zinc-100/90 max-w-3xl">
            {project.summary}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/15">
            <div className="space-y-1.5">
              <h3 className="text-xs font-medium text-zinc-300/80">
                Technical Architecture
              </h3>
              <p className="text-sm leading-relaxed text-zinc-100/90">
                {project.architecture}
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xs font-medium text-zinc-300/80">
                Outcome &amp; Learnings
              </h3>
              <p className="text-sm leading-relaxed text-zinc-100/90">
                {project.outcome}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
