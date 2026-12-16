/** Phase 3 elevation tokens (kept subtle and cool-toned). */
export const elevation = {
  e0: 'none',
  e1: '0 2px 6px rgba(23,32,29,0.06)',
  e2: '0 8px 20px rgba(23,32,29,0.08)',
  e3: '0 18px 45px rgba(23,32,29,0.10)',
} as const;
export type Elevation = typeof elevation;
