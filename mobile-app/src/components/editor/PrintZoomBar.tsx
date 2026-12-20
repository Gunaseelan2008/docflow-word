import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutDown } from 'react-native-reanimated';

import { useAppTheme } from '@/theme';
import { LayoutMode } from '@/types/document';

interface PrintZoomBarProps {
  layoutMode: LayoutMode;
  pageCount: number;
  zoomScale: number;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onZoomIn: () => void;
  onToggleLayout: () => void;
}

export function PrintZoomBar({
  layoutMode,
  pageCount,
  zoomScale,
  onZoomOut,
  onZoomReset,
  onZoomIn,
  onToggleLayout,
}: PrintZoomBarProps) {
  const { colors, radii, shadows } = useAppTheme();
  const pct = Math.round(zoomScale * 100);
  const isPrint = layoutMode === 'print';

  return (
    <Animated.View
      entering={FadeInUp.duration(180)}
      exiting={FadeOutDown.duration(140)}
      style={[
        styles.pill,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.border,
          borderRadius: radii.pill,
          shadowColor: colors.shadowColor,
        },
        shadows.md,
      ]}>
      <Pressable
        onPress={onToggleLayout}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={isPrint ? 'Switch to Mobile view' : 'Switch to A4 Print layout'}
        style={({ pressed }) => [styles.badge, pressed && { opacity: 0.7 }]}>
        <Ionicons
          name={isPrint ? 'document-outline' : 'phone-portrait-outline'}
          size={13}
          color={colors.primaryText}
        />
        <Text style={[styles.badgeText, { color: colors.primaryText }]}>
          {isPrint ? `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : 'Mobile'}
        </Text>
      </Pressable>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      <Pressable
        onPress={onZoomOut}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="Zoom out"
        style={({ pressed }) => [styles.zoomBtn, pressed && { opacity: 0.65 }]}>
        <Ionicons name="remove" size={16} color={colors.text} />
      </Pressable>

      <Pressable
        onPress={onZoomReset}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Reset zoom from ${pct}% to 100%`}
        style={styles.pctBtn}>
        <Text style={[styles.pctText, { color: colors.text }]}>{pct}%</Text>
      </Pressable>

      <Pressable
        onPress={onZoomIn}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="Zoom in"
        style={({ pressed }) => [styles.zoomBtn, pressed && { opacity: 0.65 }]}>
        <Ionicons name="add" size={16} color={colors.text} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    gap: 5,
    zIndex: 10,
    opacity: 0.94,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 15,
  },
  zoomBtn: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pctBtn: {
    minWidth: 40,
    alignItems: 'center',
  },
  pctText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
