/** Phase 3 color tokens. Components reference token names, never raw values. */
export const palette = {
  teal700: '#0F766E',
  teal900: '#134E4A',
  tealSoft: '#E3F5F2',
  bg: '#F7FAF9',
  surface: '#FFFFFF',
  line: '#DFE8E4',
  text: '#17201D',
  muted: '#5C6B66',
  success: '#15803D',
  warning: '#B45309',
  error: '#B42318',
  information: '#33507C',
  disabled: '#E7EDEB',
  disabledText: '#9FB0AA',
} as const;

export type Palette = typeof palette;
