import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { EditorCommand } from '@/components/editor/editorBridgeTypes';
import {
  ALL_FONTS,
  BULLET_STYLE_OPTIONS,
  NUMBERING_STYLE_OPTIONS,
  THEME_FONTS,
  WORD_FONT_SIZES,
  WORD_HIGHLIGHT_COLORS,
  WORD_LINE_SPACINGS,
  WORD_STANDARD_COLORS,
  WORD_STYLE_PRESETS,
  WORD_SYMBOLS,
  WORD_THEME_COLORS,
} from '@/constants/wordFonts';
import { useAppTheme } from '@/theme';
import {
  ActiveFormats,
  AiAction,
  EditorStats,
  PageMarginPreset,
  PageOrientation,
  PageSizePreset,
  SpecialIndent,
  TextAlign,
} from '@/types/document';

export type RibbonPopoverKey =
  | 'fontFamily'
  | 'fontSize'
  | 'highlightColor'
  | 'fontColor'
  | 'moreFormatting'
  | 'styles'
  | 'bullets'
  | 'numbering'
  | 'alignment'
  | 'paragraph'
  | 'file'
  | 'table'
  | 'shapes'
  | 'link'
  | 'symbols'
  | 'comment'
  | 'wordCount'
  | 'tellMe'
  | 'margins'
  | 'orientation'
  | 'pageSize'
  | 'columns';

export interface ActiveRibbonPopover {
  key: RibbonPopoverKey;
  anchorX: number;
  anchorY: number;
}

interface RibbonPopoversProps {
  popover: ActiveRibbonPopover | null;
  formats: ActiveFormats;
  stats: EditorStats;
  pageMargins: PageMarginPreset;
  pageOrientation: PageOrientation;
  pageSize: PageSizePreset;
  pageColumns: 1 | 2 | 3;
  readOnly: boolean;
  onClose: () => void;
  onCommand: (cmd: EditorCommand) => void;
  onSetPageMargins: (m: PageMarginPreset) => void;
  onSetPageOrientation: (o: PageOrientation) => void;
  onSetPageSize: (s: PageSizePreset) => void;
  onSetPageColumns: (c: 1 | 2 | 3) => void;
  onOpenFind: () => void;
  onTriggerAi: (action?: AiAction) => void;
  onFileAction: (
    action: 'new' | 'save' | 'copy' | 'pdf' | 'docx' | 'print' | 'settings' | 'close'
  ) => void;
}

const POPOVER_WIDTH: Partial<Record<RibbonPopoverKey, number>> = {
  fontFamily: 256,
  fontSize: 154,
  highlightColor: 248,
  fontColor: 256,
  moreFormatting: 248,
  styles: 236,
  bullets: 220,
  numbering: 236,
  alignment: 212,
  paragraph: 274,
  file: 240,
  table: 238,
  shapes: 232,
  link: 266,
  symbols: 252,
  comment: 266,
  wordCount: 246,
  tellMe: 280,
  margins: 214,
  orientation: 196,
  pageSize: 196,
  columns: 186,
};

