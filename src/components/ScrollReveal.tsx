import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  mode?: 'section' | 'hero' | 'card';
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  mode = 'section',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isDesktopPc, setIsDesktopPc] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (pointer: fine)');
    const sync = () => setIsDesktopPc(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const { scrollY, scrollYProgress } = useScroll({
    target: ref,
    offset:
      mode === 'hero'
        ? ['start start', 'end start']
        : ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
  });

  const rawVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(rawVelocity, {
    stiffness: 140,
    damping: 28,
    mass: 0.4,
  });

  // Hero stays visible longer so bilateral left/right dot disintegration is clearly visible on scroll before gently fading out
  const heroOpacity = useTransform(smoothProgress, [0, 0.72, 1], [1, 1, 0]);
  const heroScale = useTransform(smoothProgress, [0, 0.72, 1], [1, 1, 0.985]);

  // Sections & cards reveal as approached and smoothly roll when scrolled past
  const entryEnd = mode === 'card' ? 0.24 : 0.2;
  const exitStart = mode === 'card' ? 0.76 : 0.78;

  const sectionOpacity = useTransform(
    smoothProgress,
    [0, entryEnd, exitStart, 1],
    [0.08, 1, 1, 0.08]
  );
  const sectionY = useTransform(
    smoothProgress,
    [0, entryEnd, exitStart, 1],
    isDesktopPc ? [44, 0, 0, -30] : [34, 0, 0, -24]
  );
  const sectionScale = useTransform(
    smoothProgress,
    [0, entryEnd, exitStart, 1],
    isDesktopPc
      ? mode === 'card'
        ? [0.935, 1, 1, 0.96]
        : [0.955, 1, 1, 0.97]
      : [0.975, 1, 1, 0.985]
  );

  // Desktop PC 3D perspective barrel-roll + scroll-velocity pitch tilt
  const baseRotateX = useTransform(
    smoothProgress,
    [0, entryEnd, exitStart, 1],
    mode === 'card' ? [16, 0, 0, -13] : [11, 0, 0, -8]
  );
  const baseRotateZ = useTransform(
    smoothProgress,
    [0, entryEnd, exitStart, 1],
    mode === 'card' ? [-1.6, 0, 0, 1.2] : [0, 0, 0, 0]
  );
  const velocityPitch = useTransform(
    smoothVelocity,
    [-2200, 0, 2200],
    mode === 'card' ? [-5.5, 0, 5.5] : [-3.5, 0, 3.5]
  );
  const combinedRotateX = useTransform(
    [baseRotateX, velocityPitch],
    ([base, vel]: number[]) => base + vel
  );

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{
          opacity: mode === 'hero' ? heroOpacity : sectionOpacity,
          y: mode === 'hero' ? 0 : sectionY,
          scale: mode === 'hero' ? heroScale : sectionScale,
          ...(isDesktopPc && mode !== 'hero'
            ? {
                transformPerspective: 1150,
                rotateX: combinedRotateX,
                rotateZ: baseRotateZ,
                transformOrigin: 'center center',
              }
            : {}),
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};
