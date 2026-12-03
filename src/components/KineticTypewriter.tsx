import React, { useEffect, useRef, useState } from 'react';

interface KineticTypewriterProps {
  text: string;
  className?: string;
  textClassName?: string;
  speedMs?: number;
  delayMs?: number;
  showCaret?: boolean;
}

export const KineticTypewriter: React.FC<KineticTypewriterProps> = ({
  text,
  className = '',
  textClassName = '',
  speedMs = 20,
  delayMs = 0,
  showCaret = true,
}) => {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const typedRef = useRef<HTMLSpanElement | null>(null);
  const remainingRef = useRef<HTMLSpanElement | null>(null);
  const [started, setStarted] = useState<boolean>(false);
  const [done, setDone] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setStarted(true);
      setDone(true);
      if (typedRef.current) typedRef.current.textContent = text;
      if (remainingRef.current) remainingRef.current.textContent = '';
      return;
    }

    const el = hostRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

  useEffect(() => {
    if (!started || done) return;

    let rafId = 0;
    const startTime = performance.now() + delayMs;
    let lastCount = -1;

    const tick = (now: number) => {
      if (now < startTime) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const elapsed = now - startTime;
      const count = Math.min(text.length, Math.floor(elapsed / speedMs));

      if (count !== lastCount) {
        lastCount = count;
        if (typedRef.current) {
          typedRef.current.textContent = text.slice(0, count);
        }
        if (remainingRef.current) {
          remainingRef.current.textContent = text.slice(count);
        }
      }

      if (count >= text.length) {
        setDone(true);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started, done, text, speedMs, delayMs]);

  return (
    <span ref={hostRef} aria-label={text} className={className}>
      <span ref={typedRef} className={textClassName} />
      {showCaret && !done && (
        <span
          aria-hidden="true"
          className="inline-block w-[0.11em] h-[0.92em] align-[-0.08em] ml-0.5 bg-[#F2B705] animate-pulse"
        />
      )}
      {!done && (
        <span
          ref={remainingRef}
          aria-hidden="true"
          className="opacity-0 select-none"
        >
          {text}
        </span>
      )}
    </span>
  );
};
