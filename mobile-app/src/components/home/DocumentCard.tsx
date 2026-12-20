import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getTemplateById } from '@/data/templates';
import { useAppTheme } from '@/theme';
import { Doc, ViewMode } from '@/types/document';
import { formatRelativeTime } from '@/utils/docHelpers';

interface DocumentCardProps {
  doc: Doc;
  viewMode: ViewMode;
  onPress: (doc: Doc) => void;
  onMorePress: (doc: Doc) => void;
}

export function DocumentCard({ doc, viewMode, onPress, onMorePress }: DocumentCardProps) {
  const { colors, isDark, radii, shadows } = useAppTheme();
  const template = getTemplateById(doc.templateId);
  const accent = isDark ? template.accentColorDark : template.accentColor;

  if (viewMode === 'grid') {
    return (
      <Pressable
        onPress={() => onPress(doc)}
        onLongPress={() => onMorePress(doc)}
        accessibilityRole="button"
        accessibilityLabel={`Open ${doc.title}`}
        style={({ pressed }) => [
          styles.gridCard,
          {
            backgroundColor: pressed ? colors.surfacePressed : colors.surface,
            borderColor: colors.border,
            borderRadius: radii.lg,
            shadowColor: colors.shadowColor,
          },
          shadows.sm,
        ]}>
        <View style={styles.gridTopRow}>
          <View
            style={[
              styles.docBadge,
              {
                backgroundColor: colors.primarySoft,
                borderRadius: radii.sm,
              },
            ]}>
            <Text style={[styles.docBadgeText, { color: accent }]}>W</Text>
          </View>

          <View style={styles.gridHeaderIcons}>
            {doc.isPinned ? (
              <Ionicons name="pin" size={14} color={colors.primaryText} />
            ) : null}
            <Pressable
              onPress={() => onMorePress(doc)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`More options for ${doc.title}`}
              style={({ pressed }) => [styles.moreBtn, pressed && { opacity: 0.6 }]}>
              <Ionicons name="ellipsis-vertical" size={16} color={colors.textTertiary} />
            </Pressable>
          </View>
        </View>

        <Text style={[styles.gridTitle, { color: colors.text }]} numberOfLines={2}>
          {doc.title}
        </Text>
        <Text style={[styles.gridPreview, { color: colors.textSecondary }]} numberOfLines={3}>
          {doc.preview}
        </Text>

        <View style={[styles.gridFooter, { borderTopColor: colors.borderSubtle }]}>
          <Text style={[styles.metaText, { color: colors.textTertiary }]} numberOfLines={1}>
            {formatRelativeTime(doc.updatedAt)}
          </Text>
          {doc.isShared ? (
            <View style={[styles.miniPill, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name="people-outline" size={11} color={colors.primaryText} />
            </View>
          ) : (
            <Text style={[styles.metaText, { color: colors.textTertiary }]}>
              {doc.wordCount}w
            </Text>
          )}
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() => onPress(doc)}
      onLongPress={() => onMorePress(doc)}
      accessibilityRole="button"
      accessibilityLabel={`Open ${doc.title}`}
      style={({ pressed }) => [
        styles.listCard,
        {
          backgroundColor: pressed ? colors.surfacePressed : colors.surface,
          borderColor: colors.border,
          borderRadius: radii.lg,
          shadowColor: colors.shadowColor,
        },
        shadows.sm,
      ]}>
      <View
        style={[
          styles.listBadge,
          {
            backgroundColor: colors.primarySoft,
            borderRadius: radii.md,
          },
        ]}>
        <Text style={[styles.listBadgeText, { color: accent }]}>W</Text>
      </View>

      <View style={styles.listBody}>
        <View style={styles.listTitleRow}>
          <Text style={[styles.listTitle, { color: colors.text }]} numberOfLines={1}>
            {doc.title}
          </Text>
          {doc.isPinned ? (
            <Ionicons name="pin" size={14} color={colors.primaryText} style={styles.pinIcon} />
          ) : null}
        </View>

        <Text style={[styles.listPreview, { color: colors.textSecondary }]} numberOfLines={1}>
          {doc.preview}
        </Text>

        <View style={styles.metaRow}>
          <Text style={[styles.metaText, { color: colors.textTertiary }]}>
            {formatRelativeTime(doc.updatedAt)}
          </Text>
          <Text style={[styles.metaDot, { color: colors.textTertiary }]}>•</Text>
          <Text style={[styles.metaText, { color: colors.textTertiary }]}>
            {doc.wordCount} {doc.wordCount === 1 ? 'word' : 'words'}
          </Text>
          {doc.isShared && doc.sharedBy ? (
            <>
              <Text style={[styles.metaDot, { color: colors.textTertiary }]}>•</Text>
              <View
                style={[
                  styles.sharedBadge,
                  { backgroundColor: colors.primarySoft, borderRadius: radii.xs },
                ]}>
                <Ionicons name="people-outline" size={11} color={colors.primaryText} />
                <Text style={[styles.sharedBadgeText, { color: colors.primaryText }]} numberOfLines={1}>
                  {doc.sharedBy}
                </Text>
              </View>
            </>
          ) : null}
        </View>
      </View>

      <Pressable
        onPress={() => onMorePress(doc)}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={`More options for ${doc.title}`}
        style={({ pressed }) => [styles.moreBtn, pressed && { opacity: 0.6 }]}>
        <Ionicons name="ellipsis-vertical" size={18} color={colors.textTertiary} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderWidth: 1,
    gap: 12,
  },
  listBadge: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listBadgeText: {
    fontSize: 19,
    fontWeight: '800',
  },
  listBody: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  listTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
  },
  pinIcon: {
    flexShrink: 0,
  },
  listPreview: {
    fontSize: 13,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  metaText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  metaDot: {
    fontSize: 11,
  },
  sharedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    maxWidth: 130,
  },
  sharedBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  moreBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCard: {
    flex: 1,
    borderWidth: 1,
    padding: 12,
    gap: 8,
    minHeight: 154,
  },
  gridTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  docBadge: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docBadgeText: {
    fontSize: 15,
    fontWeight: '800',
  },
  gridHeaderIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gridTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    lineHeight: 19,
  },
  gridPreview: {
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  gridFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  miniPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
});
