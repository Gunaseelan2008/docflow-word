import '@/global.css';

import { Platform } from 'react-native';

import { DarkColors, Fonts as ThemeFonts, LightColors, Spacing as ThemeSpacing } from '@/theme/tokens';

export const Colors = {
  light: {
    ...LightColors,
    backgroundElement: LightColors.surfaceSecondary,
    backgroundSelected: LightColors.primarySoft,
  },
  dark: {
    ...DarkColors,
    backgroundElement: DarkColors.surfaceSecondary,
    backgroundSelected: DarkColors.primarySoft,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = ThemeFonts;

export const Spacing = {
  ...ThemeSpacing,
  half: ThemeSpacing.xxs,
  one: ThemeSpacing.xs,
  two: ThemeSpacing.sm,
  three: ThemeSpacing.lg,
  four: ThemeSpacing.xl,
  five: ThemeSpacing.xxl,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 72 }) ?? 0;
export const MaxContentWidth = 800;
