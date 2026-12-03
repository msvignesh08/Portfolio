import React, { useEffect, useRef, useState } from 'react';
import {
  handleLiquidGlassPointerLeave,
  handleLiquidGlassPointerMove,
} from '../lib/liquidGlass';

export interface DialogueBoxSpec {
  id: string;
  label: string;
  title?: string;
  text: string;
  footer?: string;
  delayMs?: number;
}

interface HelperDialogueStageProps {
  boxes: DialogueBoxSpec[];
  variant?: 'compact' | 'feature';
  columnsClassName?: string;
}

type BoxPhase = 'idle' | 'sizing' | 'typing' | 'done';

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

export const HelperDialogueStage: React.FC<HelperDialogueStageProps> = ({
  boxes,
  variant = 'compact',
  columnsClassName,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titleSpanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const textSpanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const footerSpanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const caretRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const startRippleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const endRippleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hasRunRef = useRef<boolean>(false);

  const [triggered, setTriggered] = useState<boolean>(false);
  const [phases, setPhases] = useState<BoxPhase[]>(() =>
    boxes.map(() => 'idle')
  );

  // Allow user to grab and resize any finished box cleanly inside its slot
  const [manualSizes, setManualSizes] = useState<
    Record<string, { wPct: number; hPct: number }>
  >({});

  const isFeature = variant === 'feature';
  const gridClass =
    columnsClassName ||
    (isFeature
      ? 'grid grid-cols-1 md:grid-cols-3 gap-6'
      : 'grid grid-cols-1 sm:grid-cols-2 gap-4');

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      hasRunRef.current = true;
      setTriggered(true);
      setPhases(boxes.map(() => 'done'));
      boxes.forEach((box, idx) => {
        const boxEl = boxRefs.current[idx];
        const titleEl = titleSpanRefs.current[idx];
        const textEl = textSpanRefs.current[idx];
        const footerEl = footerSpanRefs.current[idx];
        if (boxEl) {
          boxEl.style.width = '100%';
          boxEl.style.height = '100%';
          boxEl.style.opacity = '1';
        }
        if (titleEl && box.title) titleEl.textContent = box.title;
        if (textEl) textEl.textContent = box.text;
        if (footerEl && box.footer) footerEl.textContent = box.footer;
      });
      return;
    }

    if (hasRunRef.current) return;
    const el = stageRef.current;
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
  }, [boxes]);

  useEffect(() => {
    if (!triggered) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    let rafId = 0;
    const originTime = performance.now();

    const runtime = boxes.map(() => ({
      phase: 'idle' as BoxPhase,
      curX: -14,
      curY: -14,
      curScale: 1,
      curRotate: 0,
      lastTitleCount: 0,
      lastTextCount: 0,
      lastFooterCount: 0,
      didStartRipple: false,
      didEndRipple: false,
    }));

    const commitPhase = (idx: number, nextPhase: BoxPhase) => {
      if (runtime[idx].phase === nextPhase) return;
      runtime[idx].phase = nextPhase;
      setPhases((prev) => {
        if (prev[idx] === nextPhase) return prev;
        const copy = [...prev];
        copy[idx] = nextPhase;
        return copy;
      });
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
      let allDone = true;

      for (let i = 0; i < boxes.length; i++) {
        const box = boxes[i];
        const slotEl = slotRefs.current[i];
        const boxEl = boxRefs.current[i];
        const cursorEl = cursorRefs.current[i];
        const titleEl = titleSpanRefs.current[i];
        const textEl = textSpanRefs.current[i];
        const footerEl = footerSpanRefs.current[i];
        const caretEl = caretRefs.current[i];
        const rt = runtime[i];

        if (!slotEl || !boxEl || !cursorEl || !textEl) {
          allDone = false;
          continue;
        }

        const slotW = slotEl.clientWidth || 320;
        const slotH = slotEl.clientHeight || 168;
        const startPad = 10;
        const endX = Math.max(40, slotW - 12);
        const endY = Math.max(40, slotH - 12);

        const delay = box.delayMs ?? i * 220;
        const elapsed = Math.max(0, now - originTime - delay);

        const titleStr = box.title || '';
        const textStr = box.text;
        const footerStr = box.footer || '';
        const totalChars = titleStr.length + textStr.length + footerStr.length;

        // Smooth, responsive organic timings (ms)
        const approachEnd = 240;
        const pressEnd = 360;
        const dragEnd = 1120;
        const releaseEnd = 1240;
        const glideEnd = 1480;
        const msPerChar = totalChars > 180 ? 9 : 12;
        const typingDuration = Math.max(480, totalChars * msPerChar);
        const typingEnd = glideEnd + typingDuration;
        const fadeEnd = typingEnd + 360;

        let targetX = -14;
        let targetY = -14;
        let targetScale = 1;
        let targetRotate = 0;
        let cursorOpacity = 0;

        if (elapsed === 0) {
          allDone = false;
          boxEl.style.opacity = '0';
          cursorEl.style.opacity = '0';
          continue;
        }

        if (elapsed < approachEnd) {
          allDone = false;
          const p = easeOutQuint(elapsed / approachEnd);
          targetX = -18 + (startPad + 18) * p;
          targetY = -18 + (startPad + 18) * p;
          cursorOpacity = p;
          boxEl.style.opacity = '0';
        } else if (elapsed < pressEnd) {
          allDone = false;
          commitPhase(i, 'sizing');
          if (!rt.didStartRipple) {
            rt.didStartRipple = true;
            triggerRipple(startRippleRefs.current[i], startPad, startPad);
          }
          const p = easeOutQuint(
            (elapsed - approachEnd) / (pressEnd - approachEnd)
          );
          targetX = startPad + 6 * p;
          targetY = startPad + 6 * p;
          targetScale = 0.84;
          cursorOpacity = 1;
          boxEl.style.opacity = '1';
          boxEl.style.width = `${28 + 10 * p}px`;
          boxEl.style.height = `${28 + 10 * p}px`;
        } else if (elapsed < dragEnd) {
          allDone = false;
          commitPhase(i, 'sizing');
          const rawP = (elapsed - pressEnd) / (dragEnd - pressEnd);
          const p = easeInOutQuart(rawP);
          const arc = Math.sin(p * Math.PI) * 7;
          const curW = 38 + (slotW - 38) * p;
          const curH = 38 + (slotH - 38) * p;

          boxEl.style.opacity = '1';
          boxEl.style.width = `${curW.toFixed(2)}px`;
          boxEl.style.height = `${curH.toFixed(2)}px`;

          targetX = Math.min(endX, curW - 8 + arc * 0.45);
          targetY = Math.min(endY, curH - 8 - arc * 0.3);
          targetScale = 0.86;
          targetRotate = -4 * Math.sin(p * Math.PI);
          cursorOpacity = 1;
        } else if (elapsed < releaseEnd) {
          allDone = false;
          commitPhase(i, 'typing');
          if (!rt.didEndRipple) {
            rt.didEndRipple = true;
            triggerRipple(endRippleRefs.current[i], endX, endY);
          }
          boxEl.style.opacity = '1';
          boxEl.style.width = '100%';
          boxEl.style.height = '100%';
          targetX = endX;
          targetY = endY;
          targetScale = 1;
          cursorOpacity = 1;
        } else if (elapsed < glideEnd) {
          allDone = false;
          commitPhase(i, 'typing');
          const p = easeInOutQuart(
            (elapsed - releaseEnd) / (glideEnd - releaseEnd)
          );
          boxEl.style.opacity = '1';
          boxEl.style.width = '100%';
          boxEl.style.height = '100%';
          const textStartX = isFeature ? 28 : 22;
          const textStartY = isFeature ? 66 : 52;
          targetX = endX + (textStartX - endX) * p;
          targetY = endY + (textStartY - endY) * p;
          targetRotate = 5 * Math.sin(p * Math.PI);
          cursorOpacity = 1;
        } else if (elapsed < typingEnd) {
          allDone = false;
          commitPhase(i, 'typing');
          const p = (elapsed - glideEnd) / typingDuration;
          const typedTotal = Math.min(
            totalChars,
            Math.max(1, Math.floor(p * totalChars))
          );

          const titleCount = Math.min(titleStr.length, typedTotal);
          const remAfterTitle = Math.max(0, typedTotal - titleStr.length);
          const textCount = Math.min(textStr.length, remAfterTitle);
          const footerCount = Math.min(
            footerStr.length,
            Math.max(0, remAfterTitle - textStr.length)
          );

          if (titleEl && titleCount !== rt.lastTitleCount) {
            rt.lastTitleCount = titleCount;
            titleEl.textContent = titleStr.slice(0, titleCount);
          }
          if (textCount !== rt.lastTextCount) {
            rt.lastTextCount = textCount;
            textEl.textContent = textStr.slice(0, textCount);
          }
          if (footerEl && footerCount !== rt.lastFooterCount) {
            rt.lastFooterCount = footerCount;
            footerEl.textContent = footerStr.slice(0, footerCount);
          }

          if (caretEl) {
            const boxRect = boxEl.getBoundingClientRect();
            const caretRect = caretEl.getBoundingClientRect();
            targetX = Math.max(
              20,
              Math.min(slotW - 18, caretRect.left - boxRect.left + 8)
            );
            targetY = Math.max(
              44,
              Math.min(slotH - 18, caretRect.top - boxRect.top + 12)
            );
          } else {
            targetX = 24 + (slotW - 56) * p;
            targetY = 58;
          }
          cursorOpacity = 0.94;
        } else if (elapsed < fadeEnd) {
          allDone = false;
          if (titleEl && rt.lastTitleCount !== titleStr.length) {
            rt.lastTitleCount = titleStr.length;
            titleEl.textContent = titleStr;
          }
          if (rt.lastTextCount !== textStr.length) {
            rt.lastTextCount = textStr.length;
            textEl.textContent = textStr;
          }
          if (footerEl && rt.lastFooterCount !== footerStr.length) {
            rt.lastFooterCount = footerStr.length;
            footerEl.textContent = footerStr;
          }
          commitPhase(i, 'done');
          const p = easeOutQuint((elapsed - typingEnd) / (fadeEnd - typingEnd));
          targetX = rt.curX + 12 * p;
          targetY = rt.curY + 8 * p;
          cursorOpacity = 1 - p;
        } else {
          if (titleEl && rt.lastTitleCount !== titleStr.length) {
            rt.lastTitleCount = titleStr.length;
            titleEl.textContent = titleStr;
          }
          if (rt.lastTextCount !== textStr.length) {
            rt.lastTextCount = textStr.length;
            textEl.textContent = textStr;
          }
          if (footerEl && rt.lastFooterCount !== footerStr.length) {
            rt.lastFooterCount = footerStr.length;
            footerEl.textContent = footerStr;
          }
          commitPhase(i, 'done');
          cursorOpacity = 0;
        }

        rt.curX += (targetX - rt.curX) * 0.25;
        rt.curY += (targetY - rt.curY) * 0.25;
        rt.curScale += (targetScale - rt.curScale) * 0.25;
        rt.curRotate += (targetRotate - rt.curRotate) * 0.22;

        cursorEl.style.opacity = cursorOpacity.toFixed(3);
        cursorEl.style.transform = `translate3d(${(rt.curX - 2).toFixed(2)}px, ${(rt.curY - 2).toFixed(2)}px, 0) rotate(${rt.curRotate.toFixed(2)}deg) scale(${rt.curScale.toFixed(3)})`;
      }

      if (!allDone) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [triggered, boxes, isFeature]);

  const startManualResize = (
    e: React.PointerEvent<HTMLButtonElement>,
    boxId: string,
    slotIndex: number
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const slotEl = slotRefs.current[slotIndex];
    if (!slotEl) return;

    const slotRect = slotEl.getBoundingClientRect();
    if (slotRect.width <= 0 || slotRect.height <= 0) return;

    const onMove = (moveEvt: PointerEvent) => {
      const wPct = Math.max(
        64,
        Math.min(100, ((moveEvt.clientX - slotRect.left) / slotRect.width) * 100)
      );
      const hPct = Math.max(
        70,
        Math.min(100, ((moveEvt.clientY - slotRect.top) / slotRect.height) * 100)
      );
      setManualSizes((prev) => ({
        ...prev,
        [boxId]: { wPct, hPct },
      }));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div ref={stageRef} className={gridClass}>
      {boxes.map((box, index) => {
        const phase = phases[index];
        const manual = manualSizes[box.id];
        const isSizing = phase === 'sizing';
        const isTyping = phase === 'typing';
        const isDoneInFlow = phase === 'done' && !manual;

        return (
          <div
            key={box.id}
            ref={(el) => {
              slotRefs.current[index] = el;
            }}
            className={`relative ${isFeature ? 'min-h-[240px]' : 'min-h-[156px]'}`}
          >
            {/* Exact-mirror invisible layout reserve so sizing never shifts surrounding elements or overlaps buttons */}
            {!isDoneInFlow && (
              <div
                aria-hidden="true"
                className={`invisible border border-transparent pointer-events-none select-none ${
                  isFeature
                    ? 'p-7 flex flex-col justify-between gap-6 h-full'
                    : 'p-5 pb-6 space-y-2'
                }`}
              >
                <div className={isFeature ? 'space-y-4' : 'space-y-2'}>
                  <div
                    className={
                      isFeature
                        ? 'font-mono text-sm tabular-nums'
                        : 'text-xs font-mono'
                    }
                  >
                    {box.label}
                  </div>
                  {box.title && (
                    <h3 className="font-display text-xl font-semibold tracking-tight">
                      {box.title}
                    </h3>
                  )}
                  <p className="text-sm leading-relaxed">
                    {box.text}
                    <span className="inline-block w-[0.12em] ml-0.5" />
                  </p>
                </div>
                {box.footer && (
                  <p className="pt-4 text-xs border-t border-transparent">
                    {box.footer}
                  </p>
                )}
              </div>
            )}

            {/* Liquid Glass Dialogue Box: animates top-left -> bottom-right via helper cursor, then sits cleanly in flow */}
            <div
              ref={(el) => {
                boxRefs.current[index] = el;
              }}
              data-cursor="dialogue"
              onPointerMove={handleLiquidGlassPointerMove}
              onPointerLeave={handleLiquidGlassPointerLeave}
              style={
                manual
                  ? {
                      width: `${manual.wPct}%`,
                      height: `${manual.hPct}%`,
                      opacity: 1,
                    }
                  : isDoneInFlow
                    ? {
                        width: '100%',
                        height: '100%',
                        opacity: 1,
                      }
                    : { opacity: 0 }
              }
              className={`${
                isDoneInFlow ? 'relative h-full' : 'absolute top-0 left-0'
              } ${
                isFeature
                  ? 'rounded-3xl p-7 flex flex-col justify-between gap-6'
                  : 'rounded-2xl p-5 pb-6 space-y-2'
              } liquid-glass-card liquid-glass-dialogue overflow-hidden transition-[border-color,box-shadow] duration-300 ${
                isSizing
                  ? 'border border-dashed border-[#F2B705]/65 shadow-[0_0_26px_rgba(242,183,5,0.12)]'
                  : ''
              }`}
            >
              {isSizing && (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-[#F2B705]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-[#F2B705]"
                  />
                </>
              )}

              <div
                className={`relative z-10 ${
                  isFeature ? 'space-y-4' : 'space-y-2'
                }`}
              >
                <div
                  className={
                    isFeature
                      ? 'font-mono text-sm tabular-nums text-[#F2B705] whitespace-nowrap overflow-hidden'
                      : 'text-xs font-mono text-[#F2B705] whitespace-nowrap overflow-hidden'
                  }
                >
                  {box.label}
                </div>

                {box.title && (
                  <h3 className="font-display text-xl font-semibold tracking-tight text-[#F4F4F0] min-h-[1.5rem]">
                    <span
                      ref={(el) => {
                        titleSpanRefs.current[index] = el;
                      }}
                    />
                  </h3>
                )}

                <p
                  className={`text-sm leading-relaxed ${
                    isFeature ? 'text-zinc-200/85' : 'text-zinc-200/90'
                  }`}
                >
                  <span
                    ref={(el) => {
                      textSpanRefs.current[index] = el;
                    }}
                  />
                  <span
                    ref={(el) => {
                      caretRefs.current[index] = el;
                    }}
                    aria-hidden="true"
                    className={`inline-block w-[0.12em] h-[0.95em] align-[-0.08em] ml-0.5 bg-[#F2B705] transition-opacity duration-200 ${
                      isTyping ? 'opacity-100 animate-pulse' : 'opacity-0 w-0 ml-0'
                    }`}
                  />
                </p>
              </div>

              {box.footer && (
                <p className="relative z-10 pt-4 text-xs text-zinc-200/75 border-t border-white/15 min-h-[2.25rem]">
                  <span
                    ref={(el) => {
                      footerSpanRefs.current[index] = el;
                    }}
                  />
                </p>
              )}

              {/* Corner resize handle for manual adjustment after animation finishes */}
              {phase === 'done' && (
                <button
                  type="button"
                  aria-label={`Resize ${box.label} box`}
                  onPointerDown={(e) => startManualResize(e, box.id, index)}
                  className="absolute bottom-2 right-2 z-20 w-4 h-4 flex items-end justify-end p-0.5 text-zinc-400/55 hover:text-[#F2B705] transition-colors cursor-pointer"
                >
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 10 10"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 9L9 2M6 9L9 6"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>

            {/* Smooth click & release radial ripples */}
            <span
              ref={(el) => {
                startRippleRefs.current[index] = el;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-6 h-6 rounded-full border border-[#F2B705] opacity-0 z-30"
            />
            <span
              ref={(el) => {
                endRippleRefs.current[index] = el;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-6 h-6 rounded-full border border-[#F2B705] opacity-0 z-30"
            />

            {/* Silky rAF-interpolated Helper Triangle Cursor */}
            <div
              ref={(el) => {
                cursorRefs.current[index] = el;
              }}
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
      })}
    </div>
  );
};
