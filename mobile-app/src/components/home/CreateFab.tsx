import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useAppTheme } from '@/theme';

interface CreateFabProps {
  onPress: () => void;
}

export function CreateFab({ onPress }: CreateFabProps) {
  const { colors, shadows } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Create new document"
      accessibilityHint="Opens the template picker modal"
      style={({ pressed }) => [
        styles.fab,
        {
          backgroundColor: pressed ? colors.fabPressed : colors.fabBackground,
          shadowColor: colors.shadowColor,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        },
        shadows.lg,
      ]}>
      <Ionicons name="add" size={30} color={colors.fabIcon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
});
