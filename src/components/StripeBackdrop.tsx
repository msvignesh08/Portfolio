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

  // Smooth fade-out envelope so stripes travel equally up/down then cleanly disappear at bottom
  const stripeOpacity = useTransform(
    smoothScroll,
    [0, 0.14, 0.48, 0.75, 0.94, 1],
    [0.95, 0.9, 0.82, 0.48, 0.1, 0]
  );

  // Crisp stripes during opening portrait -> smoothly transitions to 30% (30px) optical blur after portrait disintegration
  const blurRadius = useTransform(smoothScroll, [0, 0.12, 0.3], [0, 0, 30]);
  const stripeFilter = useMotionTemplate`blur(${blurRadius}px)`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050507]"
    >
      <motion.div
        className="absolute inset-0"
        style={
          prefersReducedMotion
            ? { opacity: 0.78 }
            : {
                opacity: stripeOpacity,
                filter: stripeFilter,
                willChange: 'opacity, filter',
              }
        }
      >
        {/* Base multi-stop Stripe spectrum behind the literal diagonal bands */}
        <div
          className="absolute -inset-[20%]"
          style={{
            background:
              'linear-gradient(125deg, rgba(99,91,255,0.28) 0%, rgba(0,212,255,0.22) 28%, rgba(251,113,133,0.24) 58%, rgba(242,183,5,0.22) 82%, rgba(99,91,255,0.26) 100%)',
          }}
        />

        {/* Layer 1: Literal diagonal wide gradient stripes (equal up/down oscillation + scroll roll wave) */}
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
                linear-gradient(115deg, rgba(99,91,255,0.48) 0%, rgba(56,189,248,0.44) 30%, rgba(251,113,133,0.46) 62%, rgba(242,183,5,0.44) 88%, rgba(129,140,248,0.48) 100%),
                repeating-linear-gradient(
                  -28deg,
                  rgba(5,5,7,0.88) 0px,
                  rgba(5,5,7,0.88) 44px,
                  rgba(255,255,255,0.06) 44px,
                  rgba(255,255,255,0.14) 46px,
                  transparent 48px,
                  transparent 112px,
                  rgba(255,255,255,0.1) 114px,
                  rgba(5,5,7,0.88) 116px
                )
              `,
              backgroundBlendMode: 'multiply, normal',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  -28deg,
                  rgba(5,5,7,0.82) 0px,
                  rgba(5,5,7,0.82) 48px,
                  rgba(99,91,255,0.28) 50px,
                  rgba(0,212,255,0.34) 72px,
                  rgba(251,113,133,0.32) 94px,
                  rgba(242,183,5,0.30) 112px,
                  rgba(5,5,7,0.82) 116px
                )
              `,
              backgroundSize: '200% 200%',
            }}
          />
        </motion.div>

        {/* Layer 2: Secondary counter-oscillating fine gradient accent stripes for kinetic parallax */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: ySecondary, rotate: rollSecondary, willChange: 'transform' }
          }
          className="absolute -inset-[28%] stripe-float-updown-reverse opacity-75"
        >
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  -28deg,
                  transparent 0px,
                  transparent 150px,
                  rgba(255,255,255,0.09) 151px,
                  rgba(56,189,248,0.26) 155px,
                  rgba(251,113,133,0.26) 168px,
                  rgba(242,183,5,0.22) 182px,
                  transparent 188px,
                  transparent 240px
                )
              `,
            }}
          />
        </motion.div>
      </motion.div>

      {/* Center hero focus halo + outer edge vignette so dotted portrait remains crisp focal highlight while literal stripes shine through glass */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 46% at 50% 34%, rgba(5,5,7,0.52) 0%, rgba(5,5,7,0.18) 55%, rgba(5,5,7,0.72) 100%)',
        }}
      />
    </div>
  );
};
