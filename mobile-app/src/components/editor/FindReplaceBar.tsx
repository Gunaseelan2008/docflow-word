import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';

import { useAppTheme } from '@/theme';

interface FindReplaceBarProps {
  totalMatches: number;
  readOnly: boolean;
  onFind: (query: string) => void;
  onReplaceOne: (query: string, replacement: string) => void;
  onReplaceAll: (query: string, replacement: string) => void;
  onClose: () => void;
}

export function FindReplaceBar({
  totalMatches,
  readOnly,
  onFind,
  onReplaceOne,
  onReplaceAll,
  onClose,
}: FindReplaceBarProps) {
  const { colors, radii } = useAppTheme();
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');

  const handleQueryChange = (text: string) => {
    setQuery(text);
    onFind(text);
  };

  return (
    <Animated.View
      entering={FadeInUp.duration(180)}
      exiting={FadeOutUp.duration(140)}
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
        },
      ]}>
      <View style={styles.row}>
        <View
          style={[
            styles.inputWrap,
            {
              backgroundColor: colors.surfaceSecondary,
              borderColor: colors.border,
              borderRadius: radii.sm,
            },
          ]}>
          <Ionicons name="search" size={15} color={colors.textTertiary} />
          <TextInput
            value={query}
            onChangeText={handleQueryChange}
            placeholder="Find in document…"
            placeholderTextColor={colors.searchPlaceholder}
            style={[styles.input, { color: colors.text }]}
            returnKeyType="search"
            onSubmitEditing={() => onFind(query)}
          />
          {query.trim().length > 0 ? (
            <Text style={[styles.matchBadge, { color: colors.primaryText }]}>
              {totalMatches}
            </Text>
          ) : null}
        </View>

        <Pressable
          onPress={() => onFind(query)}
          style={[
            styles.actionBtn,
            { backgroundColor: colors.primarySoft, borderRadius: radii.sm },
          ]}>
          <Text style={[styles.actionText, { color: colors.primaryText }]}>Next</Text>
        </Pressable>

        <Pressable
          onPress={onClose}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Close Find and Replace"
          style={styles.closeBtn}>
          <Ionicons name="close" size={19} color={colors.textSecondary} />
        </Pressable>
      </View>

      {!readOnly ? (
        <View style={styles.row}>
          <View
            style={[
              styles.inputWrap,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: colors.border,
                borderRadius: radii.sm,
              },
            ]}>
            <Ionicons name="swap-horizontal" size={15} color={colors.textTertiary} />
            <TextInput
              value={replacement}
              onChangeText={setReplacement}
              placeholder="Replace with…"
              placeholderTextColor={colors.searchPlaceholder}
              style={[styles.input, { color: colors.text }]}
              returnKeyType="done"
            />
          </View>

          <Pressable
            onPress={() => onReplaceOne(query, replacement)}
            disabled={!query.trim()}
            style={[
              styles.actionBtn,
              {
                backgroundColor: colors.surfaceSecondary,
                borderRadius: radii.sm,
                opacity: query.trim() ? 1 : 0.45,
              },
            ]}>
            <Text style={[styles.actionText, { color: colors.text }]}>Replace</Text>
          </Pressable>

          <Pressable
            onPress={() => onReplaceAll(query, replacement)}
            disabled={!query.trim()}
            style={[
              styles.actionBtn,
              {
                backgroundColor: colors.primary,
                borderRadius: radii.sm,
                opacity: query.trim() ? 1 : 0.45,
              },
            ]}>
            <Text style={[styles.actionText, { color: colors.textOnPrimary }]}>All</Text>
          </Pressable>
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 36,
  },
  input: {
    flex: 1,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  matchBadge: {
    fontSize: 12,
    fontWeight: '700',
  },
  actionBtn: {
    paddingHorizontal: 11,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
