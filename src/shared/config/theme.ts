/**
 * JS-side mirror of the CSS custom properties in `global.css`.
 *
 * Prefer NativeWind className tokens (e.g. `className="bg-primary"`) for
 * anything that renders as a View/Text. Reach for this file only when a
 * component needs a raw color value in JS — e.g. an icon `color` prop,
 * a native chart lib, or `StatusBar` styling.
 */

export const colors = {
  light: {
    background: '#ffffff',
    foreground: '#0f172a',
    primary: '#2563eb',
    primaryForeground: '#ffffff',
    secondary: '#f1f5f9',
    secondaryForeground: '#0f172a',
    muted: '#f1f5f9',
    mutedForeground: '#64748b',
    card: '#ffffff',
    cardForeground: '#0f172a',
    border: '#e2e8f0',
    success: '#16a34a',
    warning: '#d97706',
    destructive: '#dc2626',
    destructiveForeground: '#ffffff',
  },
  dark: {
    background: '#080b13',
    foreground: '#f1f5f9',
    primary: '#3b82f6',
    primaryForeground: '#0f172a',
    secondary: '#1e293b',
    secondaryForeground: '#f1f5f9',
    muted: '#1e293b',
    mutedForeground: '#94a3b8',
    card: '#111827',
    cardForeground: '#f1f5f9',
    border: '#1e293b',
    success: '#4ade80',
    warning: '#facc15',
    destructive: '#f87171',
    destructiveForeground: '#0f172a',
  },
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
} as const;

export type ThemeMode = keyof typeof colors;
export type ThemeColors = (typeof colors)[ThemeMode];
