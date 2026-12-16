/** Phase 3 spacing scale (4pt base). */
export const spacing = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s8: 32,
  s10: 40,
  s14: 56,
} as const;
export type Spacing = typeof spacing;
