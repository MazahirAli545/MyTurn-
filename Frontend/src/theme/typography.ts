/** Phase 3 typography scale. */
export const typography = {
  fontFamily: 'Inter',
  weight: { regular: '400', label: '700', bold: '800' },
  size: { caption: 13, body: 16, button: 15, token: 48, h3: 20, h2: 30, h1: 48 },
  lineHeight: { display: 0.95, heading: 1.1, body: 1.6, caption: 1.4, tight: 1.0 },
} as const;
export type Typography = typeof typography;
