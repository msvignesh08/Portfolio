import React, { useEffect, useRef, useState } from 'react';

type CursorVariant = 'default' | 'interactive' | 'dot-field' | 'dialogue' | 'hidden';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], label[for], summary';
const DIALOGUE_SELECTOR = '[data-cursor="dialogue"]';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

export const PrecisionCursor: React.FC = () => {
  const [enabled, setEnabled] = useState<boolean>(false);

  const coreRef = useRef<HTMLDivElement | null>(null);
  const orbitRef = useRef<HTMLDivElement | null>(null);
  const coreSvgRef = useRef<SVGSVGElement | null>(null);
  const orbitSvgRef = useRef<SVGSVGElement | null>(null);

  const posRef = useRef({
    x: -100,
    y: -100,
    orbitX: -100,
    orbitY: -100,
    prevX: -100,
    prevY: -100,
    visible: false,
    pressed: false,
    variant: 'default' as CursorVariant,
    tilt: 0,
    orbitScale: 1,
    orbitRotate: 0,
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
        document.documentElement.classList.add('custom-precision-cursor');
      } else {
        document.documentElement.classList.remove('custom-precision-cursor');
      }
    };

    updateEnabled();
    finePointerMq.addEventListener('change', updateEnabled);

    if (!finePointerMq.matches) {
      return () => {
        finePointerMq.removeEventListener('change', updateEnabled);
        document.documentElement.classList.remove('custom-precision-cursor');
      };
    }

    posRef.current.lastScrollY = window.scrollY;
    let rafId = 0;

    const resolveVariant = (target: EventTarget | null): CursorVariant => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest(TEXT_INPUT_SELECTOR)) return 'hidden';
      if (target.closest(INTERACTIVE_SELECTOR)) return 'interactive';
      if (target.closest(DIALOGUE_SELECTOR)) return 'dialogue';
      if (target.closest('[data-cursor="dot-field"]')) return 'dot-field';
      return 'default';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        posRef.current.visible = false;
        document.documentElement.classList.remove('custom-precision-cursor');
        return;
      }

      document.documentElement.classList.add('custom-precision-cursor');
      const state = posRef.current;

      if (!state.visible) {
        state.orbitX = e.clientX;
        state.orbitY = e.clientY;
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

      const targetTilt = Math.max(-18, Math.min(18, dx * 0.75));
      state.tilt += (targetTilt - state.tilt) * 0.32;
    };

    const onWheel = (e: WheelEvent) => {
      const state = posRef.current;
      state.scrollVel += Math.max(-28, Math.min(28, e.deltaY * 0.24));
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
      const core = coreRef.current;
      const orbit = orbitRef.current;
      const coreSvg = coreSvgRef.current;
      const orbitSvg = orbitSvgRef.current;

      if (core && orbit && coreSvg && orbitSvg) {
        const reduced = reducedMotionMq.matches;
        const followRate = reduced ? 1 : 0.15;

        state.orbitX += (state.x - state.orbitX) * followRate;
        state.orbitY += (state.y - state.orbitY) * followRate;
        state.tilt *= 0.89;

        if (reduced) {
          state.scrollVel = 0;
          state.scrollRoll = 0;
        } else {
          state.scrollRoll += state.scrollVel * 0.42;
          state.scrollVel *= 0.91;
          if (Math.abs(state.scrollVel) < 0.04) state.scrollVel = 0;
        }

        const isHidden = !state.visible || state.variant === 'hidden';
        const isInteractive = state.variant === 'interactive';
        const isDialogue = state.variant === 'dialogue';
        const isDotField = state.variant === 'dot-field';

        const pressScale = state.pressed ? 0.78 : 1;
        const coreScale =
          (isInteractive ? 1.18 : isDialogue ? 1.08 : isDotField ? 1.12 : 1) *
          pressScale;

        const scrollPulse = Math.min(0.32, Math.abs(state.scrollVel) * 0.014);
        const targetOrbitScale =
          (state.pressed
            ? 0.72
            : isInteractive
              ? 1.38
              : isDialogue
                ? 1.5
                : isDotField
                  ? 1.42
                  : 1) + scrollPulse;

        const targetOrbitRotate = state.pressed
          ? -45
          : isInteractive
            ? 45
            : isDialogue
              ? 90
              : isDotField
                ? 30
                : 0;

        state.orbitScale += (targetOrbitScale - state.orbitScale) * 0.15;
        state.orbitRotate += (targetOrbitRotate - state.orbitRotate) * 0.14;

        core.style.opacity = isHidden ? '0' : '1';
        orbit.style.opacity = isHidden ? '0' : isInteractive || isDialogue ? '0.95' : '0.78';

        // Center orbital bracket reticle around exact triangle click apex
        core.style.transform = `translate3d(${(state.x - 1.5).toFixed(2)}px, ${(state.y - 1.5).toFixed(2)}px, 0) rotate(${(state.tilt * 0.55).toFixed(2)}deg) scale(${coreScale.toFixed(3)})`;
        orbit.style.transform = `translate3d(${(state.orbitX - 19).toFixed(2)}px, ${(state.orbitY - 19).toFixed(2)}px, 0) rotate(${(state.orbitRotate + state.scrollRoll).toFixed(2)}deg) scale(${state.orbitScale.toFixed(3)})`;

        coreSvg.dataset.variant = state.variant;
        orbitSvg.dataset.variant = state.variant;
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
      document.documentElement.classList.remove('custom-precision-cursor');
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Outer Orbital Split-Bracket Ring */}
      <div
        ref={orbitRef}
        className="fixed top-0 left-0 opacity-0 transition-opacity duration-150 will-change-transform"
        style={{ transformOrigin: '19px 19px' }}
      >
        <svg
          ref={orbitSvgRef}
          width="38"
          height="38"
          viewBox="0 0 38 38"
          fill="none"
          className="precision-cursor-orbit block"
        >
          <path
            d="M19 3 A16 16 0 0 1 35 19"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M19 35 A16 16 0 0 1 3 19"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <circle
            cx="19"
            cy="19"
            r="11.5"
            strokeWidth="0.75"
            strokeDasharray="2 4"
            opacity="0.55"
          />
        </svg>
      </div>

      {/* Inner Precision Delta Triangle Pointer */}
      <div
        ref={coreRef}
        className="fixed top-0 left-0 opacity-0 transition-opacity duration-150 will-change-transform"
        style={{ transformOrigin: '1.5px 1.5px' }}
      >
        <svg
          ref={coreSvgRef}
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          className="precision-cursor-core block drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
        >
          <path
            d="M1.5 1.5L21 9.5L11.8 12.2L9.2 21.5L1.5 1.5Z"
            stroke="#000000"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
