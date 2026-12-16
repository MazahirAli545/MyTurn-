import { palette } from './colors';
import { spacing } from './spacing';
import { radius } from './radius';
import { typography } from './typography';
import { motion } from './motion';

export interface Theme {
  readonly mode: 'light' | 'dark';
  readonly colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    border: string;
    text: string;
    muted: string;
    success: string;
    warning: string;
    error: string;
    information: string;
  };
  readonly spacing: typeof spacing;
  readonly radius: typeof radius;
  readonly typography: typeof typography;
  readonly motion: typeof motion;
}

export const lightTheme: Theme = {
  mode: 'light',
  colors: {
    primary: palette.teal700,
    secondary: palette.teal900,
    accent: palette.tealSoft,
    background: palette.bg,
    surface: palette.surface,
    border: palette.line,
    text: palette.text,
    muted: palette.muted,
    success: palette.success,
    warning: palette.warning,
    error: palette.error,
    information: palette.information,
  },
  spacing,
  radius,
  typography,
  motion,
};

// Dark theme remaps the same token names (Phase 3 dark theme).
export const darkTheme: Theme = {
  ...lightTheme,
  mode: 'dark',
  colors: {
    ...lightTheme.colors,
    primary: '#4FD6C2',
    secondary: '#7FCABD',
    accent: '#123B34',
    background: '#0C1512',
    surface: '#12201B',
    border: '#22332C',
    text: '#E6EFEB',
    muted: '#8BA098',
  },
};
