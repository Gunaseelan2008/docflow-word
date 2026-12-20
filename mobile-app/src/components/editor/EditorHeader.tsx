import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/theme';
import { LayoutMode, SaveStatus } from '@/types/document';

interface EditorHeaderProps {
  title: string;
  onChangeTitle: (next: string) => void;
  saveStatus: SaveStatus;
  wordCount: number;
  readOnly: boolean;
  compact?: boolean;
  showTopRibbonToggle?: boolean;
  isTopRibbonActive?: boolean;
  onToggleTopRibbon?: () => void;
  canUndo: boolean;
  canRedo: boolean;
  layoutMode: LayoutMode;
  onBack: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleLayout: () => void;
  onOpenAi: () => void;
  onOpenExport: () => void;
}

const SAVE_STATUS_LABEL: Record<SaveStatus, string> = {
  idle: 'Saved',
  saving: 'Saving…',
  saved: 'Saved',
  unsaved: 'Unsaved',
  error: 'Save failed',
};

export function EditorHeader({
  title,
  onChangeTitle,
  saveStatus,
  wordCount,
  readOnly,
  compact = false,
  showTopRibbonToggle = false,
  isTopRibbonActive = false,
  onToggleTopRibbon,
  canUndo,
  canRedo,
  layoutMode,
  onBack,
  onUndo,
  onRedo,
  onToggleLayout,
  onOpenAi,
  onOpenExport,
}: EditorHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors, radii } = useAppTheme();

  const isPrint = layoutMode === 'print';

  if (compact) {
    return (
      <View
        style={[
          styles.compactHeader,
          {
            backgroundColor: colors.headerBackground,
            paddingTop: Math.max(insets.top, 6),
          },
        ]}>
        <Pressable
          onPress={onBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Save and go back"
          style={styles.compactBackBtn}>
          <Ionicons name="arrow-back" size={18} color={colors.headerText} />
        </Pressable>

        <View style={styles.compactCenter}>
          <TextInput
            value={title}
            onChangeText={onChangeTitle}
            editable={!readOnly}
            placeholder="Untitled Document"
            placeholderTextColor={colors.headerSubtitle}
            returnKeyType="done"
            style={[styles.compactTitleInput, { color: colors.headerText }]}
          />
          {readOnly ? (
            <Text style={[styles.compactReadOnlyTag, { color: colors.headerSubtitle }]}>
              - Read-only
            </Text>
          ) : null}
        </View>

        <View style={styles.compactRight}>
          {saveStatus === 'saving' ? (
            <ActivityIndicator size="small" color={colors.headerText} style={styles.miniSpinner} />
          ) : (
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    saveStatus === 'error'
                      ? '#FCA5A5'
                      : saveStatus === 'unsaved'
                        ? '#FDE047'
                        : '#86EFAC',
                },
              ]}
            />
          )}
          <Text style={[styles.compactMetaText, { color: colors.headerSubtitle }]}>
            {saveStatus === 'saving' ? 'Saving' : saveStatus === 'unsaved' ? 'Unsaved' : 'Saved'}
          </Text>
          {showTopRibbonToggle && onToggleTopRibbon ? (
            <Pressable
              onPress={onToggleTopRibbon}
              hitSlop={6}
              accessibilityLabel="Toggle toolbar position"
              style={styles.compactBackBtn}>
              <Ionicons
                name={isTopRibbonActive ? 'tablet-landscape-outline' : 'phone-portrait-outline'}
                size={16}
                color={colors.headerText}
              />
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.headerBackground,
          paddingTop: Math.max(insets.top, 8) + 4,
        },
      ]}>
      <View style={styles.topRow}>
        <Pressable
          onPress={onBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Save and go back"
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: colors.headerActionBg,
              borderRadius: radii.pill,
              opacity: pressed ? 0.72 : 1,
            },
          ]}>
          <Ionicons name="arrow-back" size={20} color={colors.headerText} />
        </Pressable>

        <View style={styles.titleBlock}>
          <TextInput
            value={title}
            onChangeText={onChangeTitle}
            editable={!readOnly}
            placeholder="Untitled Document"
            placeholderTextColor={colors.headerSubtitle}
            returnKeyType="done"
            style={[styles.titleInput, { color: colors.headerText }]}
          />
          <View style={styles.metaRow}>
            {saveStatus === 'saving' ? (
              <ActivityIndicator size="small" color={colors.headerText} style={styles.miniSpinner} />
            ) : (
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      saveStatus === 'error'
                        ? '#FCA5A5'
                        : saveStatus === 'unsaved'
                          ? '#FDE047'
                          : '#86EFAC',
                  },
                ]}
              />
            )}
            <Text style={[styles.metaText, { color: colors.headerSubtitle }]} numberOfLines={1}>
              {readOnly ? 'View only' : SAVE_STATUS_LABEL[saveStatus]} • {wordCount}{' '}
              {wordCount === 1 ? 'word' : 'words'}
            </Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          {!readOnly ? (
            <>
              <Pressable
                onPress={onUndo}
                disabled={!canUndo}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Undo"
                style={({ pressed }) => [
                  styles.iconBtn,
                  {
                    backgroundColor: colors.headerActionBg,
                    borderRadius: radii.pill,
                    opacity: !canUndo ? 0.36 : pressed ? 0.72 : 1,
                  },
                ]}>
                <Ionicons name="arrow-undo" size={18} color={colors.headerText} />
              </Pressable>

              <Pressable
                onPress={onRedo}
                disabled={!canRedo}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Redo"
                style={({ pressed }) => [
                  styles.iconBtn,
                  {
                    backgroundColor: colors.headerActionBg,
                    borderRadius: radii.pill,
                    opacity: !canRedo ? 0.36 : pressed ? 0.72 : 1,
                  },
                ]}>
                <Ionicons name="arrow-redo" size={18} color={colors.headerText} />
              </Pressable>
            </>
          ) : null}

          <Pressable
            onPress={onToggleLayout}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={
              isPrint ? 'Switch to Mobile Reflow layout' : 'Switch to Print A4 layout'
            }
            style={({ pressed }) => [
              styles.layoutPill,
              {
                backgroundColor: isPrint ? colors.textOnPrimary : colors.headerActionBg,
                borderRadius: radii.pill,
                opacity: pressed ? 0.78 : 1,
              },
            ]}>
            <Ionicons
              name={isPrint ? 'document-text' : 'phone-portrait-outline'}
              size={15}
              color={isPrint ? colors.headerBackground : colors.headerText}
            />
            <Text
              style={[
                styles.layoutPillText,
                { color: isPrint ? colors.headerBackground : colors.headerText },
              ]}>
              {isPrint ? 'Print' : 'Reflow'}
            </Text>
          </Pressable>

          {!readOnly ? (
            <Pressable
              onPress={onOpenAi}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Open AI Writing Assistant"
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  backgroundColor: colors.headerActionBg,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}>
              <Ionicons name="sparkles" size={18} color={colors.headerText} />
            </Pressable>
          ) : null}

          {showTopRibbonToggle && onToggleTopRibbon ? (
            <Pressable
              onPress={onToggleTopRibbon}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Switch to MS Word top ribbon"
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  backgroundColor: isTopRibbonActive ? colors.textOnPrimary : colors.headerActionBg,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}>
              <Ionicons
                name="apps-outline"
                size={17}
                color={isTopRibbonActive ? colors.headerBackground : colors.headerText}
              />
            </Pressable>
          ) : null}

          <Pressable
            onPress={onOpenExport}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Export or share document"
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: colors.headerActionBg,
                borderRadius: radii.pill,
                opacity: pressed ? 0.72 : 1,
              },
            ]}>
            <Ionicons name="share-outline" size={19} color={colors.headerText} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  titleInput: {
    fontSize: 15.5,
    fontWeight: '700',
    paddingVertical: 0,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  miniSpinner: {
    transform: [{ scale: 0.65 }],
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  layoutPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    height: 34,
  },
  layoutPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 4,
    minHeight: 36,
    gap: 6,
  },
  compactBackBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
    gap: 4,
  },
  compactTitleInput: {
    fontSize: 13,
    fontWeight: '600',
    paddingVertical: 0,
    textAlign: 'center',
    maxWidth: '80%',
  },
  compactReadOnlyTag: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  compactRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingRight: 4,
  },
  compactMetaText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
