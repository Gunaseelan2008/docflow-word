import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { EditorCommand } from '@/components/editor/editorBridgeTypes';
import { AlignLinesIcon, RibbonPopoverKey } from '@/components/editor/RibbonPopovers';
import { WORD_DRAW_COLORS } from '@/constants/wordFonts';
import { useAppTheme } from '@/theme';
import {
  ActiveFormats,
  AiAction,
  DrawTool,
  EditorStats,
  LayoutMode,
  PageMarginPreset,
  PageOrientation,
  PageSizePreset,
} from '@/types/document';

type TopTabKey = 'home' | 'insert' | 'draw' | 'layout' | 'review' | 'view';

interface TopRibbonBarProps {
  formats: ActiveFormats;
  stats: EditorStats;
  layoutMode: LayoutMode;
  zoomScale: number;
  pageMargins: PageMarginPreset;
  pageOrientation: PageOrientation;
  pageSize: PageSizePreset;
  pageColumns: 1 | 2 | 3;
  showRuler: boolean;
  showFormattingMarks: boolean;
  readOnly: boolean;
  userReadOnly: boolean;
  drawMode: boolean;
  drawTool: DrawTool;
  drawColor: string;
  drawWidth: number;
  isSpeaking: boolean;
  activePopoverKey: RibbonPopoverKey | null;
  onOpenPopover: (key: RibbonPopoverKey, anchorX: number, anchorY: number) => void;
  onCommand: (cmd: EditorCommand) => void;
  onSaveNow: () => void;
  onSetLayoutMode: (mode: LayoutMode) => void;
  onSetZoomScale: (scale: number) => void;
  onSetShowRuler: (show: boolean) => void;
  onSetShowFormattingMarks: (show: boolean) => void;
  onSetUserReadOnly: (ro: boolean) => void;
  onSetDrawState: (patch: {
    enabled?: boolean;
    tool?: DrawTool;
    color?: string;
    width?: number;
  }) => void;
  onPickImage: (source: 'library' | 'camera') => void;
  onToggleReadAloud: () => void;
  onOpenFind: () => void;
  onTriggerAi: (action?: AiAction) => void;
  onTriggerEnhance: () => void;
  onTriggerExport: () => void;
}

const TABS: { key: TopTabKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'insert', label: 'Insert' },
  { key: 'draw', label: 'Draw' },
  { key: 'layout', label: 'Layout' },
  { key: 'review', label: 'Review' },
  { key: 'view', label: 'View' },
];

const DRAW_WIDTHS = [2, 4, 8, 14];

