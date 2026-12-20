import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useAppTheme } from '@/theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  rightAccessory?: React.ReactNode;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search documents, folders, or authors…',
  rightAccessory,
}: SearchBarProps) {
  const { colors, radii, spacing, shadows } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.searchBackground,
          borderColor: colors.searchBorder,
          borderRadius: radii.lg,
          paddingHorizontal: spacing.md,
          shadowColor: colors.shadowColor,
        },
        shadows.sm,
      ]}>
      <Ionicons
        name="search-outline"
        size={19}
        color={colors.textTertiary}
        style={styles.searchIcon}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.searchPlaceholder}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="never"
        accessibilityLabel="Search documents"
        style={[
          styles.input,
          {
            color: colors.text,
          },
        ]}
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          style={({ pressed }) => [styles.clearBtn, pressed && { opacity: 0.6 }]}>
          <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
        </Pressable>
      )}
      {rightAccessory ? <View style={styles.accessory}>{rightAccessory}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
  },
  clearBtn: {
    marginLeft: 6,
    padding: 2,
  },
  accessory: {
    marginLeft: 6,
    paddingLeft: 8,
  },
});
