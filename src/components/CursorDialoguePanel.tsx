import React, { useEffect, useRef, useState } from 'react';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';

interface CursorDialoguePanelProps {
  label: string;
  typedLead: string;
  delayMs?: number;
  className?: string;
  panelClassName?: string;
  children: React.ReactNode;
}

type PanelPhase = 'idle' | 'sizing' | 'typing' | 'done';

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

export const CursorDialoguePanel: React.FC<CursorDialoguePanelProps> = ({
  label,
  typedLead,
  delayMs = 80,
  className = '',
  panelClassName = '',
  children,
}) => {
  const slotRef = useRef<HTMLDivElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const leadTextRef = useRef<HTMLSpanElement | null>(null);
  const caretRef = useRef<HTMLSpanElement | null>(null);
  const startRippleRef = useRef<HTMLSpanElement | null>(null);
  const endRippleRef = useRef<HTMLSpanElement | null>(null);
  const hasRunRef = useRef<boolean>(false);

  const [triggered, setTriggered] = useState<boolean>(false);
  const [phase, setPhase] = useState<PanelPhase>('idle');

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      hasRunRef.current = true;
      setTriggered(true);
      setPhase('done');
      if (boxRef.current) {
        boxRef.current.style.width = '100%';
        boxRef.current.style.height = '100%';
        boxRef.current.style.opacity = '1';
      }
      if (leadTextRef.current) {
        leadTextRef.current.textContent = typedLead;
      }
      return;
    }

    if (hasRunRef.current) return;
    const el = slotRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          hasRunRef.current = true;
          setTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [typedLead]);

  useEffect(() => {
    if (!triggered) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    let rafId = 0;
    const originTime = performance.now();
    let curPhase: PanelPhase = 'idle';
    let curX = -14;
    let curY = -14;
    let curScale = 1;
    let curRotate = 0;
    let lastTyped = 0;
    let didStartRipple = false;
    let didEndRipple = false;

    const commitPhase = (nextPhase: PanelPhase) => {
      if (curPhase === nextPhase) return;
      curPhase = nextPhase;
      setPhase(nextPhase);
    };

    const triggerRipple = (el: HTMLSpanElement | null, x: number, y: number) => {
      if (!el) return;
      el.style.transition = 'none';
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(0.35)`;
      el.style.opacity = '0.9';
      void el.offsetWidth;
      el.style.transition =
        'transform 460ms cubic-bezier(0.16, 1, 0.3, 1), opacity 460ms ease-out';
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(1.65)`;
      el.style.opacity = '0';
    };

    const tick = (now: number) => {
      const slotEl = slotRef.current;
      const boxEl = boxRef.current;
      const cursorEl = cursorRef.current;
      const leadEl = leadTextRef.current;
      const caretEl = caretRef.current;

      if (!slotEl || !boxEl || !cursorEl || !leadEl) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const slotW = slotEl.clientWidth || 420;
      const slotH = slotEl.clientHeight || 260;
      const startPad = 12;
      const endX = Math.max(48, slotW - 14);
      const endY = Math.max(48, slotH - 14);

      const elapsed = Math.max(0, now - originTime - delayMs);
      const approachEnd = 220;
      const pressEnd = 330;
      const dragEnd = 1040;
      const releaseEnd = 1150;
      const glideEnd = 1360;
      const msPerChar = 13;
      const typingDuration = Math.max(380, typedLead.length * msPerChar);
      const typingEnd = glideEnd + typingDuration;
      const fadeEnd = typingEnd + 320;

      let targetX = -14;
      let targetY = -14;
      let targetScale = 1;
      let targetRotate = 0;
      let cursorOpacity = 0;
      let done = false;

      if (elapsed === 0) {
        boxEl.style.opacity = '0';
        cursorEl.style.opacity = '0';
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (elapsed < approachEnd) {
        const p = easeOutQuint(elapsed / approachEnd);
        targetX = -18 + (startPad + 18) * p;
        targetY = -18 + (startPad + 18) * p;
        cursorOpacity = p;
        boxEl.style.opacity = '0';
      } else if (elapsed < pressEnd) {
        commitPhase('sizing');
        if (!didStartRipple) {
          didStartRipple = true;
          triggerRipple(startRippleRef.current, startPad, startPad);
        }
        const p = easeOutQuint((elapsed - approachEnd) / (pressEnd - approachEnd));
        targetX = startPad + 6 * p;
        targetY = startPad + 6 * p;
        targetScale = 0.84;
        cursorOpacity = 1;
        boxEl.style.opacity = '1';
        boxEl.style.width = `${32 + 12 * p}px`;
        boxEl.style.height = `${32 + 12 * p}px`;
      } else if (elapsed < dragEnd) {
        commitPhase('sizing');
        const rawP = (elapsed - pressEnd) / (dragEnd - pressEnd);
        const p = easeInOutQuart(rawP);
        const arc = Math.sin(p * Math.PI) * 8;
        const curW = 44 + (slotW - 44) * p;
        const curH = 44 + (slotH - 44) * p;

        boxEl.style.opacity = '1';
        boxEl.style.width = `${curW.toFixed(2)}px`;
        boxEl.style.height = `${curH.toFixed(2)}px`;

        targetX = Math.min(endX, curW - 10 + arc * 0.45);
        targetY = Math.min(endY, curH - 10 - arc * 0.3);
        targetScale = 0.86;
        targetRotate = -4 * Math.sin(p * Math.PI);
        cursorOpacity = 1;
      } else if (elapsed < releaseEnd) {
        commitPhase('typing');
        if (!didEndRipple) {
          didEndRipple = true;
          triggerRipple(endRippleRef.current, endX, endY);
        }
        boxEl.style.opacity = '1';
        boxEl.style.width = '100%';
        boxEl.style.height = '100%';
        targetX = endX;
        targetY = endY;
        targetScale = 1;
        cursorOpacity = 1;
      } else if (elapsed < glideEnd) {
        commitPhase('typing');
        const p = easeInOutQuart((elapsed - releaseEnd) / (glideEnd - releaseEnd));
        boxEl.style.opacity = '1';
        boxEl.style.width = '100%';
        boxEl.style.height = '100%';
        targetX = endX + (32 - endX) * p;
        targetY = endY + (52 - endY) * p;
        targetRotate = 5 * Math.sin(p * Math.PI);
        cursorOpacity = 1;
      } else if (elapsed < typingEnd) {
        commitPhase('typing');
        const p = (elapsed - glideEnd) / typingDuration;
        const count = Math.min(
          typedLead.length,
          Math.max(1, Math.floor(p * typedLead.length))
        );
        if (count !== lastTyped) {
          lastTyped = count;
          leadEl.textContent = typedLead.slice(0, count);
        }
        if (caretEl) {
          const boxRect = boxEl.getBoundingClientRect();
          const caretRect = caretEl.getBoundingClientRect();
          targetX = Math.max(
            24,
            Math.min(slotW - 18, caretRect.left - boxRect.left + 8)
          );
          targetY = Math.max(
            42,
            Math.min(slotH - 18, caretRect.top - boxRect.top + 12)
          );
        }
        cursorOpacity = 0.94;
      } else if (elapsed < fadeEnd) {
        if (lastTyped !== typedLead.length) {
          lastTyped = typedLead.length;
          leadEl.textContent = typedLead;
        }
        commitPhase('done');
        const p = easeOutQuint((elapsed - typingEnd) / (fadeEnd - typingEnd));
        targetX = curX + 12 * p;
        targetY = curY + 8 * p;
        cursorOpacity = 1 - p;
      } else {
        if (lastTyped !== typedLead.length) {
          lastTyped = typedLead.length;
          leadEl.textContent = typedLead;
        }
        commitPhase('done');
        cursorOpacity = 0;
        done = true;
      }

      curX += (targetX - curX) * 0.25;
      curY += (targetY - curY) * 0.25;
      curScale += (targetScale - curScale) * 0.25;
      curRotate += (targetRotate - curRotate) * 0.22;

      cursorEl.style.opacity = cursorOpacity.toFixed(3);
      cursorEl.style.transform = `translate3d(${(curX - 2).toFixed(2)}px, ${(curY - 2).toFixed(2)}px, 0) rotate(${curRotate.toFixed(2)}deg) scale(${curScale.toFixed(3)})`;

      if (!done) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [triggered, typedLead, delayMs]);

  const isSizing = phase === 'sizing';
  const isTyping = phase === 'typing';
  const isDone = phase === 'done';
  const showInnerContent = phase === 'typing' || phase === 'done';

  return (
    <div ref={slotRef} className={`relative ${className}`}>
      {/* Invisible reserve matching exact inner structure so page height never jumps */}
      {!isDone && (
        <div
          aria-hidden="true"
          className={`invisible border border-transparent pointer-events-none select-none ${panelClassName}`}
        >
          <div className="pb-4 mb-4 border-b border-transparent space-y-1">
            <div className="text-[11px] font-mono">{label}</div>
            <p className="text-xs sm:text-sm font-medium">{typedLead}</p>
          </div>
          {children}
        </div>
      )}

      {/* Cursor-Sized Liquid Glass Dialogue Panel */}
      <div
        ref={boxRef}
        data-cursor="dialogue"
        onPointerMove={handleLiquidGlassPointerMove}
        onPointerLeave={handleLiquidGlassPointerLeave}
        style={
          isDone
            ? { width: '100%', height: 'auto', opacity: 1 }
            : { opacity: 0 }
        }
        className={`${
          isDone ? 'relative w-full' : 'absolute top-0 left-0'
        } rounded-3xl liquid-glass-panel liquid-glass-dialogue overflow-hidden transition-[border-color,box-shadow] duration-300 ${panelClassName} ${
          isSizing
            ? 'border border-dashed border-[#F2B705]/65 shadow-[0_0_28px_rgba(242,183,5,0.12)]'
            : ''
        }`}
      >
        {isSizing && (
          <>
            <span
              aria-hidden="true"
              className="absolute top-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-[#F2B705]"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#F2B705]"
            />
          </>
        )}

        <div className="relative z-10 pb-4 mb-4 border-b border-white/15 space-y-1">
          <div className="text-[11px] font-mono text-[#F2B705] whitespace-nowrap overflow-hidden">
            {label}
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#F4F4F0] min-h-[1.25rem]">
            <span ref={leadTextRef} />
            <span
              ref={caretRef}
              aria-hidden="true"
              className={`inline-block w-[0.12em] h-[0.95em] align-[-0.08em] ml-0.5 bg-[#F2B705] transition-opacity duration-200 ${
                isTyping ? 'opacity-100 animate-pulse' : 'opacity-0 w-0 ml-0'
              }`}
            />
          </p>
        </div>

        <div
          className={`relative z-10 transition-opacity duration-500 ease-out ${
            showInnerContent ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {children}
        </div>
      </div>

      {/* Smooth click & release ripples */}
      <span
        ref={startRippleRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-6 h-6 rounded-full border border-[#F2B705] opacity-0 z-30"
      />
      <span
        ref={endRippleRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-6 h-6 rounded-full border border-[#F2B705] opacity-0 z-30"
      />

      {/* Helper Triangle Cursor */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        style={{ opacity: 0, transformOrigin: '2px 2px' }}
        className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]"
        >
          <path
            d="M1.5 1.5L21 9.5L11.8 12.2L9.2 21.5L1.5 1.5Z"
            fill={isTyping ? '#F4F4F0' : '#F2B705'}
            stroke="#000000"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
