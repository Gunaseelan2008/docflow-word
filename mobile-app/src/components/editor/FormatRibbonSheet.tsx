import { Ionicons } from '@expo/vector-icons';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EditorCommand } from '@/components/editor/editorBridgeTypes';
import { useAppTheme } from '@/theme';
import {
  ActiveFormats,
  AiAction,
  BlockFormat,
  EditorStats,
  FontFamilyPreset,
  LayoutMode,
  PageMarginPreset,
  RibbonTabKey,
  TextAlign,
  ThemePreference,
} from '@/types/document';

interface FormatRibbonSheetProps {
  isOpen: boolean;
  activeTab: RibbonTabKey;
  snapIndex: number;
  formats: ActiveFormats;
  stats: EditorStats;
  layoutMode: LayoutMode;
  zoomScale: number;
  pageMargins: PageMarginPreset;
  onChangeTab: (tab: RibbonTabKey) => void;
  onChangeSnapIndex: (index: number) => void;
  onClose: () => void;
  onCommand: (cmd: EditorCommand) => void;
  onSetLayoutMode: (mode: LayoutMode) => void;
  onSetZoomScale: (scale: number) => void;
  onSetPageMargins: (margins: PageMarginPreset) => void;
  onOpenFind: () => void;
  onTriggerAi: (action?: AiAction) => void;
  onTriggerExport: (kind?: 'pdf' | 'docx') => void;
}

const RIBBON_TABS: { key: RibbonTabKey; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'home', label: 'Home', icon: 'text-outline' },
  { key: 'insert', label: 'Insert', icon: 'add-circle-outline' },
  { key: 'layout', label: 'Layout', icon: 'document-text-outline' },
  { key: 'review', label: 'Review', icon: 'sparkles-outline' },
];

const TEXT_COLORS = [
  { label: 'Auto', value: '#111827' },
  { label: 'Word Blue', value: '#185ABD' },
  { label: 'Crimson', value: '#DC2626' },
  { label: 'Emerald', value: '#16A34A' },
  { label: 'Amber', value: '#D97706' },
  { label: 'Violet', value: '#7C3AED' },
  { label: 'Teal', value: '#0F766E' },
  { label: 'Slate', value: '#4B5563' },
];

const HIGHLIGHT_COLORS = [
  { label: 'None', value: 'transparent' },
  { label: 'Yellow', value: '#FEF08A' },
  { label: 'Mint', value: '#BBF7D0' },
  { label: 'Sky', value: '#BAE6FD' },
  { label: 'Lavender', value: '#E9D5FF' },
  { label: 'Rose', value: '#FECDD3' },
];

const STYLE_CARDS: { block: BlockFormat; label: string; sampleSize: number; weight: '400' | '600' | '700' }[] = [
  { block: 'p', label: 'Normal', sampleSize: 14, weight: '400' },
  { block: 'h1', label: 'Heading 1', sampleSize: 18, weight: '700' },
  { block: 'h2', label: 'Heading 2', sampleSize: 16, weight: '700' },
  { block: 'h3', label: 'Heading 3', sampleSize: 14.5, weight: '600' },
  { block: 'blockquote', label: 'Quote', sampleSize: 14, weight: '600' },
];