export function TopRibbonBar({
  formats,
  stats,
  layoutMode,
  zoomScale,
  pageMargins,
  pageOrientation,
  pageSize,
  pageColumns,
  showRuler,
  showFormattingMarks,
  readOnly,
  userReadOnly,
  drawMode,
  drawTool,
  drawColor,
  drawWidth,
  isSpeaking,
  activePopoverKey,
  onOpenPopover,
  onCommand,
  onSaveNow,
  onSetLayoutMode,
  onSetZoomScale,
  onSetShowRuler,
  onSetShowFormattingMarks,
  onSetUserReadOnly,
  onSetDrawState,
  onPickImage,
  onToggleReadAloud,
  onOpenFind,
  onTriggerAi,
  onTriggerEnhance,
  onTriggerExport,
}: TopRibbonBarProps) {
  const { colors, isDark } = useAppTheme();
  const [activeTab, setActiveTab] = useState<TopTabKey>('home');
  const [isCollapsed, setIsCollapsed] = useState(false);

  type AnchorRef = React.ComponentRef<typeof View>;

  const measureAndOpen = (
    ref: React.RefObject<AnchorRef | null>,
    key: RibbonPopoverKey
  ) => {
    const node = ref.current;
    if (node && typeof node.measureInWindow === 'function') {
      node.measureInWindow((x: number, y: number, _w: number, h: number) => {
        onOpenPopover(key, x, y + h + 2);
      });
    } else {
      onOpenPopover(key, 12, 118);
    }
  };

  // Refs for anchored popovers
  const fileRef = useRef<AnchorRef | null>(null);
  const tellMeRef = useRef<AnchorRef | null>(null);
  const fontRef = useRef<AnchorRef | null>(null);
  const sizeRef = useRef<AnchorRef | null>(null);
  const hlRef = useRef<AnchorRef | null>(null);
  const colorRef = useRef<AnchorRef | null>(null);
  const moreFmtRef = useRef<AnchorRef | null>(null);
  const stylesRef = useRef<AnchorRef | null>(null);
  const bulletsRef = useRef<AnchorRef | null>(null);
  const numberingRef = useRef<AnchorRef | null>(null);
  const alignRef = useRef<AnchorRef | null>(null);
  const paraRef = useRef<AnchorRef | null>(null);
  const tableRef = useRef<AnchorRef | null>(null);
  const shapesRef = useRef<AnchorRef | null>(null);
  const linkRef = useRef<AnchorRef | null>(null);
  const commentRef = useRef<AnchorRef | null>(null);
  const symbolsRef = useRef<AnchorRef | null>(null);
  const marginsRef = useRef<AnchorRef | null>(null);
  const orientRef = useRef<AnchorRef | null>(null);
  const pageSizeRef = useRef<AnchorRef | null>(null);
  const colsRef = useRef<AnchorRef | null>(null);
  const reviewCommentRef = useRef<AnchorRef | null>(null);
  const wordCountRef = useRef<AnchorRef | null>(null);

  const activeBg = isDark ? '#334155' : '#D9D9D9';
  const ribbonBg = isDark ? '#1B212A' : '#F3F4F6';
  const inputBg = isDark ? '#262E3A' : '#FFFFFF';
  const inputBorder = isDark ? '#3E4756' : '#CBD5E1';

  return (
    <View style={[styles.container, { borderBottomColor: colors.border }]}>
      {/* MS Word Blue Tab Strip */}
      <View style={[styles.tabStrip, { backgroundColor: colors.headerBackground }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          contentContainerStyle={styles.tabRow}>
          <View ref={fileRef} collapsable={false}>
            <Pressable
              onPress={() => measureAndOpen(fileRef, 'file')}
              style={[
                styles.tabItem,
                activePopoverKey === 'file' ? styles.fileTabActive : null,
              ]}>
              <Text style={[styles.tabLabel, { color: colors.headerText }]}>File</Text>
            </Pressable>
          </View>

          {TABS.map((tab) => {
            const selected = activeTab === tab.key && !isCollapsed;
            return (
              <Pressable
                key={tab.key}
                onPress={() => {
                  if (activeTab === tab.key && !isCollapsed) {
                    setIsCollapsed(true);
                  } else {
                    setActiveTab(tab.key);
                    setIsCollapsed(false);
                  }
                }}
                style={[
                  styles.tabItem,
                  selected
                    ? {
                        backgroundColor: ribbonBg,
                        borderTopLeftRadius: 2,
                        borderTopRightRadius: 2,
                      }
                    : null,
                ]}>
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: selected
                        ? isDark
                          ? '#93C5FD'
                          : colors.headerBackground
                        : colors.headerText,
                      fontWeight: selected ? '700' : '500',
                    },
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Right Quick-Access Icons (matching MS Word Tablet screenshots) */}
        <View style={styles.quickIcons}>
          {!readOnly ? (
            <Pressable
              onPress={onTriggerEnhance}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="AI Enhance Layout"
              style={styles.enhancePill}>
              <Ionicons name="sparkles" size={13} color="#185ABD" />
              <Text style={styles.enhancePillText}>Enhance</Text>
            </Pressable>
          ) : null}
          <View ref={tellMeRef} collapsable={false}>
            <Pressable
              onPress={() => measureAndOpen(tellMeRef, 'tellMe')}
              hitSlop={6}
              accessibilityLabel="Tell me what you want to do"
              style={styles.quickBtn}>
              <Ionicons name="bulb-outline" size={18} color={colors.headerText} />
            </Pressable>
          </View>
          <Pressable
            onPress={onSaveNow}
            hitSlop={6}
            accessibilityLabel="Save document"
            style={styles.quickBtn}>
            <Ionicons name="save-outline" size={18} color={colors.headerText} />
          </Pressable>
          <Pressable
            onPress={() => onSetLayoutMode(layoutMode === 'print' ? 'reflow' : 'print')}
            hitSlop={6}
            accessibilityLabel="Toggle Print and Mobile view"
            style={styles.quickBtn}>
            <Ionicons
              name={layoutMode === 'print' ? 'book' : 'book-outline'}
              size={18}
              color={colors.headerText}
            />
          </Pressable>
          <Pressable
            onPress={onTriggerExport}
            hitSlop={6}
            accessibilityLabel="Share or export"
            style={styles.quickBtn}>
            <Ionicons name="share-social-outline" size={18} color={colors.headerText} />
          </Pressable>
          <Pressable
            onPress={() => onCommand({ type: 'undo' })}
            disabled={!formats.canUndo || readOnly}
            hitSlop={6}
            accessibilityLabel="Undo"
            style={[styles.quickBtn, { opacity: !formats.canUndo || readOnly ? 0.42 : 1 }]}>
            <Ionicons name="arrow-undo-outline" size={18} color={colors.headerText} />
          </Pressable>
          <Pressable
            onPress={() => onCommand({ type: 'redo' })}
            disabled={!formats.canRedo || readOnly}
            hitSlop={6}
            accessibilityLabel="Redo"
            style={[styles.quickBtn, { opacity: !formats.canRedo || readOnly ? 0.42 : 1 }]}>
            <Ionicons name="arrow-redo-outline" size={18} color={colors.headerText} />
          </Pressable>
        </View>
      </View>

      {/* Active Ribbon Strip */}
      {!isCollapsed ? (
        <View style={[styles.ribbonBody, { backgroundColor: ribbonBg }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="always"
            contentContainerStyle={styles.toolsRow}>
            {/* HOME TAB (matches exact MS Word Tablet order) */}
            {activeTab === 'home' ? (
              <>
                {/* Font Family */}
                <View ref={fontRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(fontRef, 'fontFamily')}
                    style={[
                      styles.dropdownBox,
                      styles.fontBox,
                      {
                        backgroundColor: activePopoverKey === 'fontFamily' ? activeBg : inputBg,
                        borderColor: inputBorder,
                      },
                    ]}>
                    <Text
                      style={[styles.boxText, { color: colors.text }]}
                      numberOfLines={1}>
                      {formats.fontName || 'Aptos'}
                    </Text>
                    <Ionicons name="caret-down" size={10} color={colors.textSecondary} />
                  </Pressable>
                </View>

                {/* Font Size */}
                <View ref={sizeRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(sizeRef, 'fontSize')}
                    style={[
                      styles.dropdownBox,
                      styles.sizeBox,
                      {
                        backgroundColor: activePopoverKey === 'fontSize' ? activeBg : inputBg,
                        borderColor: inputBorder,
                      },
                    ]}>
                    <Text style={[styles.boxText, { color: colors.text }]}>
                      {formats.fontSize || 16}
                    </Text>
                    <Ionicons name="caret-down" size={10} color={colors.textSecondary} />
                  </Pressable>
                </View>

                {/* B I U */}
                <Pressable
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'bold' })}
                  style={[
                    styles.iconTool,
                    formats.bold ? { backgroundColor: activeBg } : null,
                  ]}>
                  <Text style={[styles.fmtChar, { fontWeight: '800', color: colors.text }]}>
                    B
                  </Text>
                </Pressable>

                <Pressable
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'italic' })}
                  style={[
                    styles.iconTool,
                    formats.italic ? { backgroundColor: activeBg } : null,
                  ]}>
                  <Text style={[styles.fmtChar, { fontStyle: 'italic', color: colors.text }]}>
                    I
                  </Text>
                </Pressable>

                <Pressable
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'underline' })}
                  style={[
                    styles.iconTool,
                    formats.underline ? { backgroundColor: activeBg } : null,
                  ]}>
                  <Text
                    style={[
                      styles.fmtChar,
                      { textDecorationLine: 'underline', color: colors.text },
                    ]}>
                    U
                  </Text>
                </Pressable>

                {/* Highlight */}
                <View ref={hlRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(hlRef, 'highlightColor')}
                    style={[
                      styles.iconTool,
                      activePopoverKey === 'highlightColor' ? { backgroundColor: activeBg } : null,
                    ]}>
                    <View style={styles.barIconWrap}>
                      <Ionicons name="color-wand-outline" size={16} color={colors.text} />
                      <View
                        style={[
                          styles.colorBar,
                          {
                            backgroundColor:
                              formats.highlightColor && formats.highlightColor !== 'transparent'
                                ? formats.highlightColor
                                : 'transparent',
                            borderWidth:
                              formats.highlightColor && formats.highlightColor !== 'transparent'
                                ? 0
                                : 0.5,
                            borderColor: colors.textTertiary,
                          },
                        ]}
                      />
                    </View>
                  </Pressable>
                </View>

                {/* Font Color */}
                <View ref={colorRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(colorRef, 'fontColor')}
                    style={[
                      styles.iconTool,
                      activePopoverKey === 'fontColor' ? { backgroundColor: activeBg } : null,
                    ]}>
                    <View style={styles.barIconWrap}>
                      <Text style={[styles.fmtChar, { color: colors.text, lineHeight: 18 }]}>
                        A
                      </Text>
                      <View
                        style={[
                          styles.colorBar,
                          {
                            backgroundColor:
                              formats.textColor && formats.textColor !== 'transparent'
                                ? formats.textColor
                                : '#DC2626',
                          },
                        ]}
                      />
                    </View>
                  </Pressable>
                </View>

                {/* More Formatting */}
                <View ref={moreFmtRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(moreFmtRef, 'moreFormatting')}
                    style={[
                      styles.textDropdownTool,
                      activePopoverKey === 'moreFormatting' ? { backgroundColor: activeBg } : null,
                    ]}>
                    <Text style={[styles.subScriptGlyph, { color: colors.text }]}>
                      X<Text style={styles.subTiny}>₂</Text>
                    </Text>
                    <Text style={[styles.toolLabel, { color: colors.text }]}>
                      More Formatting
                    </Text>
                  </Pressable>
                </View>

                {/* Styles (A with bar + caret) */}
                <View ref={stylesRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(stylesRef, 'styles')}
                    style={[
                      styles.splitIconTool,
                      activePopoverKey === 'styles' ? { backgroundColor: activeBg } : null,
                    ]}>
                    <View style={styles.barIconWrap}>
                      <Text style={[styles.fmtChar, { color: colors.text, lineHeight: 18 }]}>
                        A
                      </Text>
                      <View style={[styles.colorBar, { backgroundColor: '#111827' }]} />
                    </View>
                    <Ionicons name="caret-down" size={9} color={colors.textSecondary} />
                  </Pressable>
                </View>

                <View style={[styles.divider, { backgroundColor: inputBorder }]} />

                {/* Bullets */}
                <View ref={bulletsRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(bulletsRef, 'bullets')}
                    style={[
                      styles.iconTool,
                      activePopoverKey === 'bullets' || formats.list === 'bullet'
                        ? { backgroundColor: activeBg }
                        : null,
                    ]}>
                    <Ionicons name="list-outline" size={20} color={colors.text} />
                  </Pressable>
                </View>

                {/* Numbering */}
                <View ref={numberingRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(numberingRef, 'numbering')}
                    style={[
                      styles.iconTool,
                      activePopoverKey === 'numbering' || formats.list === 'ordered'
                        ? { backgroundColor: activeBg }
                        : null,
                    ]}>
                    <View style={styles.numberedGlyph}>
                      <View style={styles.numCol}>
                        <Text style={[styles.numDot, { color: '#185ABD' }]}>1</Text>
                        <Text style={[styles.numDot, { color: '#185ABD' }]}>2</Text>
                        <Text style={[styles.numDot, { color: '#185ABD' }]}>3</Text>
                      </View>
                      <View style={styles.linesCol}>
                        <View style={[styles.tinyBar, { backgroundColor: colors.text }]} />
                        <View style={[styles.tinyBar, { backgroundColor: colors.text }]} />
                        <View style={[styles.tinyBar, { backgroundColor: colors.text }]} />
                      </View>
                    </View>
                  </Pressable>
                </View>

                {/* Alignment */}
                <View ref={alignRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(alignRef, 'alignment')}
                    accessibilityRole="button"
                    accessibilityLabel={`Alignment: ${formats.align}`}
                    style={[
                      styles.iconTool,
                      activePopoverKey === 'alignment' ? { backgroundColor: activeBg } : null,
                    ]}>
                    <AlignLinesIcon align={formats.align} color={colors.text} width={18} />
                  </Pressable>
                </View>

                {/* Paragraph */}
                <View ref={paraRef} collapsable={false}>
                  <Pressable
                    disabled={readOnly}
                    onPress={() => measureAndOpen(paraRef, 'paragraph')}
                    style={[
                      styles.splitIconTool,
                      activePopoverKey === 'paragraph' ? { backgroundColor: activeBg } : null,
                    ]}>
                    <Ionicons name="reorder-four-outline" size={18} color={colors.text} />
                    <Text style={[styles.pilcrowMini, { color: colors.text }]}>¶</Text>
                    <Ionicons name="caret-down" size={9} color={colors.textSecondary} />
                  </Pressable>
                </View>

                {/* Clear Format / Format Painter */}
                <Pressable
                  disabled={readOnly}
                  onPress={() =>
                    onCommand({
                      type: formats.hasFormatClip ? 'applyFormat' : 'clearFormatting',
                    })
                  }
                  style={[
                    styles.iconTool,
                    formats.hasFormatClip ? { backgroundColor: activeBg } : null,
                  ]}>
                  <View style={styles.painterGlyph}>
                    <Text style={[styles.fmtChar, { color: colors.text }]}>A</Text>
                    <Ionicons
                      name={formats.hasFormatClip ? 'brush' : 'brush-outline'}
                      size={11}
                      color="#185ABD"
                      style={{ marginLeft: -4, marginTop: 6 }}
                    />
                  </View>
                </Pressable>

                {/* Find */}
                <Pressable onPress={onOpenFind} style={styles.iconTool}>
                  <Ionicons name="search-outline" size={19} color={colors.text} />
                </Pressable>
              </>
            ) : null}

            {/* INSERT TAB */}
            {activeTab === 'insert' ? (
              <>
                <RibbonChip
                  icon="document-outline"
                  label="Blank Page"
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'insertPageBreak' })}
                />
                <View ref={tableRef} collapsable={false}>
                  <RibbonChip
                    icon="grid-outline"
                    label="Table"
                    hasCaret
                    active={activePopoverKey === 'table'}
                    disabled={readOnly}
                    onPress={() => measureAndOpen(tableRef, 'table')}
                  />
                </View>
                <RibbonChip
                  icon="image-outline"
                  label="Pictures"
                  disabled={readOnly}
                  onPress={() => onPickImage('library')}
                />
                <RibbonChip
                  icon="camera-outline"
                  label="Camera"
                  disabled={readOnly}
                  onPress={() => onPickImage('camera')}
                />
                <View ref={shapesRef} collapsable={false}>
                  <RibbonChip
                    icon="shapes-outline"
                    label="Shapes"
                    hasCaret
                    active={activePopoverKey === 'shapes'}
                    disabled={readOnly}
                    onPress={() => measureAndOpen(shapesRef, 'shapes')}
                  />
                </View>
                <RibbonChip
                  icon="create-outline"
                  label="Text Box"
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'insertTextBox' })}
                />
                <View ref={linkRef} collapsable={false}>
                  <RibbonChip
                    icon="link-outline"
                    label="Link"
                    hasCaret
                    active={activePopoverKey === 'link'}
                    disabled={readOnly}
                    onPress={() => measureAndOpen(linkRef, 'link')}
                  />
                </View>
                <View ref={commentRef} collapsable={false}>
                  <RibbonChip
                    icon="chatbubble-ellipses-outline"
                    label="Comment"
                    hasCaret
                    active={activePopoverKey === 'comment'}
                    disabled={readOnly}
                    onPress={() => measureAndOpen(commentRef, 'comment')}
                  />
                </View>
                <RibbonChip
                  icon="remove-outline"
                  label="Divider"
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'insertDivider' })}
                />
                <RibbonChip
                  icon="information-circle-outline"
                  label="Callout"
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'insertCallout', tone: 'info' })}
                />
                <RibbonChip
                  icon="calendar-outline"
                  label="Date"
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'insertDate' })}
                />
                <View ref={symbolsRef} collapsable={false}>
                  <RibbonChip
                    icon="logo-euro"
                    label="Symbols"
                    hasCaret
                    active={activePopoverKey === 'symbols'}
                    disabled={readOnly}
                    onPress={() => measureAndOpen(symbolsRef, 'symbols')}
                  />
                </View>
              </>
            ) : null}

            {/* DRAW TAB */}
            {activeTab === 'draw' ? (
              <>
                <RibbonChip
                  icon="hand-left-outline"
                  label={drawMode ? 'Drawing ON' : 'Draw with Touch'}
                  active={drawMode}
                  primary={drawMode}
                  disabled={readOnly}
                  onPress={() => onSetDrawState({ enabled: !drawMode })}
                />
                <RibbonChip
                  icon="pencil-outline"
                  label="Pen"
                  active={drawMode && drawTool === 'pen'}
                  disabled={readOnly}
                  onPress={() => onSetDrawState({ enabled: true, tool: 'pen' })}
                />
                <RibbonChip
                  icon="color-wand-outline"
                  label="Highlighter"
                  active={drawMode && drawTool === 'highlighter'}
                  disabled={readOnly}
                  onPress={() => onSetDrawState({ enabled: true, tool: 'highlighter' })}
                />
                <RibbonChip
                  icon="bandage-outline"
                  label="Eraser"
                  active={drawMode && drawTool === 'eraser'}
                  disabled={readOnly}
                  onPress={() => onSetDrawState({ enabled: true, tool: 'eraser' })}
                />
                <View style={[styles.divider, { backgroundColor: inputBorder }]} />
                {WORD_DRAW_COLORS.map((hex) => (
                  <Pressable
                    key={hex}
                    disabled={readOnly}
                    onPress={() => onSetDrawState({ enabled: true, color: hex })}
                    style={[
                      styles.drawSwatch,
                      {
                        backgroundColor: hex,
                        borderColor: drawColor === hex ? '#185ABD' : inputBorder,
                        borderWidth: drawColor === hex ? 2.5 : 1,
                      },
                    ]}
                  />
                ))}
                <View style={[styles.divider, { backgroundColor: inputBorder }]} />
                {DRAW_WIDTHS.map((w) => (
                  <Pressable
                    key={w}
                    disabled={readOnly}
                    onPress={() => onSetDrawState({ enabled: true, width: w })}
                    style={[
                      styles.widthChip,
                      {
                        backgroundColor: drawWidth === w ? activeBg : inputBg,
                        borderColor: inputBorder,
                      },
                    ]}>
                    <Text style={[styles.toolLabel, { color: colors.text }]}>{w}px</Text>
                  </Pressable>
                ))}
                <RibbonChip
                  icon="arrow-undo-outline"
                  label="Undo Ink"
                  disabled={!drawMode || readOnly}
                  onPress={() => onCommand({ type: 'undoDrawStroke' })}
                />
                <RibbonChip
                  icon="trash-outline"
                  label="Clear"
                  disabled={!drawMode || readOnly}
                  onPress={() => onCommand({ type: 'clearDrawCanvas' })}
                />
                <RibbonChip
                  icon="checkmark-circle-outline"
                  label="Insert Ink"
                  primary
                  disabled={!drawMode || readOnly}
                  onPress={() => onCommand({ type: 'commitDrawCanvas' })}
                />
              </>
            ) : null}

            {/* LAYOUT TAB */}
            {activeTab === 'layout' ? (
              <>
                <View ref={marginsRef} collapsable={false}>
                  <RibbonChip
                    icon="albums-outline"
                    label={`Margins: ${pageMargins}`}
                    hasCaret
                    active={activePopoverKey === 'margins'}
                    onPress={() => measureAndOpen(marginsRef, 'margins')}
                  />
                </View>
                <View ref={orientRef} collapsable={false}>
                  <RibbonChip
                    icon={
                      pageOrientation === 'landscape'
                        ? 'phone-landscape-outline'
                        : 'phone-portrait-outline'
                    }
                    label={pageOrientation === 'landscape' ? 'Landscape' : 'Portrait'}
                    hasCaret
                    active={activePopoverKey === 'orientation'}
                    onPress={() => measureAndOpen(orientRef, 'orientation')}
                  />
                </View>
                <View ref={pageSizeRef} collapsable={false}>
                  <RibbonChip
                    icon="document-text-outline"
                    label={`Size: ${pageSize.toUpperCase()}`}
                    hasCaret
                    active={activePopoverKey === 'pageSize'}
                    onPress={() => measureAndOpen(pageSizeRef, 'pageSize')}
                  />
                </View>
                <View ref={colsRef} collapsable={false}>
                  <RibbonChip
                    icon="newspaper-outline"
                    label={`Columns: ${pageColumns}`}
                    hasCaret
                    active={activePopoverKey === 'columns'}
                    onPress={() => measureAndOpen(colsRef, 'columns')}
                  />
                </View>
                <RibbonChip
                  icon="cut-outline"
                  label="Page Break"
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'insertPageBreak' })}
                />
                <RibbonChip
                  icon="return-up-back-outline"
                  label="Indent -"
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'outdent' })}
                />
                <RibbonChip
                  icon="return-down-forward-outline"
                  label="Indent +"
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'indent' })}
                />
                <RibbonChip
                  icon="swap-vertical-outline"
                  label={formats.spaceAfter ? 'No Space After' : 'Add Space After'}
                  disabled={readOnly}
                  onPress={() => onCommand({ type: 'toggleSpaceAfter' })}
                />
              </>
            ) : null}

            {/* REVIEW TAB */}
            {activeTab === 'review' ? (
              <>
                <RibbonChip
                  icon="sparkles"
                  label="AI Enhance Layout"
                  primary
                  disabled={readOnly}
                  onPress={onTriggerEnhance}
                />
                <RibbonChip
                  icon="checkmark-done-outline"
                  label="Spelling & Grammar"
                  disabled={readOnly}
                  onPress={() => onTriggerAi('grammar')}
                />
                <RibbonChip
                  icon="sparkles-outline"
                  label="AI Rewrite"
                  disabled={readOnly}
                  onPress={() => onTriggerAi('rewrite')}
                />
                <RibbonChip
                  icon="list-outline"
                  label="Summarize"
                  disabled={readOnly}
                  onPress={() => onTriggerAi('summarize')}
                />
                <RibbonChip
                  icon={isSpeaking ? 'stop-circle-outline' : 'volume-high-outline'}
                  label={isSpeaking ? 'Stop Reading' : 'Read Aloud'}
                  active={isSpeaking}
                  onPress={onToggleReadAloud}
                />
                <View ref={reviewCommentRef} collapsable={false}>
                  <RibbonChip
                    icon="chatbubble-ellipses-outline"
                    label="New Comment"
                    hasCaret
                    active={activePopoverKey === 'comment'}
                    disabled={readOnly}
                    onPress={() => measureAndOpen(reviewCommentRef, 'comment')}
                  />
                </View>
                <View ref={wordCountRef} collapsable={false}>
                  <RibbonChip
                    icon="stats-chart-outline"
                    label={`Word Count (${stats.wordCount})`}
                    active={activePopoverKey === 'wordCount'}
                    onPress={() => measureAndOpen(wordCountRef, 'wordCount')}
                  />
                </View>
              </>
            ) : null}

            {/* VIEW TAB */}
            {activeTab === 'view' ? (
              <>
                <RibbonChip
                  icon="document-text-outline"
                  label="Print Layout"
                  active={layoutMode === 'print'}
                  onPress={() => onSetLayoutMode('print')}
                />
                <RibbonChip
                  icon="phone-portrait-outline"
                  label="Mobile View"
                  active={layoutMode === 'reflow'}
                  onPress={() => onSetLayoutMode('reflow')}
                />
                <RibbonChip
                  icon={userReadOnly ? 'lock-closed-outline' : 'create-outline'}
                  label={userReadOnly ? 'Read-Only' : 'Edit Mode'}
                  active={userReadOnly}
                  onPress={() => onSetUserReadOnly(!userReadOnly)}
                />
                <RibbonChip
                  icon="options-outline"
                  label="Ruler"
                  active={showRuler}
                  onPress={() => onSetShowRuler(!showRuler)}
                />
                <RibbonChip
                  icon="code-slash-outline"
                  label="Marks (¶)"
                  active={showFormattingMarks}
                  onPress={() => onSetShowFormattingMarks(!showFormattingMarks)}
                />
                <RibbonChip
                  icon="remove-circle-outline"
                  label="Zoom -"
                  onPress={() => onSetZoomScale(Math.max(0.65, zoomScale - 0.1))}
                />
                <RibbonChip
                  icon="scan-outline"
                  label={`${Math.round(zoomScale * 100)}%`}
                  onPress={() => onSetZoomScale(1)}
                />
                <RibbonChip
                  icon="add-circle-outline"
                  label="Zoom +"
                  onPress={() => onSetZoomScale(Math.min(1.6, zoomScale + 0.1))}
                />
                <RibbonChip
                  icon="search-outline"
                  label="Find"
                  onPress={onOpenFind}
                />
              </>
            ) : null}
          </ScrollView>

          {/* Right Collapse Chevron (matching screenshot ^) */}
          <Pressable
            onPress={() => setIsCollapsed(true)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Collapse ribbon"
            style={[styles.collapseBtn, { borderLeftColor: inputBorder }]}>
            <Ionicons name="chevron-up" size={16} color={colors.textSecondary} />
          </Pressable>
        </View>
      ) : (
        <Pressable
          onPress={() => setIsCollapsed(false)}
          style={[styles.collapsedStrip, { backgroundColor: ribbonBg }]}>
          <Ionicons name="chevron-down" size={14} color={colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}

function RibbonChip({
  icon,
  label,
  active = false,
  primary = false,
  hasCaret = false,
  disabled = false,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  active?: boolean;
  primary?: boolean;
  hasCaret?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { colors, isDark } = useAppTheme();
  const bg = primary
    ? '#185ABD'
    : active
      ? isDark
        ? '#334155'
        : '#D9E1F2'
      : 'transparent';
  const fg = primary ? '#FFFFFF' : colors.text;

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.ribbonChip,
        { backgroundColor: bg, opacity: disabled ? 0.42 : 1 },
      ]}>
      <Ionicons name={icon} size={16} color={primary ? '#FFFFFF' : active ? '#185ABD' : colors.text} />
      <Text style={[styles.toolLabel, { color: fg }]} numberOfLines={1}>
        {label}
      </Text>
      {hasCaret ? <Ionicons name="caret-down" size={9} color={fg} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tabStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingTop: 1,
    justifyContent: 'space-between',
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  tabItem: {
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  fileTabActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  tabLabel: {
    fontSize: 12.5,
  },
  quickIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingLeft: 6,
  },
  enhancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 4,
  },
  enhancePillText: {
    color: '#185ABD',
    fontSize: 11.5,
    fontWeight: '700',
  },
  quickBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ribbonBody: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  toolsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 4,
  },
  dropdownBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 30,
    paddingHorizontal: 7,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 2,
    gap: 4,
  },
  fontBox: {
    width: 88,
  },
  sizeBox: {
    width: 48,
  },
  boxText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  iconTool: {
    minWidth: 32,
    height: 30,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  splitIconTool: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    borderRadius: 2,
    paddingHorizontal: 5,
    gap: 2,
  },
  textDropdownTool: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    borderRadius: 2,
    paddingHorizontal: 7,
    gap: 4,
  },
  fmtChar: {
    fontSize: 15.5,
  },
  subScriptGlyph: {
    fontSize: 14,
    fontWeight: '600',
  },
  subTiny: {
    fontSize: 9.5,
  },
  toolLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  barIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorBar: {
    width: 15,
    height: 3,
    marginTop: 1,
    borderRadius: 1,
  },
  numberedGlyph: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  numCol: {
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 7,
  },
  numDot: {
    fontSize: 6.5,
    fontWeight: '800',
    lineHeight: 7,
  },
  linesCol: {
    gap: 3,
    justifyContent: 'center',
  },
  tinyBar: {
    width: 12,
    height: 1.5,
    borderRadius: 1,
  },
  pilcrowMini: {
    fontSize: 12,
    fontWeight: '700',
  },
  painterGlyph: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ribbonChip: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    paddingHorizontal: 9,
    borderRadius: 3,
    gap: 5,
  },
  divider: {
    width: 1,
    height: 20,
    marginHorizontal: 3,
  },
  drawSwatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  widthChip: {
    height: 26,
    paddingHorizontal: 7,
    borderRadius: 3,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collapseBtn: {
    width: 28,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: StyleSheet.hairlineWidth,
  },
  collapsedStrip: {
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
