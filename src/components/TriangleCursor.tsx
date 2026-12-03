import React, { useEffect, useRef, useState } from 'react';

type CursorVariant = 'default' | 'interactive' | 'dot-field' | 'hidden';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], label[for], summary';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

export const TriangleCursor: React.FC = () => {
  const [enabled, setEnabled] = useState<boolean>(false);

  const primaryRef = useRef<HTMLDivElement | null>(null);
  const trailRef = useRef<HTMLDivElement | null>(null);
  const primarySvgRef = useRef<SVGSVGElement | null>(null);
  const trailSvgRef = useRef<SVGSVGElement | null>(null);

  const posRef = useRef({
    x: -100,
    y: -100,
    trailX: -100,
    trailY: -100,
    prevX: -100,
    prevY: -100,
    visible: false,
    pressed: false,
    variant: 'default' as CursorVariant,
    tilt: 0,
    trailScale: 1,
    trailRotate: 0,
    scrollRoll: 0,
    scrollVel: 0,
    lastScrollY: 0,
  });

  useEffect(() => {
    const finePointerMq = window.matchMedia('(pointer: fine) and (hover: hover)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateEnabled = () => {
      const isFine = finePointerMq.matches;
      setEnabled(isFine);
      if (isFine) {
        document.documentElement.classList.add('custom-triangle-cursor');
      } else {
        document.documentElement.classList.remove('custom-triangle-cursor');
      }
    };

    updateEnabled();
    finePointerMq.addEventListener('change', updateEnabled);

    if (!finePointerMq.matches) {
      return () => {
        finePointerMq.removeEventListener('change', updateEnabled);
        document.documentElement.classList.remove('custom-triangle-cursor');
      };
    }

    posRef.current.lastScrollY = window.scrollY;
    let rafId = 0;

    const resolveVariant = (target: EventTarget | null): CursorVariant => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest(TEXT_INPUT_SELECTOR)) return 'hidden';
      if (target.closest(INTERACTIVE_SELECTOR)) return 'interactive';
      if (target.closest('[data-cursor="dot-field"]')) return 'dot-field';
      return 'default';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        posRef.current.visible = false;
        document.documentElement.classList.remove('custom-triangle-cursor');
        return;
      }

      document.documentElement.classList.add('custom-triangle-cursor');
      const state = posRef.current;

      if (!state.visible) {
        state.trailX = e.clientX;
        state.trailY = e.clientY;
        state.prevX = e.clientX;
        state.prevY = e.clientY;
      }

      const dx = e.clientX - state.prevX;
      state.prevX = e.clientX;
      state.prevY = e.clientY;

      state.x = e.clientX;
      state.y = e.clientY;
      state.visible = true;
      state.variant = resolveVariant(e.target);

      // Subtle aerodynamic bank angle while sweeping cursor horizontally
      const targetTilt = Math.max(-14, Math.min(14, dx * 0.65));
      state.tilt += (targetTilt - state.tilt) * 0.35;
    };

    const onWheel = (e: WheelEvent) => {
      const state = posRef.current;
      const impulse = Math.max(-28, Math.min(28, e.deltaY * 0.22));
      state.scrollVel += impulse;
    };

    const onScroll = () => {
      const state = posRef.current;
      const delta = window.scrollY - state.lastScrollY;
      state.lastScrollY = window.scrollY;
      state.scrollVel += Math.max(-22, Math.min(22, delta * 0.18));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }
      posRef.current.pressed = true;
    };

    const onPointerUp = () => {
      posRef.current.pressed = false;
    };

    const onPointerLeave = () => {
      posRef.current.visible = false;
    };

    const onBlur = () => {
      posRef.current.visible = false;
      posRef.current.pressed = false;
    };

    const render = () => {
      const state = posRef.current;
      const primary = primaryRef.current;
      const trail = trailRef.current;
      const primarySvg = primarySvgRef.current;
      const trailSvg = trailSvgRef.current;

      if (primary && trail && primarySvg && trailSvg) {
        const reduced = reducedMotionMq.matches;
        const followRate = reduced ? 1 : 0.2;

        state.trailX += (state.x - state.trailX) * followRate;
        state.trailY += (state.y - state.trailY) * followRate;
        state.tilt *= 0.86;

        if (reduced) {
          state.scrollVel = 0;
          state.scrollRoll = 0;
        } else {
          state.scrollRoll += state.scrollVel * 0.48;
          state.scrollVel *= 0.88;
          if (Math.abs(state.scrollVel) < 0.05) state.scrollVel = 0;
        }

        const isHidden = !state.visible || state.variant === 'hidden';
        const isInteractive = state.variant === 'interactive';
        const isDotField = state.variant === 'dot-field';

        const pressScale = state.pressed ? 0.82 : 1;
        const primaryScale =
          (isInteractive ? 1.14 : isDotField ? 1.06 : 1) * pressScale;

        const scrollPulse = Math.min(0.32, Math.abs(state.scrollVel) * 0.015);
        const targetTrailScale =
          (state.pressed
            ? 0.72
            : isInteractive
              ? 1.45
              : isDotField
                ? 1.32
                : 1) + scrollPulse;
        const targetTrailRotate = state.pressed
          ? -12
          : isInteractive
            ? 18
            : isDotField
              ? 10
              : 0;

        state.trailScale += (targetTrailScale - state.trailScale) * 0.22;
        state.trailRotate += (targetTrailRotate - state.trailRotate) * 0.22;

        primary.style.opacity = isHidden ? '0' : '1';
        trail.style.opacity = isHidden ? '0' : isInteractive ? '0.95' : '0.72';

        // Hotspot aligned at exact triangle apex so clicks are pixel-accurate
        primary.style.transform = `translate3d(${(state.x - 1.5).toFixed(2)}px, ${(state.y - 1.5).toFixed(2)}px, 0) rotate(${state.tilt.toFixed(2)}deg) scale(${primaryScale.toFixed(3)})`;
        trail.style.transform = `translate3d(${(state.trailX - 2).toFixed(2)}px, ${(state.trailY - 2).toFixed(2)}px, 0) rotate(${(state.trailRotate + state.scrollRoll + state.tilt * 0.5).toFixed(2)}deg) scale(${state.trailScale.toFixed(3)})`;

        primarySvg.dataset.variant = state.variant;
        trailSvg.dataset.variant = state.variant;
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('blur', onBlur);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      finePointerMq.removeEventListener('change', updateEnabled);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('blur', onBlur);
      document.documentElement.classList.remove('custom-triangle-cursor');
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Trailing wireframe delta triangle */}
      <div
        ref={trailRef}
        className="fixed top-0 left-0 opacity-0 transition-opacity duration-150 will-change-transform"
        style={{ transformOrigin: '2px 2px' }}
      >
        <svg
          ref={trailSvgRef}
          width="30"
          height="30"
          viewBox="0 0 30 30"
          fill="none"
          className="triangle-cursor-trail block"
        >
          <polygon
            points="2,2 28,12 12,28"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Primary razor-sharp delta triangle pointer */}
      <div
        ref={primaryRef}
        className="fixed top-0 left-0 opacity-0 transition-opacity duration-150 will-change-transform"
        style={{ transformOrigin: '1.5px 1.5px' }}
      >
        <svg
          ref={primarySvgRef}
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="triangle-cursor-primary block drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]"
        >
          <path
            d="M1.5 1.5L21 9.5L11.8 12.2L9.2 21.5L1.5 1.5Z"
            stroke="#050507"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
