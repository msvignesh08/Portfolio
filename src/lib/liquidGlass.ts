import type React from 'react';

export const handleLiquidGlassPointerMove = (
  e: React.PointerEvent<HTMLElement>
) => {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  el.style.setProperty('--mx', `${x.toFixed(1)}px`);
  el.style.setProperty('--my', `${y.toFixed(1)}px`);
};

export const handleLiquidGlassPointerLeave = (
  e: React.PointerEvent<HTMLElement>
) => {
  const el = e.currentTarget;
  el.style.removeProperty('--mx');
  el.style.removeProperty('--my');
};
