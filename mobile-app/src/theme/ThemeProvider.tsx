import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DarkTheme as NavDarkTheme,
  DefaultTheme as NavDefaultTheme,
  Theme as NavigationTheme,
} from '@react-navigation/native';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { AppTheme, buildTheme, Radii, Shadows, Spacing, ThemeColors } from '@/theme/tokens';
import { ThemePreference } from '@/types/document';

const THEME_STORAGE_KEY = '@word_editor/theme_preference';

interface ThemeContextValue {
  theme: AppTheme;
  colors: ThemeColors;
  spacing: typeof Spacing;
  radii: typeof Radii;
  shadows: typeof Shadows;
  mode: 'light' | 'dark';
  isDark: boolean;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  toggleTheme: () => void;
  navigationTheme: NavigationTheme;
  isHydrated: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((stored) => {
        if (!active) return;
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setPreferenceState(stored);
        }
      })
      .catch(() => {
        // Ignore storage read errors and fall back to system color scheme.
      })
      .finally(() => {
        if (active) setIsHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const mode: 'light' | 'dark' =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {
      // Ignore storage write errors.
    });
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemePreference = mode === 'dark' ? 'light' : 'dark';
    setPreference(next);
  }, [mode, setPreference]);

  const theme = useMemo(() => buildTheme(mode), [mode]);

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = mode === 'dark' ? NavDarkTheme : NavDefaultTheme;
    return {
      ...base,
      dark: mode === 'dark',
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.primary,
      },
    };
  }, [mode, theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      colors: theme.colors,
      spacing: theme.spacing,
      radii: theme.radii,
      shadows: theme.shadows,
      mode,
      isDark: mode === 'dark',
      preference,
      setPreference,
      toggleTheme,
      navigationTheme,
      isHydrated,
    }),
    [theme, mode, preference, setPreference, toggleTheme, navigationTheme, isHydrated]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  const fallbackScheme = useColorScheme();
  if (!ctx) {
    const fallbackMode = fallbackScheme === 'dark' ? 'dark' : 'light';
    const fallbackTheme = buildTheme(fallbackMode);
    return {
      theme: fallbackTheme,
      colors: fallbackTheme.colors,
      spacing: fallbackTheme.spacing,
      radii: fallbackTheme.radii,
      shadows: fallbackTheme.shadows,
      mode: fallbackMode,
      isDark: fallbackMode === 'dark',
      preference: 'system',
      setPreference: () => {},
      toggleTheme: () => {},
      navigationTheme: fallbackMode === 'dark' ? NavDarkTheme : NavDefaultTheme,
      isHydrated: true,
    };
  }
  return ctx;
}
