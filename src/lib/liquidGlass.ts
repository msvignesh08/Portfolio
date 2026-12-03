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

  // Subtle 3D magnetic tilt coordinates (-1 to +1) for interactive dialogue boxes
  if (rect.width > 0 && rect.height > 0) {
    const nx = (x / rect.width - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;
    el.style.setProperty('--rx', `${(-ny * 3.4).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(nx * 3.4).toFixed(2)}deg`);
  }
};

export const handleLiquidGlassPointerLeave = (
  e: React.PointerEvent<HTMLElement>
) => {
  const el = e.currentTarget;
  el.style.removeProperty('--mx');
  el.style.removeProperty('--my');
  el.style.removeProperty('--rx');
  el.style.removeProperty('--ry');
};