export function FormatRibbonSheet({
  isOpen,
  activeTab,
  snapIndex,
  formats,
  stats,
  layoutMode,
  zoomScale,
  pageMargins,
  onChangeTab,
  onChangeSnapIndex,
  onClose,
  onCommand,
  onSetLayoutMode,
  onSetZoomScale,
  onSetPageMargins,
  onOpenFind,
  onTriggerAi,
  onTriggerExport,
}: FormatRibbonSheetProps) {
  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const { colors, radii, preference, setPreference } = useAppTheme();

  const [linkUrl, setLinkUrl] = useState('');
  const [linkLabel, setLinkLabel] = useState('');

  const snapPoints = useMemo(() => ['45%', '78%'], []);

  useEffect(() => {
    if (isOpen) {
      sheetRef.current?.snapToIndex(Math.max(0, Math.min(1, snapIndex)));
    } else {
      sheetRef.current?.close();
    }
  }, [isOpen, snapIndex]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.35}
        pressBehavior="close"
      />
    ),
    []
  );

  const handleSheetChange = useCallback(
    (index: number) => {
      if (index === -1) {
        onClose();
      } else {
        onChangeSnapIndex(index);
      }
    },
    [onChangeSnapIndex, onClose]
  );

  const handleInsertLink = () => {
    const url = linkUrl.trim();
    if (!url) return;
    const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    onCommand({ type: 'insertLink', url: normalized, label: linkLabel.trim() || undefined });
    setLinkUrl('');
    setLinkLabel('');
    onClose();
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={isOpen ? snapIndex : -1}
      snapPoints={snapPoints}
      enablePanDownToClose
      enableDynamicSizing={false}
      backdropComponent={renderBackdrop}
      onChange={handleSheetChange}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 42 }}
      backgroundStyle={{
        backgroundColor: colors.modalSurface,
        borderTopLeftRadius: radii.xl,
        borderTopRightRadius: radii.xl,
      }}>
      <View style={[styles.tabBar, { borderBottomColor: colors.divider }]}>
        {RIBBON_TABS.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onChangeTab(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: active ? colors.primarySoft : 'transparent',
                  borderRadius: radii.pill,
                },
              ]}>
              <Ionicons
                name={tab.icon}
                size={15}
                color={active ? colors.primaryText : colors.textSecondary}
              />
              <Text
                style={[
                  styles.tabText,
                  { color: active ? colors.primaryText : colors.textSecondary },
                ]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={onClose}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Close ribbon"
          style={styles.closeBtn}>
          <Ionicons name="close" size={20} color={colors.textSecondary} />
        </Pressable>
      </View>

      <BottomSheetScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {activeTab === 'home' ? (
          <View style={styles.sectionStack}>
            <SectionLabel title="PARAGRAPH STYLE" />
            <View style={styles.stylesRow}>
              {STYLE_CARDS.map((card) => {
                const selected = formats.blockType === card.block;
                return (
                  <Pressable
                    key={card.block}
                    onPress={() => onCommand({ type: 'setBlock', block: card.block })}
                    style={[
                      styles.styleCard,
                      {
                        backgroundColor: selected ? colors.primarySoft : colors.surfaceSecondary,
                        borderColor: selected ? colors.primary : colors.border,
                        borderRadius: radii.md,
                      },
                    ]}>
                    <Text
                      style={{
                        fontSize: card.sampleSize,
                        fontWeight: card.weight,
                        color: selected ? colors.primaryText : colors.text,
                      }}>
                      Aa
                    </Text>
                    <Text
                      style={[
                        styles.styleCardLabel,
                        { color: selected ? colors.primaryText : colors.textSecondary },
                      ]}
                      numberOfLines={1}>
                      {card.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <SectionLabel title="CHARACTER FORMATTING" />
            <View style={styles.chipRow}>
              <RibbonToggleChip
                label="Bold"
                active={formats.bold}
                onPress={() => onCommand({ type: 'bold' })}
              />
              <RibbonToggleChip
                label="Italic"
                active={formats.italic}
                onPress={() => onCommand({ type: 'italic' })}
              />
              <RibbonToggleChip
                label="Underline"
                active={formats.underline}
                onPress={() => onCommand({ type: 'underline' })}
              />
              <RibbonToggleChip
                label="Strike"
                active={formats.strikethrough}
                onPress={() => onCommand({ type: 'strikethrough' })}
              />
              <RibbonToggleChip
                label="Sub (X₂)"
                active={formats.subscript}
                onPress={() => onCommand({ type: 'subscript' })}
              />
              <RibbonToggleChip
                label="Sup (X²)"
                active={formats.superscript}
                onPress={() => onCommand({ type: 'superscript' })}
              />
              <RibbonToggleChip
                label="Code"
                active={formats.code}
                onPress={() => onCommand({ type: 'code' })}
              />
              <RibbonToggleChip
                label="Clear"
                active={false}
                onPress={() => onCommand({ type: 'clearFormatting' })}
              />
            </View>

            <SectionLabel title="TYPOGRAPHY" />
            <View style={styles.typographyRow}>
              <View style={styles.fontChipsWrap}>
                {(['sans', 'serif', 'mono'] as FontFamilyPreset[]).map((fontKey) => {
                  const active = formats.fontFamily === fontKey;
                  return (
                    <Pressable
                      key={fontKey}
                      onPress={() => onCommand({ type: 'setFontFamily', fontFamily: fontKey })}
                      style={[
                        styles.chipBtn,
                        {
                          backgroundColor: active ? colors.primarySoft : colors.surfaceSecondary,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: radii.md,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.chipText,
                          { color: active ? colors.primaryText : colors.text },
                        ]}>
                        {fontKey === 'sans' ? 'Sans' : fontKey === 'serif' ? 'Serif' : 'Mono'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View
                style={[
                  styles.stepper,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}>
                <Pressable
                  onPress={() =>
                    onCommand({
                      type: 'setFontSize',
                      fontSize: Math.max(12, formats.fontSize - 1),
                    })
                  }
                  style={styles.stepperBtn}>
                  <Ionicons name="remove" size={16} color={colors.text} />
                </Pressable>
                <Text style={[styles.stepperValue, { color: colors.text }]}>
                  {formats.fontSize}px
                </Text>
                <Pressable
                  onPress={() =>
                    onCommand({
                      type: 'setFontSize',
                      fontSize: Math.min(28, formats.fontSize + 1),
                    })
                  }
                  style={styles.stepperBtn}>
                  <Ionicons name="add" size={16} color={colors.text} />
                </Pressable>
              </View>
            </View>

            <SectionLabel title="TEXT COLOR" />
            <View style={styles.swatchRow}>
              {TEXT_COLORS.map((swatch) => {
                const selected =
                  formats.textColor.toLowerCase() === swatch.value.toLowerCase();
                return (
                  <Pressable
                    key={swatch.value}
                    onPress={() => onCommand({ type: 'setTextColor', color: swatch.value })}
                    accessibilityRole="button"
                    accessibilityLabel={`Text color ${swatch.label}`}
                    style={[
                      styles.swatchRing,
                      {
                        borderColor: selected ? colors.primary : colors.border,
                        borderWidth: selected ? 2 : 1,
                      },
                    ]}>
                    <View style={[styles.swatchDot, { backgroundColor: swatch.value }]} />
                  </Pressable>
                );
              })}
            </View>

            <SectionLabel title="HIGHLIGHT" />
            <View style={styles.swatchRow}>
              {HIGHLIGHT_COLORS.map((swatch) => {
                const selected =
                  formats.highlightColor.toLowerCase() === swatch.value.toLowerCase();
                return (
                  <Pressable
                    key={swatch.value}
                    onPress={() =>
                      onCommand({ type: 'setHighlightColor', color: swatch.value })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Highlight ${swatch.label}`}
                    style={[
                      styles.highlightSwatch,
                      {
                        backgroundColor:
                          swatch.value === 'transparent'
                            ? colors.surfaceSecondary
                            : swatch.value,
                        borderColor: selected ? colors.primary : colors.border,
                        borderWidth: selected ? 2 : 1,
                        borderRadius: radii.sm,
                      },
                    ]}>
                    {swatch.value === 'transparent' ? (
                      <Ionicons name="ban-outline" size={15} color={colors.textSecondary} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            <SectionLabel title="ALIGNMENT & LINE SPACING" />
            <View style={styles.chipRow}>
              {(['left', 'center', 'right', 'justify'] as TextAlign[]).map((alignKey) => (
                <RibbonToggleChip
                  key={alignKey}
                  label={alignKey[0].toUpperCase() + alignKey.slice(1)}
                  active={formats.align === alignKey}
                  onPress={() => onCommand({ type: 'setAlign', align: alignKey })}
                />
              ))}
            </View>
            <View style={styles.chipRow}>
              {[1.15, 1.5, 2.0].map((spacing) => (
                <RibbonToggleChip
                  key={spacing}
                  label={`${spacing}× Space`}
                  active={Math.abs(formats.lineSpacing - spacing) < 0.05}
                  onPress={() => onCommand({ type: 'setLineSpacing', lineSpacing: spacing })}
                />
              ))}
            </View>

            <SectionLabel title="LISTS & INDENTATION" />
            <View style={styles.chipRow}>
              <RibbonToggleChip
                label="Bullets"
                active={formats.list === 'bullet'}
                onPress={() => onCommand({ type: 'toggleBulletList' })}
              />
              <RibbonToggleChip
                label="Numbered"
                active={formats.list === 'ordered'}
                onPress={() => onCommand({ type: 'toggleOrderedList' })}
              />
              <RibbonToggleChip
                label="Checklist"
                active={formats.list === 'checklist'}
                onPress={() => onCommand({ type: 'toggleChecklist' })}
              />
              <RibbonToggleChip
                label="Outdent"
                active={false}
                onPress={() => onCommand({ type: 'outdent' })}
              />
              <RibbonToggleChip
                label="Indent"
                active={false}
                onPress={() => onCommand({ type: 'indent' })}
              />
            </View>
          </View>
        ) : null}

        {activeTab === 'insert' ? (
          <View style={styles.sectionStack}>
            <SectionLabel title="QUICK INSERT ELEMENTS" />
            <View style={styles.insertGrid}>
              <InsertTile
                icon="grid-outline"
                label="Table 3×3"
                onPress={() => {
                  onCommand({ type: 'insertTable', rows: 3, cols: 3 });
                  onClose();
                }}
              />
              <InsertTile
                icon="apps-outline"
                label="Table 2×2"
                onPress={() => {
                  onCommand({ type: 'insertTable', rows: 2, cols: 2 });
                  onClose();
                }}
              />
              <InsertTile
                icon="checkbox-outline"
                label="Checklist"
                onPress={() => {
                  onCommand({ type: 'toggleChecklist' });
                  onClose();
                }}
              />
              <InsertTile
                icon="information-circle-outline"
                label="Info Callout"
                onPress={() => {
                  onCommand({ type: 'insertCallout', tone: 'info' });
                  onClose();
                }}
              />
              <InsertTile
                icon="bulb-outline"
                label="Tip Box"
                onPress={() => {
                  onCommand({ type: 'insertCallout', tone: 'tip' });
                  onClose();
                }}
              />
              <InsertTile
                icon="remove-outline"
                label="Divider"
                onPress={() => {
                  onCommand({ type: 'insertDivider' });
                  onClose();
                }}
              />
              <InsertTile
                icon="documents-outline"
                label="Page Break"
                onPress={() => {
                  onCommand({ type: 'insertPageBreak' });
                  onClose();
                }}
              />
              <InsertTile
                icon="calendar-outline"
                label="Today's Date"
                onPress={() => {
                  onCommand({ type: 'insertDate' });
                  onClose();
                }}
              />
            </View>

            <SectionLabel title="HYPERLINK" />
            <View
              style={[
                styles.linkCard,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                  borderRadius: radii.lg,
                },
              ]}>
              <TextInput
                value={linkUrl}
                onChangeText={setLinkUrl}
                placeholder="https://example.com"
                placeholderTextColor={colors.searchPlaceholder}
                autoCapitalize="none"
                keyboardType="url"
                style={[
                  styles.linkInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radii.sm,
                  },
                ]}
              />
              <TextInput
                value={linkLabel}
                onChangeText={setLinkLabel}
                placeholder="Link text (optional)"
                placeholderTextColor={colors.searchPlaceholder}
                style={[
                  styles.linkInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radii.sm,
                  },
                ]}
              />
              <Pressable
                onPress={handleInsertLink}
                disabled={!linkUrl.trim()}
                style={[
                  styles.linkSubmitBtn,
                  {
                    backgroundColor: colors.primary,
                    borderRadius: radii.md,
                    opacity: linkUrl.trim() ? 1 : 0.45,
                  },
                ]}>
                <Ionicons name="link" size={16} color={colors.textOnPrimary} />
                <Text style={[styles.linkSubmitText, { color: colors.textOnPrimary }]}>
                  Insert Link
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {activeTab === 'layout' ? (
          <View style={styles.sectionStack}>
            <SectionLabel title="DOCUMENT VIEW MODE" />
            <View style={styles.layoutCardsRow}>
              <Pressable
                onPress={() => onSetLayoutMode('reflow')}
                style={[
                  styles.layoutCard,
                  {
                    backgroundColor:
                      layoutMode === 'reflow' ? colors.primarySoft : colors.surfaceSecondary,
                    borderColor: layoutMode === 'reflow' ? colors.primary : colors.border,
                    borderRadius: radii.lg,
                  },
                ]}>
                <Ionicons
                  name="phone-portrait-outline"
                  size={24}
                  color={layoutMode === 'reflow' ? colors.primaryText : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.layoutCardTitle,
                    { color: layoutMode === 'reflow' ? colors.primaryText : colors.text },
                  ]}>
                  Mobile Reflow
                </Text>
                <Text style={[styles.layoutCardSub, { color: colors.textSecondary }]}>
                  Fits screen width, adapts to Dark Mode
                </Text>
              </Pressable>

              <Pressable
                onPress={() => onSetLayoutMode('print')}
                style={[
                  styles.layoutCard,
                  {
                    backgroundColor:
                      layoutMode === 'print' ? colors.primarySoft : colors.surfaceSecondary,
                    borderColor: layoutMode === 'print' ? colors.primary : colors.border,
                    borderRadius: radii.lg,
                  },
                ]}>
                <Ionicons
                  name="document-text-outline"
                  size={24}
                  color={layoutMode === 'print' ? colors.primaryText : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.layoutCardTitle,
                    { color: layoutMode === 'print' ? colors.primaryText : colors.text },
                  ]}>
                  Print Layout (A4)
                </Text>
                <Text style={[styles.layoutCardSub, { color: colors.textSecondary }]}>
                  True paper proportions &amp; page breaks
                </Text>
              </Pressable>
            </View>

            {layoutMode === 'print' ? (
              <>
                <SectionLabel title="PRINT ZOOM" />
                <View style={styles.chipRow}>
                  {[0.75, 1, 1.25, 1.5].map((scale) => (
                    <RibbonToggleChip
                      key={scale}
                      label={`${Math.round(scale * 100)}%`}
                      active={Math.abs(zoomScale - scale) < 0.04}
                      onPress={() => onSetZoomScale(scale)}
                    />
                  ))}
                </View>
              </>
            ) : null}

            <SectionLabel title="PAGE MARGINS" />
            <View style={styles.chipRow}>
              {(['narrow', 'moderate', 'normal', 'wide'] as PageMarginPreset[]).map((preset) => (
                <RibbonToggleChip
                  key={preset}
                  label={preset[0].toUpperCase() + preset.slice(1)}
                  active={pageMargins === preset}
                  onPress={() => onSetPageMargins(preset)}
                />
              ))}
            </View>

            <SectionLabel title="THEME APPEARANCE" />
            <View style={styles.chipRow}>
              {(['light', 'dark', 'system'] as ThemePreference[]).map((pref) => (
                <RibbonToggleChip
                  key={pref}
                  label={pref[0].toUpperCase() + pref.slice(1)}
                  active={preference === pref}
                  onPress={() => setPreference(pref)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {activeTab === 'review' ? (
          <View style={styles.sectionStack}>
            <SectionLabel title="DOCUMENT STATISTICS" />
            <View style={styles.statsGrid}>
              <StatTile label="Words" value={String(stats.wordCount)} />
              <StatTile label="Characters" value={String(stats.charCount)} />
              <StatTile label="Paragraphs" value={String(stats.paragraphCount)} />
              <StatTile label="Read Time" value={`${stats.readingMinutes}m`} />
            </View>

            <SectionLabel title="PROOFING & AI" />
            <View style={styles.chipRow}>
              <RibbonActionButton
                icon="search-outline"
                label="Find & Replace"
                onPress={() => {
                  onClose();
                  onOpenFind();
                }}
              />
              <RibbonActionButton
                icon="sparkles-outline"
                label="AI Rewrite"
                accent
                onPress={() => {
                  onClose();
                  onTriggerAi('rewrite');
                }}
              />
              <RibbonActionButton
                icon="checkmark-done-outline"
                label="Fix Grammar"
                accent
                onPress={() => {
                  onClose();
                  onTriggerAi('grammar');
                }}
              />
              <RibbonActionButton
                icon="list-outline"
                label="Summarize"
                accent
                onPress={() => {
                  onClose();
                  onTriggerAi('summarize');
                }}
              />
            </View>

            <SectionLabel title="EXPORT & SHARE" />
            <View style={styles.chipRow}>
              <RibbonActionButton
                icon="document-attach-outline"
                label="Export PDF"
                onPress={() => {
                  onClose();
                  onTriggerExport('pdf');
                }}
              />
              <RibbonActionButton
                icon="document-outline"
                label="Export .docx"
                onPress={() => {
                  onClose();
                  onTriggerExport('docx');
                }}
              />
            </View>
          </View>
        ) : null}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

function SectionLabel({ title }: { title: string }) {
  const { colors } = useAppTheme();
  return <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>{title}</Text>;
}

function RibbonToggleChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { colors, radii } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.chipBtn,
        {
          backgroundColor: active ? colors.primarySoft : colors.surfaceSecondary,
          borderColor: active ? colors.primary : colors.border,
          borderRadius: radii.md,
          opacity: pressed ? 0.75 : 1,
        },
      ]}>
      <Text style={[styles.chipText, { color: active ? colors.primaryText : colors.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

function InsertTile({
  icon,
  label,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
}) {
  const { colors, radii } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.insertTile,
        {
          backgroundColor: pressed ? colors.surfacePressed : colors.surfaceSecondary,
          borderColor: colors.border,
          borderRadius: radii.md,
        },
      ]}>
      <Ionicons name={icon} size={22} color={colors.primaryText} />
      <Text style={[styles.insertTileText, { color: colors.text }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  const { colors, radii } = useAppTheme();
  return (
    <View
      style={[
        styles.statTile,
        {
          backgroundColor: colors.surfaceSecondary,
          borderColor: colors.border,
          borderRadius: radii.md,
        },
      ]}>
      <Text style={[styles.statValue, { color: colors.primaryText }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

function RibbonActionButton({
  icon,
  label,
  accent = false,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  accent?: boolean;
  onPress: () => void;
}) {
  const { colors, radii } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionBtn,
        {
          backgroundColor: accent ? colors.primarySoft : colors.surfaceSecondary,
          borderColor: accent ? colors.primary : colors.border,
          borderRadius: radii.md,
          opacity: pressed ? 0.78 : 1,
        },
      ]}>
      <Ionicons name={icon} size={16} color={accent ? colors.primaryText : colors.text} />
      <Text style={[styles.chipText, { color: accent ? colors.primaryText : colors.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 10,
    gap: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
  },
  closeBtn: {
    marginLeft: 'auto',
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  sectionStack: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginTop: 4,
  },
  stylesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  styleCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderWidth: 1,
    gap: 3,
  },
  styleCardLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  typographyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fontChipsWrap: {
    flexDirection: 'row',
    gap: 6,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 4,
    height: 38,
    gap: 6,
  },
  stepperBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontSize: 13,
    fontWeight: '700',
    minWidth: 36,
    textAlign: 'center',
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatchRing: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  highlightSwatch: {
    width: 36,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insertGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  insertTile: {
    width: '23%',
    minWidth: 74,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderWidth: 1,
    gap: 6,
  },
  insertTileText: {
    fontSize: 11.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  linkCard: {
    padding: 12,
    borderWidth: 1,
    gap: 8,
  },
  linkInput: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13.5,
  },
  linkSubmitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  linkSubmitText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  layoutCardsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  layoutCard: {
    flex: 1,
    padding: 14,
    borderWidth: 1.5,
    gap: 6,
  },
  layoutCardTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  layoutCardSub: {
    fontSize: 12,
    lineHeight: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    gap: 2,
  },
  statValue: {
    fontSize: 17,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
  },
});
