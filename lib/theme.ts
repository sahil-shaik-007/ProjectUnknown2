export const palette = {
  dark: {
    bg: '#0B0D10',
    surface: '#16191D',
    surfaceAlt: '#1E2227',
    border: '#272B31',
    text: '#F5F6F7',
    textMuted: '#9AA1A9',
    accent: '#C9FF3D',
    accentText: '#0B0D10',
    warn: '#FF6B4A',
    success: '#3DDC97',
  },
  light: {
    bg: '#FAFAF8',
    surface: '#FFFFFF',
    surfaceAlt: '#F1F1EE',
    border: '#E6E6E2',
    text: '#14171A',
    textMuted: '#6B7280',
    accent: '#7EA800',
    accentText: '#FFFFFF',
    warn: '#D9502F',
    success: '#1E9E6B',
  },
} as const;

export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentText: string;
  warn: string;
  success: string;
}

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
};

export const spacing = (n: number) => n * 4;

export const fontFamily = {
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
  display: 'SpaceGrotesk_700Bold',
  displayMedium: 'SpaceGrotesk_500Medium',
};
