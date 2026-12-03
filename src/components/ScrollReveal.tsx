import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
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

  const { scrollYProgress } = useScroll({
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

  // Hero stays visible longer so bilateral left/right dot disintegration is clearly visible on scroll before gently fading out
  const heroOpacity = useTransform(smoothProgress, [0, 0.72, 1], [1, 1, 0]);
  const heroScale = useTransform(smoothProgress, [0, 0.72, 1], [1, 1, 0.985]);

  // Sections & cards reveal as approached and slowly fade when scrolled away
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
    [34, 0, 0, -24]
  );
  const sectionScale = useTransform(
    smoothProgress,
    [0, entryEnd, exitStart, 1],
    [0.975, 1, 1, 0.985]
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
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};
