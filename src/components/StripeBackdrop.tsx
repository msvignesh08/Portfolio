import React from 'react';
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const StripeBackdrop: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 22,
    mass: 0.6,
  });

  // Symmetrical equal up & down vertical motion on scroll
  const yPrimary = useTransform(
    smoothScroll,
    [0, 0.25, 0.5, 0.75, 1],
    ['0vh', '-12vh', '12vh', '-12vh', '-24vh']
  );

  const ySecondary = useTransform(
    smoothScroll,
    [0, 0.25, 0.5, 0.75, 1],
    ['0vh', '12vh', '-12vh', '12vh', '24vh']
  );

  const rollPrimary = useTransform(
    smoothScroll,
    [0, 0.25, 0.5, 0.75, 1],
    ['0deg', '3.2deg', '-3.2deg', '2.4deg', '0deg']
  );

  const rollSecondary = useTransform(
    smoothScroll,
    [0, 0.25, 0.5, 0.75, 1],
    ['0deg', '-4.2deg', '4.2deg', '-2.8deg', '0deg']
  );

  // Smooth fade-out envelope so monochrome ribbons travel equally up/down then settle into pure black
  const stripeOpacity = useTransform(
    smoothScroll,
    [0, 0.14, 0.48, 0.75, 0.94, 1],
    [0.92, 0.86, 0.78, 0.44, 0.12, 0]
  );

  // Crisp architectural bands during opening portrait -> smoothly transitions to 30% (30px) optical blur after portrait disintegration
  const blurRadius = useTransform(smoothScroll, [0, 0.12, 0.3], [0, 0, 30]);
  const stripeFilter = useMotionTemplate`blur(${blurRadius}px)`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#000000]"
    >
      <motion.div
        className="absolute inset-0"
        style={
          prefersReducedMotion
            ? { opacity: 0.75 }
            : {
                opacity: stripeOpacity,
                filter: stripeFilter,
                willChange: 'opacity, filter',
              }
        }
      >
        {/* Pure black obsidian depth gradient behind diagonal glass bands */}
        <div
          className="absolute -inset-[20%]"
          style={{
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.03) 0%, rgba(16,16,20,0.45) 35%, rgba(0,0,0,0.92) 70%, rgba(255,255,255,0.025) 100%)',
          }}
        />

        {/* Layer 1: Diagonal smoked-glass & obsidian sheen bands (equal up/down oscillation + scroll roll wave) */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: yPrimary, rotate: rollPrimary, willChange: 'transform' }
          }
          className="absolute -inset-[28%] stripe-float-updown"
        >
          <div
            className="w-full h-full opacity-90"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  -28deg,
                  rgba(0,0,0,0.96) 0px,
                  rgba(0,0,0,0.96) 48px,
                  rgba(255,255,255,0.04) 49px,
                  rgba(255,255,255,0.08) 51px,
                  rgba(18,18,22,0.55) 72px,
                  rgba(255,255,255,0.035) 112px,
                  rgba(0,0,0,0.96) 116px
                )
              `,
            }}
          />
        </motion.div>

        {/* Layer 2: Secondary counter-oscillating fine silver hairline bands for kinetic parallax */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: ySecondary, rotate: rollSecondary, willChange: 'transform' }
          }
          className="absolute -inset-[28%] stripe-float-updown-reverse opacity-70"
        >
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  -28deg,
                  transparent 0px,
                  transparent 150px,
                  rgba(255,255,255,0.07) 151px,
                  rgba(255,255,255,0.025) 168px,
                  rgba(255,255,255,0.045) 182px,
                  transparent 188px,
                  transparent 240px
                )
              `,
            }}
          />
        </motion.div>
      </motion.div>

      {/* Center pure black focus halo + outer edge vignette so dotted thinking portrait & liquid glass name pop cleanly */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 56% 50% at 50% 38%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.65) 58%, rgba(0,0,0,0.94) 100%)',
        }}
      />
    </div>
  );
};
