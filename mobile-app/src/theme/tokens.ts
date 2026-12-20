import { Platform } from 'react-native';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceSecondary: string;
  surfacePressed: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  textOnPrimary: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  primaryText: string;
  border: string;
  borderSubtle: string;
  divider: string;
  headerBackground: string;
  headerText: string;
  headerSubtitle: string;
  headerActionBg: string;
  tabBarBackground: string;
  tabBarBorder: string;
  tabBarActive: string;
  tabBarInactive: string;
  tabBarIndicator: string;
  searchBackground: string;
  searchBorder: string;
  searchPlaceholder: string;
  fabBackground: string;
  fabPressed: string;
  fabIcon: string;
  chipBackground: string;
  chipActiveBackground: string;
  chipText: string;
  chipActiveText: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  modalBackdrop: string;
  modalSurface: string;
  cardPaper: string;
  cardPaperLine: string;
  shadowColor: string;
}

export const LightColors: ThemeColors = {
  background: '#F3F4F6',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSecondary: '#F8FAFC',
  surfacePressed: '#E5E7EB',
  text: '#111827',
  textSecondary: '#4B5563',
  textTertiary: '#6B7280',
  textOnPrimary: '#FFFFFF',
  primary: '#185ABD',
  primaryPressed: '#103F85',
  primarySoft: '#E8F0FE',
  primaryText: '#185ABD',
  border: '#E5E7EB',
  borderSubtle: '#F1F5F9',
  divider: '#E5E7EB',
  headerBackground: '#185ABD',
  headerText: '#FFFFFF',
  headerSubtitle: 'rgba(255, 255, 255, 0.82)',
  headerActionBg: 'rgba(255, 255, 255, 0.16)',
  tabBarBackground: '#FFFFFF',
  tabBarBorder: '#E5E7EB',
  tabBarActive: '#185ABD',
  tabBarInactive: '#6B7280',
  tabBarIndicator: '#E8F0FE',
  searchBackground: '#FFFFFF',
  searchBorder: '#D1D5DB',
  searchPlaceholder: '#9CA3AF',
  fabBackground: '#185ABD',
  fabPressed: '#103F85',
  fabIcon: '#FFFFFF',
  chipBackground: '#E5E7EB',
  chipActiveBackground: '#E8F0FE',
  chipText: '#374151',
  chipActiveText: '#185ABD',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  modalBackdrop: 'rgba(15, 23, 42, 0.5)',
  modalSurface: '#FFFFFF',
  cardPaper: '#FFFFFF',
  cardPaperLine: '#CBD5E1',
  shadowColor: '#0F172A',
};

export const DarkColors: ThemeColors = {
  background: '#0D1117',
  surface: '#161B22',
  surfaceElevated: '#1C222B',
  surfaceSecondary: '#21262D',
  surfacePressed: '#2D333B',
  text: '#F0F6FC',
  textSecondary: '#9CA3AF',
  textTertiary: '#6E7681',
  textOnPrimary: '#FFFFFF',
  primary: '#3B82F6',
  primaryPressed: '#2563EB',
  primarySoft: 'rgba(59, 130, 246, 0.18)',
  primaryText: '#60A5FA',
  border: '#30363D',
  borderSubtle: '#21262D',
  divider: '#262C36',
  headerBackground: '#122645',
  headerText: '#F8FAFC',
  headerSubtitle: 'rgba(248, 250, 252, 0.75)',
  headerActionBg: 'rgba(255, 255, 255, 0.12)',
  tabBarBackground: '#161B22',
  tabBarBorder: '#30363D',
  tabBarActive: '#60A5FA',
  tabBarInactive: '#8B949E',
  tabBarIndicator: 'rgba(59, 130, 246, 0.18)',
  searchBackground: '#161B22',
  searchBorder: '#30363D',
  searchPlaceholder: '#6E7681',
  fabBackground: '#3B82F6',
  fabPressed: '#2563EB',
  fabIcon: '#FFFFFF',
  chipBackground: '#21262D',
  chipActiveBackground: 'rgba(59, 130, 246, 0.22)',
  chipText: '#C9D1D9',
  chipActiveText: '#60A5FA',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.16)',
  success: '#4ADE80',
  successSoft: 'rgba(74, 222, 128, 0.16)',
  warning: '#FBBF24',
  warningSoft: 'rgba(251, 191, 36, 0.16)',
  modalBackdrop: 'rgba(0, 0, 0, 0.72)',
  modalSurface: '#1C222B',
  cardPaper: '#21262D',
  cardPaperLine: '#4B5563',
  shadowColor: '#000000',
};

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const Radii = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'Georgia',
    mono: 'Menlo',
  },
  android: {
    sans: 'Roboto',
    serif: 'serif',
    mono: 'monospace',
  },
  default: {
    sans: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
});

export const Shadows = {
  sm: Platform.select({
    ios: {
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 3,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 3,
    },
  }),
  md: Platform.select({
    ios: {
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.14,
      shadowRadius: 8,
    },
    android: {
      elevation: 5,
    },
    default: {
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.14,
      shadowRadius: 8,
    },
  }),
  lg: Platform.select({
    ios: {
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.22,
      shadowRadius: 16,
    },
    android: {
      elevation: 8,
    },
    default: {
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.22,
      shadowRadius: 16,
    },
  }),
} as const;

export interface AppTheme {
  mode: 'light' | 'dark';
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof Spacing;
  radii: typeof Radii;
  fonts: typeof Fonts;
  shadows: typeof Shadows;
}

export function buildTheme(mode: 'light' | 'dark'): AppTheme {
  return {
    mode,
    isDark: mode === 'dark',
    colors: mode === 'dark' ? DarkColors : LightColors,
    spacing: Spacing,
    radii: Radii,
    fonts: Fonts,
    shadows: Shadows,
  };
}
