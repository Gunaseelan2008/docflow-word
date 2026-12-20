import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EditorCommand } from '@/components/editor/editorBridgeTypes';
import { AlignLinesIcon } from '@/components/editor/RibbonPopovers';
import { useAppTheme } from '@/theme';
import {
  ActiveFormats,
  BlockFormat,
  LayoutMode,
  RibbonTabKey,
  TextAlign,
} from '@/types/document';

interface KeyboardToolbarProps {
  formats: ActiveFormats;
  layoutMode: LayoutMode;
  isKeyboardVisible: boolean;
  isRibbonOpen: boolean;
  readOnly: boolean;
  onCommand: (cmd: EditorCommand) => void;
  onToggleRibbon: () => void;
  onOpenRibbonTab: (tab: RibbonTabKey) => void;
  onToggleLayout: () => void;
  onOpenAi: () => void;
  onOpenEnhance?: () => void;
  onOpenFind: () => void;
  onDismissKeyboard: () => void;
  onFocusEditor: () => void;
}

const BLOCK_CYCLE: BlockFormat[] = ['p', 'h1', 'h2', 'h3', 'blockquote'];
const BLOCK_LABEL: Record<BlockFormat, string> = {
  p: '¶',
  h1: 'H1',
  h2: 'H2',
  h3: 'H3',
  blockquote: '❝',
};

const ALIGN_CYCLE: TextAlign[] = ['left', 'center', 'right', 'justify'];

