import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDocuments } from '@/context/DocumentsContext';
import { useAppTheme } from '@/theme';

interface TopActionBarProps {
  title: string;
  subtitle?: string;
  showViewToggle?: boolean;
}

export function TopActionBar({ title, subtitle, showViewToggle = true }: TopActionBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark, toggleTheme, radii } = useAppTheme();
  const { viewMode, toggleViewMode } = useDocuments();

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.headerBackground,
          paddingTop: Math.max(insets.top, 10) + 6,
        },
      ]}>
      <View style={styles.row}>
        <View style={styles.brandGroup}>
          <View
            style={[
              styles.wordLogo,
              {
                backgroundColor: colors.textOnPrimary,
                borderRadius: radii.sm,
              },
            ]}>
            <Text style={[styles.wordLogoText, { color: colors.headerBackground }]}>W</Text>
          </View>
          <View style={styles.titleStack}>
            <Text style={[styles.title, { color: colors.headerText }]} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: colors.headerSubtitle }]} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={toggleTheme}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.headerActionBg,
                borderRadius: radii.pill,
                opacity: pressed ? 0.72 : 1,
              },
            ]}>
            <Ionicons
              name={isDark ? 'sunny-outline' : 'moon-outline'}
              size={19}
              color={colors.headerText}
            />
          </Pressable>

          {showViewToggle ? (
            <Pressable
              onPress={toggleViewMode}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={
                viewMode === 'list' ? 'Switch to grid view' : 'Switch to list view'
              }
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: colors.headerActionBg,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}>
              <Ionicons
                name={viewMode === 'list' ? 'grid-outline' : 'list-outline'}
                size={19}
                color={colors.headerText}
              />
            </Pressable>
          ) : null}

          <Pressable
            onPress={() => router.push('/settings')}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.headerActionBg,
                borderRadius: radii.pill,
                opacity: pressed ? 0.72 : 1,
              },
            ]}>
            <Ionicons name="settings-outline" size={19} color={colors.headerText} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingBottom: 14,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flex: 1,
    minWidth: 0,
  },
  wordLogo: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordLogoText: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  titleStack: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
