import { colors } from './colors';
import { typography } from './typography';
import { spacing, radius } from './spacing';

export const theme = {
  colors,
  typography,
  spacing,
  radius,
  light: {
    background: colors.ivory[50],
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    text: colors.charcoal[900],
    textSecondary: colors.charcoal[500],
    textTertiary: colors.charcoal[400],
    border: colors.charcoal[100],
    primary: colors.plum[700],
    primarySoft: colors.plum[100],
    accent: colors.champagne[500],
    accentSoft: colors.champagne[100],
    card: '#FFFFFF',
    tabBar: '#FFFFFF',
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
  },
  dark: {
    background: colors.plum[900],
    surface: colors.plum[800],
    surfaceElevated: colors.plum[700],
    text: colors.ivory[100],
    textSecondary: colors.lavender[300],
    textTertiary: colors.lavender[400],
    border: colors.plum[700],
    primary: colors.lavender[300],
    primarySoft: colors.plum[700],
    accent: colors.champagne[400],
    accentSoft: colors.champagne[800],
    card: colors.plum[800],
    tabBar: colors.plum[800],
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
  },
} as const;

export type Theme = typeof theme;
export type ThemeMode = 'light' | 'dark';

export { colors, typography, spacing, radius };