export function KeyboardToolbar({
  formats,
  layoutMode,
  isKeyboardVisible,
  isRibbonOpen,
  readOnly,
  onCommand,
  onToggleRibbon,
  onOpenRibbonTab,
  onToggleLayout,
  onOpenAi,
  onOpenEnhance,
  onOpenFind,
  onDismissKeyboard,
  onFocusEditor,
}: KeyboardToolbarProps) {
  const insets = useSafeAreaInsets();
  const { colors, radii, shadows } = useAppTheme();

  const chevronRotate = useSharedValue(isRibbonOpen ? 180 : 0);
  useEffect(() => {
    chevronRotate.value = withSpring(isRibbonOpen ? 180 : 0, {
      damping: 18,
      stiffness: 220,
    });
  }, [isRibbonOpen, chevronRotate]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotate.value}deg` }],
  }));

  const selectedLen = formats.selectedText.trim().length;
  const hasSelection = selectedLen > 0;
  const inList = formats.list !== 'none';

  const cycleBlock = () => {
    const idx = BLOCK_CYCLE.indexOf(formats.blockType);
    const next = BLOCK_CYCLE[(idx + 1) % BLOCK_CYCLE.length];
    onCommand({ type: 'setBlock', block: next });
  };

  const cycleAlign = () => {
    const idx = ALIGN_CYCLE.indexOf(formats.align);
    const next = ALIGN_CYCLE[(idx + 1) % ALIGN_CYCLE.length];
    onCommand({ type: 'setAlign', align: next });
  };

  if (readOnly) {
    return (
      <View
        style={[
          styles.readOnlyBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 10),
          },
        ]}>
        <View style={styles.readOnlyLeft}>
          <Ionicons name="lock-closed-outline" size={15} color={colors.textSecondary} />
          <Text style={[styles.readOnlyText, { color: colors.textSecondary }]}>
            Shared as View Only
          </Text>
        </View>
        <View style={styles.readOnlyRight}>
          <Pressable
            onPress={onOpenFind}
            style={[
              styles.contextChip,
              { backgroundColor: colors.surfaceSecondary, borderRadius: radii.pill },
            ]}>
            <Ionicons name="search" size={14} color={colors.text} />
            <Text style={[styles.contextChipText, { color: colors.text }]}>Find</Text>
          </Pressable>
          <Pressable
            onPress={onToggleLayout}
            style={[
              styles.contextChip,
              { backgroundColor: colors.primarySoft, borderRadius: radii.pill },
            ]}>
            <Ionicons
              name={layoutMode === 'print' ? 'phone-portrait-outline' : 'document-text-outline'}
              size={14}
              color={colors.primaryText}
            />
            <Text style={[styles.contextChipText, { color: colors.primaryText }]}>
              {layoutMode === 'print' ? 'Reflow' : 'Print A4'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: isKeyboardVisible ? 4 : Math.max(insets.bottom, 6),
          shadowColor: colors.shadowColor,
        },
        shadows.md,
      ]}>
      {hasSelection ? (
        <Animated.View
          entering={FadeInDown.duration(150)}
          exiting={FadeOutDown.duration(120)}
          style={[
            styles.contextStrip,
            {
              backgroundColor: colors.primarySoft,
              borderBottomColor: colors.borderSubtle,
            },
          ]}>
          <View style={styles.contextBadgeRow}>
            <Ionicons name="text-outline" size={13} color={colors.primaryText} />
            <Text style={[styles.contextLabel, { color: colors.primaryText }]}>
              {selectedLen} {selectedLen === 1 ? 'char' : 'chars'} selected
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="always"
            contentContainerStyle={styles.contextChipsRow}>
            <Pressable
              onPress={onOpenAi}
              style={[styles.contextChip, { backgroundColor: colors.primary, borderRadius: radii.pill }]}>
              <Ionicons name="sparkles" size={12} color={colors.textOnPrimary} />
              <Text style={[styles.contextChipText, { color: colors.textOnPrimary }]}>
                AI Rewrite
              </Text>
            </Pressable>
            <Pressable
              onPress={() => onCommand({ type: 'setHighlightColor', color: '#FEF08A' })}
              style={[styles.contextChip, { backgroundColor: colors.surface, borderRadius: radii.pill }]}>
              <Ionicons name="color-wand-outline" size={12} color={colors.text} />
              <Text style={[styles.contextChipText, { color: colors.text }]}>Highlight</Text>
            </Pressable>
            <Pressable
              onPress={() => onCommand({ type: 'clearFormatting' })}
              style={[styles.contextChip, { backgroundColor: colors.surface, borderRadius: radii.pill }]}>
              <Text style={[styles.contextChipText, { color: colors.text }]}>Clear Format</Text>
            </Pressable>
          </ScrollView>
        </Animated.View>
      ) : inList || formats.inTable ? (
        <Animated.View
          entering={FadeInDown.duration(150)}
          exiting={FadeOutDown.duration(120)}
          style={[
            styles.contextStrip,
            {
              backgroundColor: colors.surfaceSecondary,
              borderBottomColor: colors.borderSubtle,
            },
          ]}>
          <View style={styles.contextBadgeRow}>
            <Ionicons
              name={formats.inTable ? 'grid-outline' : 'list-outline'}
              size={13}
              color={colors.primaryText}
            />
            <Text style={[styles.contextLabel, { color: colors.textSecondary }]}>
              {formats.inTable
                ? 'Table cell active'
                : formats.list === 'ordered'
                  ? 'Numbered list'
                  : formats.list === 'checklist'
                    ? 'Checklist'
                    : 'Bulleted list'}
            </Text>
          </View>
          <View style={styles.contextChipsRow}>
            {inList ? (
              <>
                <Pressable
                  onPress={() => onCommand({ type: 'outdent' })}
                  style={[styles.contextChip, { backgroundColor: colors.surface, borderRadius: radii.pill }]}>
                  <Ionicons name="chevron-back" size={12} color={colors.text} />
                  <Text style={[styles.contextChipText, { color: colors.text }]}>Outdent</Text>
                </Pressable>
                <Pressable
                  onPress={() => onCommand({ type: 'indent' })}
                  style={[styles.contextChip, { backgroundColor: colors.surface, borderRadius: radii.pill }]}>
                  <Text style={[styles.contextChipText, { color: colors.text }]}>Indent</Text>
                  <Ionicons name="chevron-forward" size={12} color={colors.text} />
                </Pressable>
              </>
            ) : (
              <Pressable
                onPress={() => onOpenRibbonTab('insert')}
                style={[styles.contextChip, { backgroundColor: colors.surface, borderRadius: radii.pill }]}>
                <Ionicons name="add" size={12} color={colors.primaryText} />
                <Text style={[styles.contextChipText, { color: colors.primaryText }]}>
                  Insert Tools
                </Text>
              </Pressable>
            )}
          </View>
        </Animated.View>
      ) : null}

      <View style={styles.toolbarRow}>
        <Pressable
          onPress={onToggleRibbon}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={isRibbonOpen ? 'Collapse formatting ribbon' : 'Expand formatting ribbon'}
          style={({ pressed }) => [
            styles.ribbonToggleBtn,
            {
              backgroundColor: isRibbonOpen ? colors.primary : colors.primarySoft,
              borderRadius: radii.md,
              opacity: pressed ? 0.8 : 1,
            },
          ]}>
          <Ionicons
            name="options-outline"
            size={17}
            color={isRibbonOpen ? colors.textOnPrimary : colors.primaryText}
          />
          <Animated.View style={chevronStyle}>
            <Ionicons
              name="chevron-up"
              size={14}
              color={isRibbonOpen ? colors.textOnPrimary : colors.primaryText}
            />
          </Animated.View>
        </Pressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          contentContainerStyle={styles.scrollStrip}>
          <ToolbarTextBtn
            label="B"
            bold
            active={formats.bold}
            accessibilityLabel="Bold"
            onPress={() => onCommand({ type: 'bold' })}
          />
          <ToolbarTextBtn
            label="I"
            italic
            active={formats.italic}
            accessibilityLabel="Italic"
            onPress={() => onCommand({ type: 'italic' })}
          />
          <ToolbarTextBtn
            label="U"
            underline
            active={formats.underline}
            accessibilityLabel="Underline"
            onPress={() => onCommand({ type: 'underline' })}
          />
          <ToolbarTextBtn
            label="S"
            strike
            active={formats.strikethrough}
            accessibilityLabel="Strikethrough"
            onPress={() => onCommand({ type: 'strikethrough' })}
          />

          <View style={[styles.vSep, { backgroundColor: colors.divider }]} />

          <Pressable
            onPress={cycleBlock}
            accessibilityRole="button"
            accessibilityLabel={`Paragraph style ${formats.blockType}. Tap to cycle.`}
            style={({ pressed }) => [
              styles.toolBtnWide,
              {
                backgroundColor:
                  formats.blockType !== 'p' ? colors.primarySoft : 'transparent',
                borderRadius: radii.sm,
                opacity: pressed ? 0.72 : 1,
              },
            ]}>
            <Text
              style={[
                styles.blockLabel,
                {
                  color:
                    formats.blockType !== 'p' ? colors.primaryText : colors.text,
                },
              ]}>
              {BLOCK_LABEL[formats.blockType]}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onOpenRibbonTab('home')}
            accessibilityRole="button"
            accessibilityLabel="Text color"
            style={({ pressed }) => [
              styles.toolBtn,
              { borderRadius: radii.sm, opacity: pressed ? 0.72 : 1 },
            ]}>
            <Text style={[styles.colorLetter, { color: colors.text }]}>A</Text>
            <View
              style={[
                styles.colorBar,
                {
                  backgroundColor:
                    formats.textColor && formats.textColor !== 'transparent'
                      ? formats.textColor
                      : colors.primary,
                },
              ]}
            />
          </Pressable>

          <ToolbarIconBtn
            icon="color-fill-outline"
            active={formats.highlightColor !== 'transparent'}
            accessibilityLabel="Highlight text"
            onPress={() =>
              onCommand({
                type: 'setHighlightColor',
                color:
                  formats.highlightColor !== 'transparent'
                    ? 'transparent'
                    : '#FEF08A',
              })
            }
          />

          <View style={[styles.vSep, { backgroundColor: colors.divider }]} />

          <ToolbarIconBtn
            icon="list"
            active={formats.list === 'bullet'}
            accessibilityLabel="Bulleted list"
            onPress={() => onCommand({ type: 'toggleBulletList' })}
          />
          <ToolbarIconBtn
            icon="list-circle-outline"
            active={formats.list === 'ordered'}
            accessibilityLabel="Numbered list"
            onPress={() => onCommand({ type: 'toggleOrderedList' })}
          />
          <ToolbarIconBtn
            icon="checkbox-outline"
            active={formats.list === 'checklist'}
            accessibilityLabel="Checklist"
            onPress={() => onCommand({ type: 'toggleChecklist' })}
          />

          <View style={[styles.vSep, { backgroundColor: colors.divider }]} />

          <Pressable
            onPress={cycleAlign}
            hitSlop={3}
            accessibilityRole="button"
            accessibilityState={{ selected: formats.align !== 'left' }}
            accessibilityLabel={`Alignment ${formats.align}. Tap to cycle.`}
            style={({ pressed }) => [
              styles.toolBtn,
              {
                backgroundColor: formats.align !== 'left' ? colors.primarySoft : 'transparent',
                borderRadius: radii.sm,
                opacity: pressed ? 0.7 : 1,
              },
            ]}>
            <AlignLinesIcon
              align={formats.align}
              color={formats.align !== 'left' ? colors.primaryText : colors.text}
              width={18}
            />
          </Pressable>
          <ToolbarIconBtn
            icon="return-down-back-outline"
            active={false}
            accessibilityLabel="Outdent"
            onPress={() => onCommand({ type: 'outdent' })}
          />
          <ToolbarIconBtn
            icon="return-down-forward-outline"
            active={false}
            accessibilityLabel="Indent"
            onPress={() => onCommand({ type: 'indent' })}
          />

          <View style={[styles.vSep, { backgroundColor: colors.divider }]} />

          <ToolbarIconBtn
            icon="add-circle-outline"
            active={false}
            accessibilityLabel="Insert table, callout, or divider"
            onPress={() => onOpenRibbonTab('insert')}
          />
          {onOpenEnhance ? (
            <ToolbarIconBtn
              icon="sparkles"
              active
              accessibilityLabel="AI Enhance document layout"
              onPress={onOpenEnhance}
            />
          ) : null}
          <ToolbarIconBtn
            icon="search-outline"
            active={false}
            accessibilityLabel="Find and replace"
            onPress={onOpenFind}
          />
        </ScrollView>

        <Pressable
          onPress={isKeyboardVisible ? onDismissKeyboard : onFocusEditor}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={isKeyboardVisible ? 'Hide keyboard' : 'Show keyboard'}
          style={({ pressed }) => [
            styles.kbdToggleBtn,
            {
              backgroundColor: colors.surfaceSecondary,
              borderRadius: radii.md,
              opacity: pressed ? 0.72 : 1,
            },
          ]}>
          <Ionicons
            name={isKeyboardVisible ? 'chevron-down' : 'keypad-outline'}
            size={18}
            color={colors.textSecondary}
          />
        </Pressable>
      </View>
    </View>
  );
}

function ToolbarTextBtn({
  label,
  active,
  bold,
  italic,
  underline,
  strike,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  active: boolean;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const { colors, radii } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      hitSlop={3}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.toolBtn,
        {
          backgroundColor: active ? colors.primarySoft : 'transparent',
          borderRadius: radii.sm,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <Text
        style={[
          styles.toolChar,
          {
            color: active ? colors.primaryText : colors.text,
            fontWeight: bold ? '800' : '600',
            fontStyle: italic ? 'italic' : 'normal',
            textDecorationLine: underline
              ? 'underline'
              : strike
                ? 'line-through'
                : 'none',
          },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

function ToolbarIconBtn({
  icon,
  active,
  accessibilityLabel,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  active: boolean;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const { colors, radii } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      hitSlop={3}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.toolBtn,
        {
          backgroundColor: active ? colors.primarySoft : 'transparent',
          borderRadius: radii.sm,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <Ionicons
        name={icon}
        size={19}
        color={active ? colors.primaryText : colors.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  contextStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  contextBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contextLabel: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  contextChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  contextChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  contextChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 4,
    gap: 6,
  },
  ribbonToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    height: 40,
    paddingHorizontal: 10,
  },
  scrollStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 2,
  },
  toolBtn: {
    width: 38,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolBtnWide: {
    minWidth: 38,
    height: 40,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolChar: {
    fontSize: 16,
  },
  blockLabel: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  colorLetter: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 16,
  },
  colorBar: {
    width: 16,
    height: 3,
    borderRadius: 2,
    marginTop: 2,
  },
  vSep: {
    width: 1,
    height: 22,
    marginHorizontal: 4,
  },
  kbdToggleBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readOnlyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  readOnlyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  readOnlyText: {
    fontSize: 13,
    fontWeight: '600',
  },
  readOnlyRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
