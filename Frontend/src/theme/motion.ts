/** Phase 3 motion tokens (ms). Honor reduce-motion at the component layer. */
export const motion = {
  fast: 120,
  standard: 200,
  emphasis: 320,
} as const;
export type Motion = typeof motion;