export function RibbonPopovers({
  popover,
  formats,
  stats,
  pageMargins,
  pageOrientation,
  pageSize,
  pageColumns,
  readOnly,
  onClose,
  onCommand,
  onSetPageMargins,
  onSetPageOrientation,
  onSetPageSize,
  onSetPageColumns,
  onOpenFind,
  onTriggerAi,
  onFileAction,
}: RibbonPopoversProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { colors, isDark } = useAppTheme();

  const [showSpecialIndent, setShowSpecialIndent] = useState(false);
  const [showLineSpacingMenu, setShowLineSpacingMenu] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkLabel, setLinkLabel] = useState('');
  const [commentText, setCommentText] = useState('');
  const [tellMeQuery, setTellMeQuery] = useState('');

  const tellMeItems = useMemo(
    () => [
      { id: 'bold', label: 'Bold', icon: 'text-outline' as const, run: () => onCommand({ type: 'bold' }) },
      { id: 'italic', label: 'Italic', icon: 'text-outline' as const, run: () => onCommand({ type: 'italic' }) },
      { id: 'underline', label: 'Underline', icon: 'text-outline' as const, run: () => onCommand({ type: 'underline' }) },
      { id: 'find', label: 'Find & Replace', icon: 'search-outline' as const, run: () => onOpenFind() },
      { id: 'table', label: 'Insert Table 3×3', icon: 'grid-outline' as const, run: () => onCommand({ type: 'insertTable', rows: 3, cols: 3 }) },
      { id: 'pageBreak', label: 'Insert Page Break', icon: 'document-outline' as const, run: () => onCommand({ type: 'insertPageBreak' }) },
      { id: 'rewrite', label: 'AI Rewrite Selection', icon: 'sparkles-outline' as const, run: () => onTriggerAi('rewrite') },
      { id: 'grammar', label: 'AI Spelling & Grammar', icon: 'checkmark-done-outline' as const, run: () => onTriggerAi('grammar') },
      { id: 'summarize', label: 'AI Summarize Document', icon: 'list-outline' as const, run: () => onTriggerAi('summarize') },
      { id: 'pdf', label: 'Export as PDF', icon: 'document-attach-outline' as const, run: () => onFileAction('pdf') },
      { id: 'docx', label: 'Export as Word (.docx)', icon: 'share-outline' as const, run: () => onFileAction('docx') },
      { id: 'print', label: 'Print Document', icon: 'print-outline' as const, run: () => onFileAction('print') },
    ],
    [onCommand, onFileAction, onOpenFind, onTriggerAi]
  );

  if (!popover) return null;

  const cardWidth = Math.min(POPOVER_WIDTH[popover.key] ?? 240, screenWidth - 16);
  const clampedLeft = Math.max(
    8,
    Math.min(popover.anchorX, screenWidth - cardWidth - 8)
  );
  const maxCardHeight = Math.max(180, screenHeight - popover.anchorY - 24);
  const clampedTop = Math.max(40, Math.min(popover.anchorY, screenHeight - 160));

  const cardBg = isDark ? '#1F242D' : '#FFFFFF';
  const activeTileBg = isDark ? '#2D3748' : '#E5E7EB';
  const subtleBorder = isDark ? '#374151' : '#D1D5DB';

  const runAndClose = (fn: () => void) => {
    fn();
    onClose();
  };

  return (
    <View style={styles.overlayRoot} pointerEvents="box-none">
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          setShowSpecialIndent(false);
          setShowLineSpacingMenu(false);
          onClose();
        }}
      />

      <View
        style={[
          styles.card,
          {
            top: clampedTop,
            left: clampedLeft,
            width: cardWidth,
            maxHeight: Math.min(430, maxCardHeight),
            backgroundColor: cardBg,
            borderColor: subtleBorder,
          },
        ]}>
        {/* 1. FONT FAMILY (Screenshot 1) */}
        {popover.key === 'fontFamily' ? (
          <ScrollView showsVerticalScrollIndicator keyboardShouldPersistTaps="always">
            <View style={[styles.sectionBanner, { backgroundColor: isDark ? '#29303B' : '#F3F4F6' }]}>
              <Text style={[styles.sectionBannerText, { color: colors.textSecondary }]}>
                Theme Fonts
              </Text>
            </View>
            {THEME_FONTS.map((font) => {
              const selected =
                formats.fontName.toLowerCase() === font.name.toLowerCase() &&
                font.role === '(Body)';
              return (
                <Pressable
                  key={font.id}
                  disabled={readOnly}
                  onPress={() =>
                    runAndClose(() =>
                      onCommand({
                        type: 'setFontName',
                        fontName: font.name,
                        cssStack: font.cssStack,
                      })
                    )
                  }
                  style={[
                    styles.fontRow,
                    selected ? { backgroundColor: activeTileBg } : null,
                  ]}>
                  <Text
                    style={[
                      styles.fontRowName,
                      { color: colors.text, fontFamily: font.rnFontFamily },
                    ]}
                    numberOfLines={1}>
                    {font.name}
                  </Text>
                  {font.role ? (
                    <Text style={[styles.fontRowRole, { color: colors.textSecondary }]}>
                      {font.role}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}

            <View style={[styles.sectionBanner, { backgroundColor: isDark ? '#29303B' : '#F3F4F6' }]}>
              <Text style={[styles.sectionBannerText, { color: colors.textSecondary }]}>
                All Fonts
              </Text>
            </View>
            {ALL_FONTS.map((font) => {
              const selected =
                formats.fontName.toLowerCase() === font.name.toLowerCase();
              return (
                <Pressable
                  key={font.id}
                  disabled={readOnly}
                  onPress={() =>
                    runAndClose(() =>
                      onCommand({
                        type: 'setFontName',
                        fontName: font.name,
                        cssStack: font.cssStack,
                      })
                    )
                  }
                  style={[
                    styles.fontRow,
                    selected ? { backgroundColor: activeTileBg } : null,
                  ]}>
                  <Text
                    style={[
                      styles.fontRowName,
                      {
                        color: colors.text,
                        fontFamily: font.rnFontFamily,
                        fontWeight: font.name === 'ADLaM Display' || font.name === 'Impact' ? '800' : '400',
                      },
                    ]}
                    numberOfLines={1}>
                    {font.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {/* 2. FONT SIZE */}
        {popover.key === 'fontSize' ? (
          <View style={{ maxHeight: 360 }}>
            <View style={[styles.sizeStepRow, { borderBottomColor: subtleBorder }]}>
              <Pressable
                disabled={readOnly}
                onPress={() => onCommand({ type: 'stepFontSize', delta: 2 })}
                style={[styles.stepBtn, { backgroundColor: colors.surfaceSecondary }]}>
                <Text style={[styles.stepBtnText, { color: colors.text }]}>A▲</Text>
              </Pressable>
              <Pressable
                disabled={readOnly}
                onPress={() => onCommand({ type: 'stepFontSize', delta: -2 })}
                style={[styles.stepBtn, { backgroundColor: colors.surfaceSecondary }]}>
                <Text style={[styles.stepBtnText, { color: colors.text }]}>A▼</Text>
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator keyboardShouldPersistTaps="always">
              {WORD_FONT_SIZES.map((sz) => {
                const selected = formats.fontSize === sz;
                return (
                  <Pressable
                    key={sz}
                    disabled={readOnly}
                    onPress={() =>
                      runAndClose(() => onCommand({ type: 'setFontSize', fontSize: sz }))
                    }
                    style={[
                      styles.listOptionRow,
                      selected ? { backgroundColor: activeTileBg } : null,
                    ]}>
                    <Text
                      style={[
                        styles.listOptionText,
                        { color: colors.text, fontWeight: selected ? '700' : '400' },
                      ]}>
                      {sz}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {/* 3. HIGHLIGHT COLOR */}
        {popover.key === 'highlightColor' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Highlight</Text>
            <View style={styles.swatchGrid}>
              {WORD_HIGHLIGHT_COLORS.map((item) => {
                const selected =
                  formats.highlightColor.toLowerCase() === item.value.toLowerCase();
                return (
                  <Pressable
                    key={item.value}
                    disabled={readOnly}
                    onPress={() =>
                      runAndClose(() =>
                        onCommand({ type: 'setHighlightColor', color: item.value })
                      )
                    }
                    style={[
                      styles.hlTile,
                      {
                        backgroundColor:
                          item.value === 'transparent' ? colors.surfaceSecondary : item.value,
                        borderColor: selected ? '#185ABD' : subtleBorder,
                        borderWidth: selected ? 2.5 : 1,
                      },
                    ]}>
                    {item.value === 'transparent' ? (
                      <Ionicons name="ban-outline" size={14} color={colors.textSecondary} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
            <Pressable
              disabled={readOnly}
              onPress={() =>
                runAndClose(() =>
                  onCommand({ type: 'setHighlightColor', color: 'transparent' })
                )
              }
              style={[styles.menuRowBtn, { marginTop: 6, borderTopColor: subtleBorder, borderTopWidth: StyleSheet.hairlineWidth }]}>
              <Ionicons name="ban-outline" size={16} color={colors.textSecondary} />
              <Text style={[styles.menuRowText, { color: colors.text }]}>No Color</Text>
            </Pressable>
          </View>
        ) : null}

        {/* 4. FONT COLOR */}
        {popover.key === 'fontColor' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Font Color</Text>
            <Pressable
              disabled={readOnly}
              onPress={() =>
                runAndClose(() => onCommand({ type: 'setTextColor', color: '#111827' }))
              }
              style={[styles.menuRowBtn, { borderBottomColor: subtleBorder, borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 8 }]}>
              <View style={[styles.colorMiniBox, { backgroundColor: '#111827' }]} />
              <Text style={[styles.menuRowText, { color: colors.text }]}>Automatic</Text>
            </Pressable>
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Theme Colors</Text>
            <View style={{ gap: 3, marginBottom: 8 }}>
              {WORD_THEME_COLORS.map((row, rIdx) => (
                <View key={rIdx} style={styles.colorMatrixRow}>
                  {row.map((hex) => (
                    <Pressable
                      key={`${rIdx}-${hex}`}
                      disabled={readOnly}
                      onPress={() =>
                        runAndClose(() => onCommand({ type: 'setTextColor', color: hex }))
                      }
                      style={[
                        styles.colorCell,
                        {
                          backgroundColor: hex,
                          borderColor:
                            formats.textColor.toUpperCase() === hex.toUpperCase()
                              ? '#185ABD'
                              : subtleBorder,
                          borderWidth:
                            formats.textColor.toUpperCase() === hex.toUpperCase() ? 2 : 0.5,
                        },
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Standard Colors</Text>
            <View style={styles.colorMatrixRow}>
              {WORD_STANDARD_COLORS.map((hex) => (
                <Pressable
                  key={`std-${hex}`}
                  disabled={readOnly}
                  onPress={() =>
                    runAndClose(() => onCommand({ type: 'setTextColor', color: hex }))
                  }
                  style={[
                    styles.colorCell,
                    {
                      backgroundColor: hex,
                      borderColor:
                        formats.textColor.toUpperCase() === hex.toUpperCase()
                          ? '#185ABD'
                          : subtleBorder,
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        ) : null}

        {/* 5. MORE FORMATTING */}
        {popover.key === 'moreFormatting' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>More Formatting</Text>
            <Pressable
              disabled={readOnly}
              onPress={() => runAndClose(() => onCommand({ type: 'strikethrough' }))}
              style={[styles.menuRowBtn, formats.strikethrough ? { backgroundColor: activeTileBg } : null]}>
              <Text style={[styles.fmtIconText, { textDecorationLine: 'line-through', color: colors.text }]}>
                ab
              </Text>
              <Text style={[styles.menuRowText, { color: colors.text }]}>Strikethrough</Text>
            </Pressable>
            <Pressable
              disabled={readOnly}
              onPress={() => runAndClose(() => onCommand({ type: 'subscript' }))}
              style={[styles.menuRowBtn, formats.subscript ? { backgroundColor: activeTileBg } : null]}>
              <Text style={[styles.fmtIconText, { color: colors.text }]}>
                X<Text style={styles.subSmall}>2</Text>
              </Text>
              <Text style={[styles.menuRowText, { color: colors.text }]}>Subscript</Text>
            </Pressable>
            <Pressable
              disabled={readOnly}
              onPress={() => runAndClose(() => onCommand({ type: 'superscript' }))}
              style={[styles.menuRowBtn, formats.superscript ? { backgroundColor: activeTileBg } : null]}>
              <Text style={[styles.fmtIconText, { color: colors.text }]}>
                X<Text style={styles.subSmall}>²</Text>
              </Text>
              <Text style={[styles.menuRowText, { color: colors.text }]}>Superscript</Text>
            </Pressable>

            <View style={[styles.hr, { backgroundColor: subtleBorder }]} />
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Change Case</Text>
            <View style={styles.caseGrid}>
              {(
                [
                  { mode: 'sentence', label: 'Sentence case' },
                  { mode: 'lower', label: 'lowercase' },
                  { mode: 'upper', label: 'UPPERCASE' },
                  { mode: 'capitalize', label: 'Capitalize Words' },
                ] as const
              ).map((c) => (
                <Pressable
                  key={c.mode}
                  disabled={readOnly}
                  onPress={() =>
                    runAndClose(() => onCommand({ type: 'changeCase', mode: c.mode }))
                  }
                  style={[styles.caseChip, { backgroundColor: colors.surfaceSecondary, borderColor: subtleBorder }]}>
                  <Text style={[styles.caseChipText, { color: colors.text }]}>{c.label}</Text>
                </Pressable>
              ))}
            </View>

            <View style={[styles.hr, { backgroundColor: subtleBorder }]} />
            <Pressable
              disabled={readOnly}
              onPress={() =>
                runAndClose(() =>
                  onCommand({ type: formats.hasFormatClip ? 'applyFormat' : 'copyFormat' })
                )
              }
              style={styles.menuRowBtn}>
              <Ionicons name="brush-outline" size={16} color="#185ABD" />
              <Text style={[styles.menuRowText, { color: colors.text }]}>
                {formats.hasFormatClip ? 'Apply Copied Format' : 'Copy Format (Painter)'}
              </Text>
            </Pressable>
            <Pressable
              disabled={readOnly}
              onPress={() => runAndClose(() => onCommand({ type: 'clearFormatting' }))}
              style={styles.menuRowBtn}>
              <Ionicons name="trash-bin-outline" size={16} color={colors.textSecondary} />
              <Text style={[styles.menuRowText, { color: colors.text }]}>Clear All Formatting</Text>
            </Pressable>
          </View>
        ) : null}

        {/* 6. WORD STYLES */}
        {popover.key === 'styles' ? (
          <ScrollView showsVerticalScrollIndicator keyboardShouldPersistTaps="always">
            <View style={[styles.sectionBanner, { backgroundColor: isDark ? '#29303B' : '#F3F4F6' }]}>
              <Text style={[styles.sectionBannerText, { color: colors.textSecondary }]}>Styles</Text>
            </View>
            {WORD_STYLE_PRESETS.map((st) => {
              const selected = formats.wordStyle === st.key;
              return (
                <Pressable
                  key={st.key}
                  disabled={readOnly}
                  onPress={() =>
                    runAndClose(() => onCommand({ type: 'setWordStyle', style: st.key }))
                  }
                  style={[
                    styles.styleGalleryRow,
                    selected ? { backgroundColor: activeTileBg } : null,
                  ]}>
                  <Text
                    style={{
                      fontSize: st.fontSize,
                      fontWeight: st.fontWeight,
                      fontStyle: st.italic ? 'italic' : 'normal',
                      color: isDark ? colors.text : st.color || colors.text,
                    }}
                    numberOfLines={1}>
                    {st.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {/* 7. BULLETS (Screenshot 3) */}
        {popover.key === 'bullets' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Bullets</Text>
            <View style={[styles.hr, { backgroundColor: subtleBorder, marginTop: 4, marginBottom: 10 }]} />
            <View style={styles.tileGrid3}>
              {BULLET_STYLE_OPTIONS.map((opt) => {
                const selected =
                  opt.key === 'none'
                    ? formats.list !== 'bullet' && formats.list !== 'checklist'
                    : formats.bulletStyle === opt.key &&
                      (formats.list === 'bullet' || formats.list === 'checklist');
                return (
                  <Pressable
                    key={opt.key}
                    disabled={readOnly}
                    onPress={() =>
                      runAndClose(() =>
                        opt.key === 'check'
                          ? onCommand({ type: 'setBulletStyle', style: 'check' })
                          : onCommand({ type: 'setBulletStyle', style: opt.key })
                      )
                    }
                    style={[
                      styles.squareTile,
                      {
                        borderColor: selected ? (isDark ? '#9CA3AF' : '#B8B8B8') : subtleBorder,
                        borderWidth: selected ? 3.5 : 1,
                        backgroundColor: cardBg,
                      },
                    ]}>
                    {opt.key === 'none' ? (
                      <Text style={[styles.noneTileText, { color: colors.text }]}>None</Text>
                    ) : (
                      <Text style={[styles.bulletGlyph, { color: colors.text }]}>
                        {opt.symbol}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* 8. NUMBERING (Screenshot 2) */}
        {popover.key === 'numbering' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Numbering</Text>
            <View style={[styles.hr, { backgroundColor: subtleBorder, marginTop: 4, marginBottom: 10 }]} />
            <View style={styles.tileGrid3}>
              {NUMBERING_STYLE_OPTIONS.map((opt) => {
                const selected =
                  opt.key === 'none'
                    ? formats.list !== 'ordered'
                    : formats.list === 'ordered' && formats.numberingStyle === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    disabled={readOnly}
                    onPress={() =>
                      runAndClose(() =>
                        onCommand({ type: 'setNumberingStyle', style: opt.key })
                      )
                    }
                    style={[
                      styles.numTile,
                      {
                        borderColor: selected ? (isDark ? '#9CA3AF' : '#B8B8B8') : subtleBorder,
                        borderWidth: selected ? 3.5 : 1,
                        backgroundColor: cardBg,
                      },
                    ]}>
                    {opt.key === 'none' ? (
                      <Text style={[styles.noneTileText, { color: colors.text }]}>None</Text>
                    ) : (
                      <View style={styles.numPreviewLines}>
                        {opt.lines.map((ln, idx) => (
                          <View key={idx} style={styles.numPreviewRow}>
                            <Text style={[styles.numPrefix, { color: colors.text }]}>{ln}</Text>
                            <View style={[styles.numMiniLine, { backgroundColor: isDark ? '#6B7280' : '#9CA3AF' }]} />
                          </View>
                        ))}
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* 9. ALIGNMENT (Screenshot 5) */}
        {popover.key === 'alignment' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Alignment</Text>
            <View style={[styles.hr, { backgroundColor: subtleBorder, marginTop: 4, marginBottom: 8 }]} />
            <View style={styles.alignRow}>
              {(['left', 'center', 'right', 'justify'] as TextAlign[]).map((a) => {
                const selected = formats.align === a;
                return (
                  <Pressable
                    key={a}
                    disabled={readOnly}
                    onPress={() => runAndClose(() => onCommand({ type: 'setAlign', align: a }))}
                    style={[
                      styles.alignBtn,
                      selected ? { backgroundColor: activeTileBg } : null,
                    ]}>
                    <AlignLinesIcon align={a} color={colors.text} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* 10. PARAGRAPH (Screenshot 4) */}
        {popover.key === 'paragraph' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Paragraph</Text>
            <View style={[styles.hr, { backgroundColor: subtleBorder, marginTop: 4, marginBottom: 6 }]} />

            {/* Top 4 Icon Actions: Decrease Indent, Increase Indent, LTR (>¶), RTL (¶<) */}
            <View style={[styles.paraIconRow, { borderBottomColor: subtleBorder }]}>
              <Pressable
                disabled={readOnly}
                onPress={() => onCommand({ type: 'outdent' })}
                accessibilityLabel="Decrease Indent"
                style={styles.paraIconBtn}>
                <Ionicons name="return-up-back-outline" size={20} color={colors.text} />
              </Pressable>
              <Pressable
                disabled={readOnly}
                onPress={() => onCommand({ type: 'indent' })}
                accessibilityLabel="Increase Indent"
                style={styles.paraIconBtn}>
                <Ionicons name="return-down-forward-outline" size={20} color={colors.text} />
              </Pressable>
              <Pressable
                disabled={readOnly}
                onPress={() => onCommand({ type: 'setTextDirection', dir: 'ltr' })}
                accessibilityLabel="Left-to-Right"
                style={[
                  styles.paraIconBtn,
                  formats.textDirection === 'ltr' ? { backgroundColor: activeTileBg } : null,
                ]}>
                <Text style={[styles.dirGlyph, { color: colors.text }]}>›¶</Text>
              </Pressable>
              <Pressable
                disabled={readOnly}
                onPress={() => onCommand({ type: 'setTextDirection', dir: 'rtl' })}
                accessibilityLabel="Right-to-Left"
                style={[
                  styles.paraIconBtn,
                  formats.textDirection === 'rtl' ? { backgroundColor: activeTileBg } : null,
                ]}>
                <Text style={[styles.dirGlyph, { color: colors.text }]}>¶‹</Text>
              </Pressable>
            </View>

            {/* Special Indent */}
            <Pressable
              disabled={readOnly}
              onPress={() => setShowSpecialIndent((v) => !v)}
              style={[styles.menuRowBtn, { justifyContent: 'space-between', paddingVertical: 10 }]}>
              <View style={styles.rowLeft}>
                <Ionicons name="list-outline" size={18} color={colors.textSecondary} />
                <Text style={[styles.menuRowText, { color: colors.text }]}>Special Indent</Text>
              </View>
              <Ionicons
                name={showSpecialIndent ? 'chevron-down' : 'chevron-forward'}
                size={16}
                color={colors.textSecondary}
              />
            </Pressable>
            {showSpecialIndent ? (
              <View style={styles.specialIndentChips}>
                {(
                  [
                    { key: 'none', label: 'None' },
                    { key: 'firstLine', label: 'First Line' },
                    { key: 'hanging', label: 'Hanging' },
                  ] as { key: SpecialIndent; label: string }[]
                ).map((item) => (
                  <Pressable
                    key={item.key}
                    onPress={() => {
                      onCommand({ type: 'setSpecialIndent', mode: item.key });
                      setShowSpecialIndent(false);
                    }}
                    style={[
                      styles.caseChip,
                      {
                        backgroundColor:
                          formats.specialIndent === item.key
                            ? activeTileBg
                            : colors.surfaceSecondary,
                        borderColor:
                          formats.specialIndent === item.key ? '#185ABD' : subtleBorder,
                      },
                    ]}>
                    <Text style={[styles.caseChipText, { color: colors.text }]}>
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={[styles.hr, { backgroundColor: subtleBorder }]} />

            {/* Line Spacing */}
            <View style={{ paddingVertical: 6 }}>
              <Text style={[styles.subLabel, { color: colors.textSecondary, marginBottom: 6 }]}>
                Line Spacing:
              </Text>
              <Pressable
                disabled={readOnly}
                onPress={() => setShowLineSpacingMenu((v) => !v)}
                style={[styles.spacingDropdown, { borderColor: subtleBorder, backgroundColor: colors.surfaceSecondary }]}>
                <Text style={[styles.menuRowText, { color: colors.text }]}>
                  {formats.lineSpacing.toFixed(2).replace(/\.00$/, '.0')}
                </Text>
                <Ionicons name="chevron-down" size={14} color={colors.textSecondary} />
              </Pressable>
              {showLineSpacingMenu ? (
                <View style={styles.spacingChipsRow}>
                  {WORD_LINE_SPACINGS.map((ls) => (
                    <Pressable
                      key={ls}
                      onPress={() => {
                        onCommand({ type: 'setLineSpacing', lineSpacing: ls });
                        setShowLineSpacingMenu(false);
                      }}
                      style={[
                        styles.caseChip,
                        {
                          backgroundColor:
                            Math.abs(formats.lineSpacing - ls) < 0.02
                              ? activeTileBg
                              : colors.surfaceSecondary,
                          borderColor: subtleBorder,
                        },
                      ]}>
                      <Text style={[styles.caseChipText, { color: colors.text }]}>{ls}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>

            <View style={[styles.hr, { backgroundColor: subtleBorder }]} />

            {/* Space Before / After */}
            <Pressable
              disabled={readOnly}
              onPress={() => runAndClose(() => onCommand({ type: 'toggleSpaceBefore' }))}
              style={[styles.menuRowBtn, { paddingVertical: 9 }]}>
              <Ionicons name="arrow-down-outline" size={17} color="#185ABD" />
              <Text style={[styles.menuRowText, { color: colors.text }]}>
                {formats.spaceBefore
                  ? 'Remove Space Before Paragraph'
                  : 'Add Space Before Paragraph'}
              </Text>
            </Pressable>
            <Pressable
              disabled={readOnly}
              onPress={() => runAndClose(() => onCommand({ type: 'toggleSpaceAfter' }))}
              style={[styles.menuRowBtn, { paddingVertical: 9 }]}>
              <Ionicons name="arrow-up-outline" size={17} color="#185ABD" />
              <Text style={[styles.menuRowText, { color: colors.text }]}>
                {formats.spaceAfter
                  ? 'Remove Space After Paragraph'
                  : 'Add Space After Paragraph'}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* 11. FILE MENU */}
        {popover.key === 'file' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>File</Text>
            <View style={[styles.hr, { backgroundColor: subtleBorder, marginTop: 4, marginBottom: 4 }]} />
            {(
              [
                { key: 'new', label: 'New Blank Document', icon: 'add-circle-outline' as const },
                { key: 'save', label: 'Save', icon: 'save-outline' as const },
                { key: 'copy', label: 'Save a Copy', icon: 'copy-outline' as const },
                { key: 'pdf', label: 'Export as PDF', icon: 'document-attach-outline' as const },
                { key: 'docx', label: 'Export as Word (.docx)', icon: 'document-text-outline' as const },
                { key: 'print', label: 'Print', icon: 'print-outline' as const },
                { key: 'settings', label: 'Settings', icon: 'settings-outline' as const },
                { key: 'close', label: 'Close Document', icon: 'exit-outline' as const },
              ] as const
            ).map((item) => (
              <Pressable
                key={item.key}
                onPress={() => runAndClose(() => onFileAction(item.key))}
                style={styles.menuRowBtn}>
                <Ionicons name={item.icon} size={17} color={colors.textSecondary} />
                <Text style={[styles.menuRowText, { color: colors.text }]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {/* 12. TABLE */}
        {popover.key === 'table' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Insert Table</Text>
            <View style={styles.caseGrid}>
              {[
                { r: 2, c: 2 },
                { r: 3, c: 3 },
                { r: 4, c: 3 },
                { r: 4, c: 4 },
                { r: 5, c: 4 },
              ].map((preset) => (
                <Pressable
                  key={`${preset.r}x${preset.c}`}
                  disabled={readOnly}
                  onPress={() =>
                    runAndClose(() =>
                      onCommand({ type: 'insertTable', rows: preset.r, cols: preset.c })
                    )
                  }
                  style={[styles.caseChip, { backgroundColor: colors.surfaceSecondary, borderColor: subtleBorder }]}>
                  <Text style={[styles.caseChipText, { color: colors.text }]}>
                    {preset.r} × {preset.c}
                  </Text>
                </Pressable>
              ))}
            </View>
            {formats.inTable ? (
              <>
                <View style={[styles.hr, { backgroundColor: subtleBorder, marginVertical: 8 }]} />
                <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Table Actions</Text>
                {(
                  [
                    { action: 'addRowAbove', label: 'Insert Row Above' },
                    { action: 'addRowBelow', label: 'Insert Row Below' },
                    { action: 'addColLeft', label: 'Insert Column Left' },
                    { action: 'addColRight', label: 'Insert Column Right' },
                    { action: 'deleteRow', label: 'Delete Row' },
                    { action: 'deleteCol', label: 'Delete Column' },
                    { action: 'deleteTable', label: 'Delete Table' },
                  ] as const
                ).map((act) => (
                  <Pressable
                    key={act.action}
                    disabled={readOnly}
                    onPress={() =>
                      runAndClose(() =>
                        onCommand({ type: 'tableAction', action: act.action })
                      )
                    }
                    style={styles.menuRowBtn}>
                    <Text
                      style={[
                        styles.menuRowText,
                        { color: act.action.startsWith('delete') ? '#DC2626' : colors.text },
                      ]}>
                      {act.label}
                    </Text>
                  </Pressable>
                ))}
              </>
            ) : null}
          </View>
        ) : null}

        {/* 13. SHAPES */}
        {popover.key === 'shapes' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Shapes</Text>
            <View style={styles.caseGrid}>
              {(
                [
                  { shape: 'rect', label: 'Rectangle', icon: 'square-outline' as const },
                  { shape: 'rounded', label: 'Rounded Box', icon: 'tablet-landscape-outline' as const },
                  { shape: 'circle', label: 'Circle', icon: 'ellipse-outline' as const },
                  { shape: 'arrow', label: 'Arrow Box', icon: 'arrow-forward-outline' as const },
                  { shape: 'banner', label: 'Banner', icon: 'ribbon-outline' as const },
                  { shape: 'diamond', label: 'Callout', icon: 'diamond-outline' as const },
                ] as const
              ).map((sh) => (
                <Pressable
                  key={sh.shape}
                  disabled={readOnly}
                  onPress={() =>
                    runAndClose(() => onCommand({ type: 'insertShape', shape: sh.shape }))
                  }
                  style={[styles.shapeChip, { backgroundColor: colors.surfaceSecondary, borderColor: subtleBorder }]}>
                  <Ionicons name={sh.icon} size={18} color="#185ABD" />
                  <Text style={[styles.caseChipText, { color: colors.text }]}>{sh.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* 14. LINK */}
        {popover.key === 'link' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Insert Link</Text>
            <TextInput
              value={linkUrl}
              onChangeText={setLinkUrl}
              placeholder="https://example.com"
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="none"
              keyboardType="url"
              style={[styles.popInput, { color: colors.text, borderColor: subtleBorder, backgroundColor: colors.surfaceSecondary }]}
            />
            <TextInput
              value={linkLabel}
              onChangeText={setLinkLabel}
              placeholder="Display text (optional)"
              placeholderTextColor={colors.textTertiary}
              style={[styles.popInput, { color: colors.text, borderColor: subtleBorder, backgroundColor: colors.surfaceSecondary }]}
            />
            <Pressable
              disabled={!linkUrl.trim() || readOnly}
              onPress={() => {
                const raw = linkUrl.trim();
                const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
                onCommand({ type: 'insertLink', url: normalized, label: linkLabel.trim() || undefined });
                setLinkUrl('');
                setLinkLabel('');
                onClose();
              }}
              style={[styles.primaryPopBtn, { opacity: linkUrl.trim() ? 1 : 0.45 }]}>
              <Text style={styles.primaryPopBtnText}>Insert Link</Text>
            </Pressable>
          </View>
        ) : null}

        {/* 15. SYMBOLS */}
        {popover.key === 'symbols' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Symbols</Text>
            <View style={styles.symbolGrid}>
              {WORD_SYMBOLS.map((sym) => (
                <Pressable
                  key={sym}
                  disabled={readOnly}
                  onPress={() =>
                    runAndClose(() => onCommand({ type: 'insertSymbol', symbol: sym }))
                  }
                  style={[styles.symbolTile, { borderColor: subtleBorder, backgroundColor: colors.surfaceSecondary }]}>
                  <Text style={[styles.symbolText, { color: colors.text }]}>{sym}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* 16. COMMENT */}
        {popover.key === 'comment' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>New Comment</Text>
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Type a review note..."
              placeholderTextColor={colors.textTertiary}
              multiline
              style={[styles.popInput, { color: colors.text, borderColor: subtleBorder, backgroundColor: colors.surfaceSecondary, minHeight: 68, textAlignVertical: 'top' }]}
            />
            <Pressable
              disabled={!commentText.trim() || readOnly}
              onPress={() => {
                onCommand({ type: 'insertComment', text: commentText.trim() });
                setCommentText('');
                onClose();
              }}
              style={[styles.primaryPopBtn, { opacity: commentText.trim() ? 1 : 0.45 }]}>
              <Text style={styles.primaryPopBtnText}>Post Comment</Text>
            </Pressable>
          </View>
        ) : null}

        {/* 17. WORD COUNT */}
        {popover.key === 'wordCount' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Word Count</Text>
            <View style={[styles.hr, { backgroundColor: subtleBorder, marginTop: 4, marginBottom: 6 }]} />
            <CountRow label="Pages (est.)" value={String(Math.max(1, Math.ceil(stats.wordCount / 320)))} />
            <CountRow label="Words" value={String(stats.wordCount)} />
            <CountRow label="Characters (with spaces)" value={String(stats.charCount)} />
            <CountRow label="Paragraphs" value={String(stats.paragraphCount)} />
            <CountRow label="Reading time" value={`${stats.readingMinutes} min`} />
            <Pressable onPress={onClose} style={[styles.primaryPopBtn, { marginTop: 10 }]}>
              <Text style={styles.primaryPopBtnText}>Close</Text>
            </Pressable>
          </View>
        ) : null}

        {/* 18. TELL ME */}
        {popover.key === 'tellMe' ? (
          <View style={[styles.padded, { maxHeight: 340 }]}>
            <TextInput
              value={tellMeQuery}
              onChangeText={setTellMeQuery}
              placeholder="Tell me what you want to do…"
              placeholderTextColor={colors.textTertiary}
              style={[styles.popInput, { color: colors.text, borderColor: subtleBorder, backgroundColor: colors.surfaceSecondary }]}
            />
            <ScrollView keyboardShouldPersistTaps="always" style={{ maxHeight: 240 }}>
              {tellMeItems
                .filter((it) =>
                  it.label.toLowerCase().includes(tellMeQuery.trim().toLowerCase())
                )
                .map((it) => (
                  <Pressable
                    key={it.id}
                    onPress={() => {
                      setTellMeQuery('');
                      runAndClose(it.run);
                    }}
                    style={styles.menuRowBtn}>
                    <Ionicons name={it.icon} size={17} color="#185ABD" />
                    <Text style={[styles.menuRowText, { color: colors.text }]}>{it.label}</Text>
                  </Pressable>
                ))}
            </ScrollView>
          </View>
        ) : null}

        {/* 19. LAYOUT POPOVERS */}
        {popover.key === 'margins' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Margins</Text>
            {(['narrow', 'moderate', 'normal', 'wide'] as PageMarginPreset[]).map((m) => (
              <Pressable
                key={m}
                onPress={() => runAndClose(() => onSetPageMargins(m))}
                style={[styles.menuRowBtn, pageMargins === m ? { backgroundColor: activeTileBg } : null]}>
                <Text style={[styles.menuRowText, { color: colors.text, textTransform: 'capitalize' }]}>
                  {m}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {popover.key === 'orientation' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Orientation</Text>
            {(['portrait', 'landscape'] as PageOrientation[]).map((o) => (
              <Pressable
                key={o}
                onPress={() => runAndClose(() => onSetPageOrientation(o))}
                style={[styles.menuRowBtn, pageOrientation === o ? { backgroundColor: activeTileBg } : null]}>
                <Ionicons
                  name={o === 'portrait' ? 'phone-portrait-outline' : 'phone-landscape-outline'}
                  size={17}
                  color={colors.text}
                />
                <Text style={[styles.menuRowText, { color: colors.text, textTransform: 'capitalize' }]}>
                  {o}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {popover.key === 'pageSize' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Page Size</Text>
            {(
              [
                { key: 'a4', label: 'A4 (210 × 297 mm)' },
                { key: 'letter', label: 'Letter (8.5 × 11 in)' },
                { key: 'legal', label: 'Legal (8.5 × 14 in)' },
              ] as { key: PageSizePreset; label: string }[]
            ).map((sz) => (
              <Pressable
                key={sz.key}
                onPress={() => runAndClose(() => onSetPageSize(sz.key))}
                style={[styles.menuRowBtn, pageSize === sz.key ? { backgroundColor: activeTileBg } : null]}>
                <Text style={[styles.menuRowText, { color: colors.text }]}>{sz.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {popover.key === 'columns' ? (
          <View style={styles.padded}>
            <Text style={[styles.popHeader, { color: colors.text }]}>Columns</Text>
            {([1, 2, 3] as const).map((cols) => (
              <Pressable
                key={cols}
                onPress={() => runAndClose(() => onSetPageColumns(cols))}
                style={[styles.menuRowBtn, pageColumns === cols ? { backgroundColor: activeTileBg } : null]}>
                <Text style={[styles.menuRowText, { color: colors.text }]}>
                  {cols === 1 ? 'One Column' : cols === 2 ? 'Two Columns' : 'Three Columns'}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

export function AlignLinesIcon({
  align,
  color,
  width = 20,
}: {
  align: TextAlign;
  color: string;
  width?: number;
}) {
  const alignItems =
    align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start';
  const widths =
    align === 'justify' ? ['100%', '100%', '100%', '100%'] : ['100%', '68%', '92%', '56%'];
  return (
    <View style={{ width, gap: 3, alignItems }}>
      {widths.map((w, idx) => (
        <View
          key={idx}
          style={{ width: w as `${number}%`, height: 1.8, backgroundColor: color, borderRadius: 1 }}
        />
      ))}
    </View>
  );
}

function CountRow({ label, value }: { label: string; value: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.countRow}>
      <Text style={[styles.menuRowText, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.menuRowText, { color: colors.text, fontWeight: '700' }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayRoot: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    elevation: 24,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  card: {
    position: 'absolute',
    borderWidth: 1,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 16,
    overflow: 'hidden',
  },
  padded: {
    padding: 12,
  },
  popHeader: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  subLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginBottom: 4,
  },
  sectionBanner: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  sectionBannerText: {
    fontSize: 12,
    fontWeight: '600',
  },
  fontRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  fontRowName: {
    fontSize: 14.5,
    flex: 1,
  },
  fontRowRole: {
    fontSize: 12.5,
    marginLeft: 8,
  },
  sizeStepRow: {
    flexDirection: 'row',
    gap: 8,
    padding: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stepBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 4,
  },
  stepBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  listOptionRow: {
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  listOptionText: {
    fontSize: 14.5,
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  hlTile: {
    width: 36,
    height: 26,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorMiniBox: {
    width: 14,
    height: 14,
    borderRadius: 2,
  },
  colorMatrixRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 3,
  },
  colorCell: {
    flex: 1,
    height: 18,
    borderRadius: 2,
    borderWidth: 0.5,
  },
  menuRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  menuRowText: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fmtIconText: {
    width: 22,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
  },
  subSmall: {
    fontSize: 10,
  },
  hr: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 6,
  },
  caseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  caseChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
  },
  caseChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  shapeChip: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 5,
    borderWidth: StyleSheet.hairlineWidth,
  },
  styleGalleryRow: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  tileGrid3: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  squareTile: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 2,
  },
  numTile: {
    width: 64,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 2,
    padding: 5,
  },
  noneTileText: {
    fontSize: 12,
    fontWeight: '600',
  },
  bulletGlyph: {
    fontSize: 18,
  },
  numPreviewLines: {
    width: '100%',
    gap: 5,
  },
  numPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  numPrefix: {
    fontSize: 8.5,
    fontWeight: '700',
    minWidth: 11,
  },
  numMiniLine: {
    flex: 1,
    height: 1.5,
    borderRadius: 1,
  },
  alignRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  alignBtn: {
    flex: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  paraIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
    marginBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  paraIconBtn: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  dirGlyph: {
    fontSize: 15,
    fontWeight: '700',
  },
  specialIndentChips: {
    flexDirection: 'row',
    gap: 6,
    paddingBottom: 6,
    paddingLeft: 8,
  },
  spacingDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 96,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
  },
  spacingChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 6,
  },
  popInput: {
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13.5,
    marginBottom: 8,
  },
  primaryPopBtn: {
    backgroundColor: '#185ABD',
    borderRadius: 5,
    paddingVertical: 9,
    alignItems: 'center',
  },
  primaryPopBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  symbolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  symbolTile: {
    width: 36,
    height: 36,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolText: {
    fontSize: 16,
    fontWeight: '600',
  },
  countRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
});
