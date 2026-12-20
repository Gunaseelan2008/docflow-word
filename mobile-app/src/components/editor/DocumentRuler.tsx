import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme';
import { PageMarginPreset } from '@/types/document';

interface DocumentRulerProps {
  pageMargins: PageMarginPreset;
}

const MARGIN_SHADE_PCT: Record<PageMarginPreset, string> = {
  narrow: '6%',
  moderate: '10%',
  normal: '13%',
  wide: '19%',
};

export function DocumentRuler({ pageMargins }: DocumentRulerProps) {
  const { colors, isDark } = useAppTheme();
  const shadeWidth = MARGIN_SHADE_PCT[pageMargins] || '13%';

  return (
    <View
      style={[
        styles.rulerBar,
        {
          backgroundColor: isDark ? '#1E242D' : '#F3F4F6',
          borderBottomColor: colors.border,
        },
      ]}>
      <View
        style={[
          styles.marginShade,
          styles.marginLeft,
          { width: shadeWidth as `${number}%`, backgroundColor: isDark ? '#2B323D' : '#E2E8F0' },
        ]}
      />
      <View style={styles.ticksRow}>
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <View key={n} style={styles.inchBlock}>
            <View style={[styles.subTick, { backgroundColor: colors.textTertiary }]} />
            <View style={[styles.midTick, { backgroundColor: colors.textTertiary }]} />
            <View style={[styles.subTick, { backgroundColor: colors.textTertiary }]} />
            <Text style={[styles.numLabel, { color: colors.textSecondary }]}>{n}</Text>
          </View>
        ))}
      </View>
      <View
        style={[
          styles.marginShade,
          styles.marginRight,
          { width: shadeWidth as `${number}%`, backgroundColor: isDark ? '#2B323D' : '#E2E8F0' },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  rulerBar: {
    height: 22,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  marginShade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  marginLeft: {
    left: 0,
  },
  marginRight: {
    right: 0,
  },
  ticksRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    zIndex: 1,
    paddingHorizontal: 14,
  },
  inchBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  subTick: {
    width: 1,
    height: 4,
    opacity: 0.5,
  },
  midTick: {
    width: 1,
    height: 7,
    opacity: 0.65,
  },
  numLabel: {
    fontSize: 9.5,
    fontWeight: '600',
  },
});
