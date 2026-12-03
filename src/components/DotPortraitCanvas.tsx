import React, { useEffect, useRef, useState } from 'react';
import { DEFAULT_PORTRAIT_SRC } from '../data/portfolio';

interface DotParticle {
  u: number;
  v: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  alpha: number;
  seed: number;
  heat: number;
  randDirX: number;
  randDirY: number;
  randDist: number;
  randDelay: number;
  randArc: number;
  randColorMix: number;
  absNormX: number;
  keepInCorner: boolean;
  tintR: number;
  tintG: number;
  tintB: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
}

interface DotPortraitCanvasProps {
  heroBoxRef: React.RefObject<HTMLDivElement | null>;
  targetFrameRef: React.RefObject<HTMLDivElement | null>;
  onProgressChange?: (progress: number) => void;
}

export const DotPortraitCanvas: React.FC<DotPortraitCanvasProps> = ({
  heroBoxRef,
  targetFrameRef,
  onProgressChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const particlesRef = useRef<DotParticle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const flowCurrentRef = useRef<number>(0);
  const callbackRef = useRef(onProgressChange);
  callbackRef.current = onProgressChange;

  const pointerRef = useRef<{
    x: number;
    y: number;
    prevX: number;
    prevY: number;
    speed: number;
    active: boolean;
  }>({
    x: -9999,
    y: -9999,
    prevX: -9999,
    prevY: -9999,
    speed: 0,
    active: false,
  });

  const dimsRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Build ~10,000 normalized portrait dots aligned identically (0.5, 0.5) to object-center
  const buildParticlesFromImage = (
    img: HTMLImageElement | null,
    heroW: number,
    heroH: number
  ) => {
    const sampleW = Math.max(320, Math.floor(heroW));
    const sampleH = Math.max(200, Math.floor(heroH));

    const offscreen = document.createElement('canvas');
    offscreen.width = sampleW;
    offscreen.height = sampleH;
    const octx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    octx.fillStyle = '#050505';
    octx.fillRect(0, 0, sampleW, sampleH);

    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = sampleW / sampleH;
      let drawW = sampleW;
      let drawH = sampleH;
      let offsetX = 0;
      let offsetY = 0;

      if (imgAspect > boxAspect) {
        drawH = sampleH;
        drawW = sampleH * imgAspect;
        offsetX = (sampleW - drawW) * 0.5;
      } else {
        drawW = sampleW;
        drawH = sampleW / imgAspect;
        // Exact center crop (0.5) matching CornerIntegratedPortrait object-center so zero double-overlap occurs
        offsetY = (sampleH - drawH) * 0.5;
      }

      octx.drawImage(img, offsetX, offsetY, drawW, drawH);
    } else {
      const grad = octx.createRadialGradient(
        sampleW * 0.5,
        sampleH * 0.38,
        sampleW * 0.04,
        sampleW * 0.5,
        sampleH * 0.46,
        sampleW * 0.42
      );
      grad.addColorStop(0, '#f4f4f0');
      grad.addColorStop(0.55, '#666660');
      grad.addColorStop(1, '#050505');
      octx.fillStyle = grad;
      octx.beginPath();
      octx.ellipse(
        sampleW * 0.5,
        sampleH * 0.36,
        sampleW * 0.19,
        sampleH * 0.21,
        0,
        0,
        Math.PI * 2
      );
      octx.fill();
      octx.beginPath();
      octx.ellipse(
        sampleW * 0.5,
        sampleH * 0.82,
        sampleW * 0.36,
        sampleH * 0.28,
        0,
        0,
        Math.PI * 2
      );
      octx.fill();
    }

    const imageData = octx.getImageData(0, 0, sampleW, sampleH).data;

    // Probe non-black portrait silhouette fraction so active hero contains ~10,000 visible dots
    const probeStep = Math.max(4, Math.floor(Math.min(sampleW, sampleH) / 90));
    let totalProbes = 0;
    let activeProbes = 0;
    for (let py = 0; py < sampleH; py += probeStep) {
      for (let px = 0; px < sampleW; px += probeStep) {
        totalProbes++;
        const idx = (py * sampleW + px) * 4;
        const lum =
          (0.299 * imageData[idx] +
            0.587 * imageData[idx + 1] +
            0.114 * imageData[idx + 2]) /
          255;
        if (lum >= 0.04) activeProbes++;
      }
    }

    const activeFraction = Math.max(
      0.18,
      Math.min(0.85, totalProbes > 0 ? activeProbes / totalProbes : 0.45)
    );
    const targetVisibleDots = 10000;
    const area = sampleW * sampleH;
    const spacing = Math.max(
      3.4,
      Math.min(9.5, Math.sqrt((area * activeFraction) / (targetVisibleDots * 0.866)))
    );
    const rowStep = spacing * 0.866;

    const heroRect = heroBoxRef.current?.getBoundingClientRect();
    const startLeft = heroRect?.left ?? 0;
    const startTop = heroRect?.top ?? 0;
    const startW = heroRect?.width || sampleW;
    const startH = heroRect?.height || sampleH;

    const nextParticles: DotParticle[] = [];
    const padding = spacing * 0.6;

    let rowIndex = 0;
    for (let y = padding; y < sampleH - padding; y += rowStep) {
      const xOffset = rowIndex % 2 === 1 ? spacing * 0.5 : 0;
      let colIndex = 0;
      for (let x = padding + xOffset; x < sampleW - padding; x += spacing) {
        const px = Math.min(sampleW - 1, Math.max(0, Math.round(x)));
        const py = Math.min(sampleH - 1, Math.max(0, Math.round(y)));

        const idx = (py * sampleW + px) * 4;
        const rawLum =
          (0.299 * imageData[idx] +
            0.587 * imageData[idx + 1] +
            0.114 * imageData[idx + 2]) /
          255;

        const contrasted = Math.min(
          1,
          Math.max(0, (rawLum - 0.055) * 1.28)
        );
        const lum = Math.pow(contrasted, 0.86);

        if (lum >= 0.04) {
          const u = x / sampleW;
          const v = y / sampleH;
          const baseRadius = 0.72 + lum * (spacing * 0.46);
          const alpha = Math.min(1, 0.45 + lum * 0.6);

          const angle = Math.random() * Math.PI * 2;
          const randDirX = Math.cos(angle);
          const randDirY = Math.sin(angle);
          const randDist = 0.22 + Math.random() * 0.8;
          // Tighter delay band so particles arrive evenly and lock into a crisp grid together
          const randDelay = Math.random() * 0.12;
          const randArc = (Math.random() - 0.5) * 1.6;
          const randColorMix = Math.random();
          const seed = Math.random() * Math.PI * 2;
          const absNormX = Math.abs(u - 0.5) * 2;

          // Keep a crisp, evenly spaced 1-in-4 subset when reforming inside the smaller corner frame so zero clumping/overlap happens
          const keepInCorner = rowIndex % 2 === 0 && colIndex % 2 === 0;

          // Sample soft natural color and lift toward an airy light-color pastel studio palette
          const sr = imageData[idx];
          const sg = imageData[idx + 1];
          const sb = imageData[idx + 2];
          const maxCh = Math.max(1, sr, sg, sb);
          const normR = (sr / maxCh) * 255;
          const normG = (sg / maxCh) * 255;
          const normB = (sb / maxCh) * 255;

          const pastelMix =
            randColorMix < 0.36
              ? { r: 186, g: 230, b: 253 } // soft sky ice
              : randColorMix < 0.72
                ? { r: 253, g: 230, b: 168 } // light champagne gold
                : { r: 228, g: 220, b: 255 }; // pale lavender pearl

          const tintR = Math.round(252 * 0.42 + normR * 0.24 + pastelMix.r * 0.34);
          const tintG = Math.round(252 * 0.42 + normG * 0.24 + pastelMix.g * 0.34);
          const tintB = Math.round(248 * 0.42 + normB * 0.24 + pastelMix.b * 0.34);

          nextParticles.push({
            u,
            v,
            x: startLeft + u * startW,
            y: startTop + v * startH,
            vx: 0,
            vy: 0,
            baseRadius,
            alpha,
            seed,
            heat: 0,
            randDirX,
            randDirY,
            randDist,
            randDelay,
            randArc,
            randColorMix,
            absNormX,
            keepInCorner,
            tintR,
            tintG,
            tintB,
          });
        }
        colIndex++;
      }
      rowIndex++;
    }

    particlesRef.current = nextParticles;
  };

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = DEFAULT_PORTRAIT_SRC;

    const syncCanvasSize = (rebuild: boolean) => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      const heroEl = heroBoxRef.current;
      if (!canvas) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      dimsRef.current = { width, height, dpr };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      if (rebuild) {
        const heroRect = heroEl?.getBoundingClientRect();
        const hw = Math.max(300, heroRect?.width || width * 0.9);
        const hh = Math.max(200, heroRect?.height || height * 0.72);
        buildParticlesFromImage(
          img.complete && img.naturalWidth > 0 ? img : null,
          hw,
          hh
        );
        setIsLoading(false);
      }
    };

    img.onload = () => syncCanvasSize(true);
    img.onerror = () => syncCanvasSize(true);

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => syncCanvasSize(true), 140);
    };

    window.addEventListener('resize', onResize);
    return () => {
      cancelled = true;
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [heroBoxRef]);

  useEffect(() => {
    const heroEl = heroBoxRef.current;
    if (!heroEl) return;

    const onPointerMove = (e: PointerEvent) => {
      const prevX = pointerRef.current.active ? pointerRef.current.x : e.clientX;
      const prevY = pointerRef.current.active ? pointerRef.current.y : e.clientY;
      const speed = Math.hypot(e.clientX - prevX, e.clientY - prevY);
      pointerRef.current = {
        x: e.clientX,
        y: e.clientY,
        prevX,
        prevY,
        speed: Math.min(40, speed),
        active: true,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerRef.current = {
        x: e.clientX,
        y: e.clientY,
        prevX: e.clientX,
        prevY: e.clientY,
        speed: 0,
        active: true,
      };
      shockwavesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 4,
        maxRadius: Math.max(window.innerWidth, window.innerHeight) * 0.65,
        strength: 1.35,
      });
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    heroEl.addEventListener('pointermove', onPointerMove);
    heroEl.addEventListener('pointerdown', onPointerDown);
    heroEl.addEventListener('pointerleave', onPointerLeave);

    return () => {
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerdown', onPointerDown);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [heroBoxRef]);

  // Crisp, lag-free 60fps flow engine with zero double-portrait overlap
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let lastReportedProgress = -1;

    const renderFrame = () => {
      const { width, height, dpr } = dimsRef.current;
      const heroEl = heroBoxRef.current;
      const targetEl = targetFrameRef.current;

      if (width <= 0 || height <= 0 || !heroEl || !targetEl) {
        animationFrameId = requestAnimationFrame(renderFrame);
        return;
      }

      const heroRect = heroEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      const targetDocTop = targetRect.top + window.scrollY;
      const settleY = Math.max(360, targetDocTop - height * 0.28);
      const startY = 12;
      const rawProgress = reducedMotion
        ? window.scrollY > settleY * 0.5
          ? 1
          : 0
        : Math.max(0, Math.min(1, (window.scrollY - startY) / settleY));

      if (reducedMotion) {
        flowCurrentRef.current = rawProgress;
      } else {
        flowCurrentRef.current += (rawProgress - flowCurrentRef.current) * 0.22;
        if (Math.abs(rawProgress - flowCurrentRef.current) < 0.001) {
          flowCurrentRef.current = rawProgress;
        }
      }

      const flow = flowCurrentRef.current;
      if (Math.abs(flow - lastReportedProgress) > 0.004) {
        lastReportedProgress = flow;
        callbackRef.current?.(flow);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Handed off cleanly to crisp photographic card once dots are fully integrated
      if (flow >= 0.96) {
        animationFrameId = requestAnimationFrame(renderFrame);
        return;
      }

      const particles = particlesRef.current;
      const pointer = pointerRef.current;
      const shockwaves = shockwavesRef.current;

      pointer.speed *= 0.85;

      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const wave = shockwaves[s];
        wave.radius += 15;
        wave.strength *= 0.94;
        if (wave.radius > wave.maxRadius || wave.strength < 0.05) {
          shockwaves.splice(s, 1);
        }
      }

      const hoverRadius = 120 + Math.min(60, pointer.speed * 1.5);
      const hoverRadiusSq = hoverRadius * hoverRadius;
      const nowPhase = performance.now() * 0.004;
      const maxSpreadSpan = Math.min(width, height) * 0.34;
      const radiusRatio = Math.max(
        0.38,
        Math.min(0.56, (targetRect.width / Math.max(1, heroRect.width)) * 1.75)
      );

      // Clean crossfade window: dots settle into grid lock by 0.86, then cleanly swap to photo over 0.88 -> 0.96
      const handoffFade =
        flow > 0.88 ? Math.max(0, 1 - (flow - 0.88) / 0.08) : 1;

      // Exact tracking stiffness ramps to 1.0 as dots arrive so grid stays razor-sharp & evenly spaced
      const lockStiffness = flow < 0.6 ? 0.55 : Math.min(1, 0.55 + (flow - 0.6) * 2.2);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Non-corner intermediate dots smoothly thin out cleanly mid-flow so the corner lands evenly without clumping
        let subsetFade = 1;
        if (!p.keepInCorner && flow > 0.38) {
          subsetFade = Math.max(0, 1 - (flow - 0.38) / 0.32);
          if (subsetFade <= 0.02) continue;
        }

        const startX = heroRect.left + p.u * heroRect.width;
        const startYPos = heroRect.top + p.v * heroRect.height;
        const endX = targetRect.left + p.u * targetRect.width;
        const endY = targetRect.top + p.v * targetRect.height;

        // Every dot completes its flight cleanly by flow = 0.86 so zero stragglers overlap the grid
        const flightDuration = 0.86 - p.randDelay;
        const localT = Math.max(
          0,
          Math.min(1, (flow - p.randDelay) / flightDuration)
        );
        const smoothT = localT * localT * (3 - 2 * localT);

        const burstEnv = Math.sin(smoothT * Math.PI);
        const ctrlX =
          (startX + endX) * 0.5 +
          p.randDirX * p.randDist * maxSpreadSpan +
          p.randArc * (width * 0.1);
        const ctrlY =
          (startYPos + endY) * 0.5 +
          p.randDirY * p.randDist * maxSpreadSpan -
          height * 0.06;

        const invT = 1 - smoothT;
        const streamX =
          invT * invT * startX +
          2 * invT * smoothT * ctrlX +
          smoothT * smoothT * endX;
        const streamY =
          invT * invT * startYPos +
          2 * invT * smoothT * ctrlY +
          smoothT * smoothT * endY;

        if (!reducedMotion) {
          if (pointer.active && flow < 0.3) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < hoverRadiusSq) {
              const dist = Math.sqrt(distSq) || 0.001;
              const falloff = 1 - dist / hoverRadius;
              const force = falloff * falloff;

              const nx = dx / dist;
              const ny = dy / dist;
              const swirlSign = p.seed > 3.14 ? 1 : -1;
              const swirlX = -ny * swirlSign;
              const swirlY = nx * swirlSign;

              const jitterAngle = p.seed + nowPhase;
              const jitterX = Math.cos(jitterAngle) * 0.95;
              const jitterY = Math.sin(jitterAngle) * 0.95;

              const pushPower = 5.8 + Math.min(6.4, pointer.speed * 0.28);

              p.vx +=
                (nx * 1.15 + swirlX * 0.55 + jitterX * 0.45) *
                force *
                pushPower;
              p.vy +=
                (ny * 1.15 + swirlY * 0.55 + jitterY * 0.45) *
                force *
                pushPower;
              p.heat = Math.min(1, p.heat + force * 0.9);
            }
          }

          if (shockwaves.length > 0 && flow < 0.3) {
            for (let s = 0; s < shockwaves.length; s++) {
              const wave = shockwaves[s];
              const dx = p.x - wave.x;
              const dy = p.y - wave.y;
              const dist = Math.sqrt(dx * dx + dy * dy) || 0.001;
              const ringDist = Math.abs(dist - wave.radius);

              if (ringDist < 50) {
                const band = (1 - ringDist / 50) * wave.strength;
                const nx = dx / dist;
                const ny = dy / dist;
                const scatterAngle = p.seed * 2.5;
                p.vx += (nx * 1.2 + Math.cos(scatterAngle) * 0.6) * band * 9;
                p.vy += (ny * 1.2 + Math.sin(scatterAngle) * 0.6) * band * 9;
                p.heat = Math.min(1, p.heat + band * 0.95);
              }
            }
          }

          if (flow < 0.04) {
            const dispX = streamX - p.x;
            const dispY = streamY - p.y;
            const springK = pointer.active ? 0.065 : 0.14;
            p.vx += dispX * springK;
            p.vy += dispY * springK;
            p.vx *= 0.8;
            p.vy *= 0.8;
            p.x += p.vx;
            p.y += p.vy;
          } else if (smoothT >= 0.995) {
            // Exact grid lock on arrival in the second frame (zero residual double vision)
            p.vx = 0;
            p.vy = 0;
            p.x = endX;
            p.y = endY;
          } else {
            p.vx *= 0.65;
            p.vy *= 0.65;
            p.x += (streamX - p.x) * lockStiffness + p.vx;
            p.y += (streamY - p.y) * lockStiffness + p.vy;
          }
          p.heat *= 0.92;
        } else {
          p.x = flow < 0.5 ? startX : endX;
          p.y = flow < 0.5 ? startYPos : endY;
          p.heat = 0;
        }

        if (p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) {
          continue;
        }

        const scaleFactor = 1 + (radiusRatio - 1) * smoothT;
        const streamShrink = 1 - burstEnv * 0.22;
        const drawRadius = Math.max(
          0.45,
          p.baseRadius * scaleFactor * streamShrink
        );
        const drawAlpha = Math.max(
          0.04,
          p.alpha * (1 - burstEnv * 0.12) * subsetFade * handoffFade
        );

        if (drawAlpha <= 0.015) continue;

        const perimeterTint = Math.min(1, p.absNormX * 0.45) * (1 - smoothT * 0.75);
        const heat = Math.min(1, Math.max(p.heat, burstEnv * 0.92));

        // Gentle breathing shimmer across the light-colored hero dots at rest, desaturating smoothly as they lock into the B&W bio portrait
        const shimmer = reducedMotion
          ? 0.5
          : 0.5 + 0.5 * Math.sin(nowPhase * 0.55 + p.seed);
        const bwLockFactor = 1 - Math.min(1, Math.max(0, (smoothT - 0.55) / 0.4));
        const lightColorBlend = (0.64 + shimmer * 0.22) * bwLockFactor;

        const mixPerimeter = perimeterTint * 0.25 * bwLockFactor;
        const targetR = p.randColorMix < 0.5 ? 125 : 253;
        const targetG = p.randColorMix < 0.5 ? 215 : 186;
        const targetB = p.randColorMix < 0.5 ? 255 : 140;

        const neutralR = 248 + (p.tintR - 248) * lightColorBlend;
        const neutralG = 248 + (p.tintG - 248) * lightColorBlend;
        const neutralB = 248 + (p.tintB - 248) * lightColorBlend;

        const baseR = neutralR + (targetR - neutralR) * mixPerimeter;
        const baseG = neutralG + (targetG - neutralG) * mixPerimeter;
        const baseB = neutralB + (targetB - neutralB) * mixPerimeter;

        const energyR =
          p.randColorMix < 0.33 ? 56 : p.randColorMix < 0.66 ? 242 : 251;
        const energyG =
          p.randColorMix < 0.33 ? 189 : p.randColorMix < 0.66 ? 183 : 113;
        const energyB =
          p.randColorMix < 0.33 ? 248 : p.randColorMix < 0.66 ? 24 : 133;

        const r = (baseR + (energyR - baseR) * heat * bwLockFactor) | 0;
        const g = (baseG + (energyG - baseG) * heat * bwLockFactor) | 0;
        const b = (baseB + (energyB - baseB) * heat * bwLockFactor) | 0;

        ctx.fillStyle = `rgba(${r},${g},${b},${drawAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, drawRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(renderFrame);
    };

    animationFrameId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animationFrameId);
  }, [heroBoxRef, targetFrameRef, reducedMotion]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-label="Interactive ~10,000 dot portrait flowing continuously into the corner profile photo on scroll."
        className="pointer-events-none fixed inset-0 z-20 block touch-none"
      />

      {isLoading && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center text-xs text-zinc-400">
          Loading portrait...
        </div>
      )}
    </>
  );
};
