import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Print from 'expo-print';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AiAssistSheet } from '@/components/editor/AiAssistSheet';
import { AiEnhanceSheet } from '@/components/editor/AiEnhanceSheet';
import { DocumentRuler } from '@/components/editor/DocumentRuler';
import { EditorCommand, FindState, RichTextCanvasRef } from '@/components/editor/editorBridgeTypes';
import { EditorHeader } from '@/components/editor/EditorHeader';
import { ExportSheet } from '@/components/editor/ExportSheet';
import { FindReplaceBar } from '@/components/editor/FindReplaceBar';
import { FormatRibbonSheet } from '@/components/editor/FormatRibbonSheet';
import { KeyboardToolbar } from '@/components/editor/KeyboardToolbar';
import { PrintZoomBar } from '@/components/editor/PrintZoomBar';
import {
  ActiveRibbonPopover,
  RibbonPopoverKey,
  RibbonPopovers,
} from '@/components/editor/RibbonPopovers';
import { RichTextCanvas } from '@/components/editor/RichTextCanvas';
import { TopRibbonBar } from '@/components/editor/TopRibbonBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useDocuments } from '@/context/DocumentsContext';
import { useDebouncedSave } from '@/hooks/useDebouncedSave';
import { useKeyboard } from '@/hooks/useKeyboard';
import { buildPrintableHtml } from '@/services/exportPdf';
import { useEditorStore } from '@/store/useEditorStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useAppTheme } from '@/theme';
import { ActiveFormats, AiAction, DrawTool, RibbonTabKey } from '@/types/document';
import { computeWordCount } from '@/utils/docHelpers';
import { triggerHaptic } from '@/utils/haptics';
import { computeEditorStats, stripHtmlToMultilineText } from '@/utils/htmlHelpers';

export default function EditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { docs, saveDocument, createDocumentFromTemplate, duplicateDocument } = useDocuments();

  const doc = useMemo(() => docs.find((d) => d.id === id) ?? null, [docs, id]);
  const readOnly = doc?.sharedPermission === 'view';

  const settings = useSettingsStore((s) => s.settings);
  const keyboard = useKeyboard();
  const { width } = useWindowDimensions();

  const layoutMode = useEditorStore((s) => s.layoutMode);
  const zoomScale = useEditorStore((s) => s.zoomScale);
  const pageCount = useEditorStore((s) => s.pageCount);
  const pageMargins = useEditorStore((s) => s.pageMargins);
  const pageOrientation = useEditorStore((s) => s.pageOrientation);
  const pageSize = useEditorStore((s) => s.pageSize);
  const pageColumns = useEditorStore((s) => s.pageColumns);
  const showRuler = useEditorStore((s) => s.showRuler);
  const showFormattingMarks = useEditorStore((s) => s.showFormattingMarks);
  const userReadOnly = useEditorStore((s) => s.userReadOnly);
  const forceTopRibbon = useEditorStore((s) => s.forceTopRibbon);
  const drawMode = useEditorStore((s) => s.drawMode);
  const drawTool = useEditorStore((s) => s.drawTool);
  const drawColor = useEditorStore((s) => s.drawColor);
  const drawWidth = useEditorStore((s) => s.drawWidth);
  const isRibbonOpen = useEditorStore((s) => s.isRibbonOpen);
  const ribbonTab = useEditorStore((s) => s.ribbonTab);
  const ribbonSnapIndex = useEditorStore((s) => s.ribbonSnapIndex);
  const activeFormats = useEditorStore((s) => s.activeFormats);
  const stats = useEditorStore((s) => s.stats);
  const saveStatus = useEditorStore((s) => s.saveStatus);
  const isFindReplaceOpen = useEditorStore((s) => s.isFindReplaceOpen);
  const isAiSheetOpen = useEditorStore((s) => s.isAiSheetOpen);
  const isEnhanceSheetOpen = useEditorStore((s) => s.isEnhanceSheetOpen);
  const isExportSheetOpen = useEditorStore((s) => s.isExportSheetOpen);

  const useTopRibbon = width >= 500 || forceTopRibbon;
  const effectiveReadOnly = Boolean(readOnly || userReadOnly);

  const setLayoutMode = useEditorStore((s) => s.setLayoutMode);
  const toggleLayoutMode = useEditorStore((s) => s.toggleLayoutMode);
  const setZoomScale = useEditorStore((s) => s.setZoomScale);
  const stepZoom = useEditorStore((s) => s.stepZoom);
  const setPageCount = useEditorStore((s) => s.setPageCount);
  const setPageMargins = useEditorStore((s) => s.setPageMargins);
  const setPageOrientation = useEditorStore((s) => s.setPageOrientation);
  const setPageSize = useEditorStore((s) => s.setPageSize);
  const setPageColumns = useEditorStore((s) => s.setPageColumns);
  const setShowRuler = useEditorStore((s) => s.setShowRuler);
  const setShowFormattingMarks = useEditorStore((s) => s.setShowFormattingMarks);
  const setUserReadOnly = useEditorStore((s) => s.setUserReadOnly);
  const setForceTopRibbon = useEditorStore((s) => s.setForceTopRibbon);
  const setDrawMode = useEditorStore((s) => s.setDrawMode);
  const setDrawTool = useEditorStore((s) => s.setDrawTool);
  const setDrawColor = useEditorStore((s) => s.setDrawColor);
  const setDrawWidth = useEditorStore((s) => s.setDrawWidth);
  const openRibbon = useEditorStore((s) => s.openRibbon);
  const closeRibbon = useEditorStore((s) => s.closeRibbon);
  const setRibbonTab = useEditorStore((s) => s.setRibbonTab);
  const setRibbonSnapIndex = useEditorStore((s) => s.setRibbonSnapIndex);
  const setActiveFormats = useEditorStore((s) => s.setActiveFormats);
  const setStats = useEditorStore((s) => s.setStats);
  const setSaveStatus = useEditorStore((s) => s.setSaveStatus);
  const setFindReplaceOpen = useEditorStore((s) => s.setFindReplaceOpen);
  const setAiSheetOpen = useEditorStore((s) => s.setAiSheetOpen);
  const setEnhanceSheetOpen = useEditorStore((s) => s.setEnhanceSheetOpen);
  const setExportSheetOpen = useEditorStore((s) => s.setExportSheetOpen);
  const resetForDocument = useEditorStore((s) => s.resetForDocument);

  const canvasRef = useRef<RichTextCanvasRef>(null);
  const [title, setTitle] = useState(doc?.title ?? '');
  const [html, setHtml] = useState(doc?.html ?? '<p><br></p>');
  const htmlRef = useRef(html);
  useEffect(() => {
    htmlRef.current = html;
  }, [html]);
  const [findResult, setFindResult] = useState<FindState>({ query: '', totalMatches: 0 });
  const [pendingAiAction, setPendingAiAction] = useState<AiAction | null>(null);
  const [activePopover, setActivePopover] = useState<ActiveRibbonPopover | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const initializedDocIdRef = useRef<string | null>(null);
  const [containerHeight, setContainerHeight] = useState(0);
  const baselineHeightRef = useRef(0);

  const androidKeyboardPad = useMemo(() => {
    if (Platform.OS !== 'android' || !keyboard.isVisible || keyboard.height <= 0) {
      return 0;
    }
    const shrunkBy = Math.max(0, baselineHeightRef.current - containerHeight);
    return Math.max(0, keyboard.height - shrunkBy);
  }, [containerHeight, keyboard.height, keyboard.isVisible]);

  useEffect(() => {
    if (!doc) return;
    if (initializedDocIdRef.current !== doc.id) {
      initializedDocIdRef.current = doc.id;
      setTitle(doc.title);
      setHtml(doc.html || '<p><br></p>');
      resetForDocument({
        layoutMode: settings.defaultLayoutMode,
        pageMargins: settings.defaultPageMargins,
      });
      setStats(computeEditorStats(doc.html));
    }
  }, [doc, resetForDocument, setStats, settings.defaultLayoutMode, settings.defaultPageMargins]);

  const docRef = useRef(doc);
  useEffect(() => {
    docRef.current = doc;
  }, [doc]);

  const { schedule, flush } = useDebouncedSave<{ title: string; html: string }>({
    delayMs: 800,
    onStatusChange: setSaveStatus,
    onSave: async (payload) => {
      const current = docRef.current;
      if (!current || current.sharedPermission === 'view') return;
      await saveDocument({
        ...current,
        title: payload.title.trim() || 'Untitled Document',
        html: payload.html,
        wordCount: computeWordCount(payload.html),
      });
    },
  });

  const handleTitleChange = useCallback(
    (nextTitle: string) => {
      setTitle(nextTitle);
      if (!readOnly) {
        schedule({ title: nextTitle, html });
      }
    },
    [html, readOnly, schedule]
  );

  const handleHtmlChange = useCallback(
    (nextHtml: string) => {
      setHtml(nextHtml);
      setStats(computeEditorStats(nextHtml));
      if (!readOnly) {
        schedule({ title, html: nextHtml });
      }
    },
    [readOnly, schedule, setStats, title]
  );

  const handleFormatsChange = useCallback(
    (patch: Partial<ActiveFormats>) => {
      setActiveFormats(patch);
    },
    [setActiveFormats]
  );

  const handleCommand = useCallback(
    (cmd: EditorCommand) => {
      triggerHaptic('selection', settings.hapticsEnabled);
      if (cmd.type === 'setFontFamily') {
        setActiveFormats({ fontFamily: cmd.fontFamily });
      } else if (cmd.type === 'setFontSize') {
        setActiveFormats({ fontSize: cmd.fontSize });
      } else if (cmd.type === 'setLineSpacing') {
        setActiveFormats({ lineSpacing: cmd.lineSpacing });
      } else if (cmd.type === 'setAlign') {
        setActiveFormats({ align: cmd.align });
      }
      canvasRef.current?.runCommand(cmd);
    },
    [setActiveFormats, settings.hapticsEnabled]
  );

  const handleBack = useCallback(async () => {
    await flush();
    router.back();
  }, [flush, router]);

  const handleToggleLayout = useCallback(() => {
    triggerHaptic('light', settings.hapticsEnabled);
    toggleLayoutMode();
  }, [settings.hapticsEnabled, toggleLayoutMode]);

  const dismissEditorKeyboard = useCallback(() => {
    Keyboard.dismiss();
    canvasRef.current?.blur();
  }, []);

  const handleToggleRibbon = useCallback(() => {
    triggerHaptic('light', settings.hapticsEnabled);
    if (isRibbonOpen) {
      closeRibbon();
    } else {
      dismissEditorKeyboard();
      openRibbon(ribbonTab, 0);
    }
  }, [closeRibbon, dismissEditorKeyboard, isRibbonOpen, openRibbon, ribbonTab, settings.hapticsEnabled]);

  const handleOpenRibbonTab = useCallback(
    (tab: RibbonTabKey) => {
      triggerHaptic('light', settings.hapticsEnabled);
      dismissEditorKeyboard();
      openRibbon(tab, 0);
    },
    [dismissEditorKeyboard, openRibbon, settings.hapticsEnabled]
  );

  const syncLatestHtml = useCallback(async () => {
    const snap = await canvasRef.current?.getLatestHtml();
    if (typeof snap === 'string' && snap.trim().length > 0) {
      htmlRef.current = snap;
      setHtml(snap);
      return snap;
    }
    return htmlRef.current;
  }, []);

  const handleOpenAi = useCallback(
    async (action?: AiAction) => {
      triggerHaptic('light', settings.hapticsEnabled);
      const wasKbdOpen = keyboard.isVisible;
      await syncLatestHtml();
      dismissEditorKeyboard();
      closeRibbon();
      setActivePopover(null);
      setPendingAiAction(action ?? null);
      if (wasKbdOpen) {
        setTimeout(() => setAiSheetOpen(true), 150);
      } else {
        setAiSheetOpen(true);
      }
    },
    [closeRibbon, dismissEditorKeyboard, keyboard.isVisible, setAiSheetOpen, settings.hapticsEnabled, syncLatestHtml]
  );

  const handleOpenEnhance = useCallback(async () => {
    triggerHaptic('light', settings.hapticsEnabled);
    const wasKbdOpen = keyboard.isVisible;
    await syncLatestHtml();
    dismissEditorKeyboard();
    closeRibbon();
    setActivePopover(null);
    if (wasKbdOpen) {
      setTimeout(() => setEnhanceSheetOpen(true), 150);
    } else {
      setEnhanceSheetOpen(true);
    }
  }, [closeRibbon, dismissEditorKeyboard, keyboard.isVisible, setEnhanceSheetOpen, settings.hapticsEnabled, syncLatestHtml]);

  const handleOpenExport = useCallback(async () => {
    triggerHaptic('light', settings.hapticsEnabled);
    const wasKbdOpen = keyboard.isVisible;
    await syncLatestHtml();
    dismissEditorKeyboard();
    closeRibbon();
    setActivePopover(null);
    await flush();
    if (wasKbdOpen) {
      setTimeout(() => setExportSheetOpen(true), 150);
    } else {
      setExportSheetOpen(true);
    }
  }, [closeRibbon, dismissEditorKeyboard, flush, keyboard.isVisible, setExportSheetOpen, settings.hapticsEnabled, syncLatestHtml]);

  const handleOpenPopover = useCallback(
    (key: RibbonPopoverKey, anchorX: number, anchorY: number) => {
      triggerHaptic('selection', settings.hapticsEnabled);
      setActivePopover((prev) =>
        prev?.key === key ? null : { key, anchorX, anchorY }
      );
    },
    [settings.hapticsEnabled]
  );

  const handleSetDrawState = useCallback(
    (patch: { enabled?: boolean; tool?: DrawTool; color?: string; width?: number }) => {
      const nextEnabled = patch.enabled ?? drawMode;
      const nextTool = patch.tool ?? drawTool;
      const nextColor = patch.color ?? drawColor;
      const nextWidth = patch.width ?? drawWidth;
      setDrawMode(nextEnabled);
      setDrawTool(nextTool);
      setDrawColor(nextColor);
      setDrawWidth(nextWidth);
      if (nextEnabled) {
        Keyboard.dismiss();
      }
      canvasRef.current?.runCommand({
        type: 'setDrawMode',
        enabled: nextEnabled,
        tool: nextTool,
        color: nextColor,
        width: nextWidth,
      });
    },
    [drawColor, drawMode, drawTool, drawWidth, setDrawColor, setDrawMode, setDrawTool, setDrawWidth]
  );

  const handlePickImage = useCallback(
    async (source: 'library' | 'camera') => {
      try {
        const perm =
          source === 'camera'
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            'Permission needed',
            source === 'camera'
              ? 'Please allow camera access to insert photos.'
              : 'Please allow gallery access to insert pictures.'
          );
          return;
        }
        const pickerOpts: ImagePicker.ImagePickerOptions = {
          mediaTypes: ['images'],
          base64: true,
          quality: 0.65,
        };
        const result =
          source === 'camera'
            ? await ImagePicker.launchCameraAsync(pickerOpts)
            : await ImagePicker.launchImageLibraryAsync(pickerOpts);
        if (!result.canceled && result.assets?.[0]?.base64) {
          const asset = result.assets[0];
          const mime = asset.mimeType || 'image/jpeg';
          const dataUri = `data:${mime};base64,${asset.base64}`;
          canvasRef.current?.runCommand({
            type: 'insertImage',
            dataUri,
            alt: asset.fileName || 'Inserted picture',
          });
        }
      } catch (err) {
        Alert.alert(
          'Image Error',
          err instanceof Error ? err.message : 'Could not insert the selected image.'
        );
      }
    },
    []
  );

  const handleToggleReadAloud = useCallback(() => {
    if (isSpeaking) {
      void Speech.stop();
      setIsSpeaking(false);
      return;
    }
    const plain = stripHtmlToMultilineText(html).trim();
    if (!plain) {
      Alert.alert('Nothing to read', 'Type some text in your document first.');
      return;
    }
    setIsSpeaking(true);
    Speech.speak(plain, {
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  }, [html, isSpeaking]);

  useEffect(() => {
    return () => {
      void Speech.stop();
    };
  }, []);

  const handleFileAction = useCallback(
    async (
      action: 'new' | 'save' | 'copy' | 'pdf' | 'docx' | 'print' | 'settings' | 'close'
    ) => {
      if (action === 'save') {
        await flush();
        return;
      }
      if (action === 'close') {
        await handleBack();
        return;
      }
      if (action === 'settings') {
        await flush();
        router.push('/settings');
        return;
      }
      if (action === 'pdf' || action === 'docx') {
        await handleOpenExport();
        return;
      }
      if (action === 'print') {
        dismissEditorKeyboard();
        await flush();
        const printable = buildPrintableHtml(title, html, pageMargins, {
          orientation: pageOrientation,
          pageSize,
        });
        await Print.printAsync({ html: printable });
        return;
      }
      if (action === 'new') {
        await flush();
        const created = await createDocumentFromTemplate('blank');
        router.replace(`/editor/${created.id}`);
        return;
      }
      if (action === 'copy' && doc) {
        await flush();
        await duplicateDocument(doc.id);
        Alert.alert('Copy Saved', 'A duplicate of this document was saved to Recent.');
      }
    },
    [
      createDocumentFromTemplate,
      doc,
      duplicateDocument,
      flush,
      handleBack,
      handleOpenExport,
      html,
      pageMargins,
      pageOrientation,
      pageSize,
      router,
      title,
    ]
  );

  if (!doc) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.fallbackHeader,
            {
              backgroundColor: colors.headerBackground,
              paddingTop: Math.max(insets.top, 10) + 6,
            },
          ]}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Back to home"
            style={styles.fallbackBackBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.headerText} />
          </Pressable>
          <Text style={[styles.fallbackTitle, { color: colors.headerText }]}>
            Document Not Found
          </Text>
        </View>
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="alert-circle-outline"
            title="Document unavailable"
            subtitle="This document may have been deleted or moved."
            actionLabel="Back to Dashboard"
            onActionPress={() => router.replace('/')}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={[
          styles.container,
          { backgroundColor: colors.background, paddingBottom: androidKeyboardPad },
        ]}
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height;
        setContainerHeight(h);
        if (!keyboard.isVisible && h > 0) {
          baselineHeightRef.current = h;
        }
      }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <EditorHeader
        title={title}
        onChangeTitle={handleTitleChange}
        saveStatus={saveStatus}
        wordCount={stats.wordCount}
        readOnly={effectiveReadOnly}
        compact={useTopRibbon}
        showTopRibbonToggle={width < 500}
        isTopRibbonActive={useTopRibbon}
        onToggleTopRibbon={() => setForceTopRibbon(!forceTopRibbon)}
        canUndo={activeFormats.canUndo}
        canRedo={activeFormats.canRedo}
        layoutMode={layoutMode}
        onBack={handleBack}
        onUndo={() => handleCommand({ type: 'undo' })}
        onRedo={() => handleCommand({ type: 'redo' })}
        onToggleLayout={handleToggleLayout}
        onOpenAi={() => handleOpenAi()}
        onOpenExport={handleOpenExport}
      />

      {useTopRibbon ? (
        <TopRibbonBar
          formats={activeFormats}
          stats={stats}
          layoutMode={layoutMode}
          zoomScale={zoomScale}
          pageMargins={pageMargins}
          pageOrientation={pageOrientation}
          pageSize={pageSize}
          pageColumns={pageColumns}
          showRuler={showRuler}
          showFormattingMarks={showFormattingMarks}
          readOnly={effectiveReadOnly}
          userReadOnly={userReadOnly}
          drawMode={drawMode}
          drawTool={drawTool}
          drawColor={drawColor}
          drawWidth={drawWidth}
          isSpeaking={isSpeaking}
          activePopoverKey={activePopover?.key ?? null}
          onOpenPopover={handleOpenPopover}
          onCommand={handleCommand}
          onSaveNow={() => {
            void flush();
          }}
          onSetLayoutMode={(mode) => {
            triggerHaptic('light', settings.hapticsEnabled);
            setLayoutMode(mode);
          }}
          onSetZoomScale={setZoomScale}
          onSetShowRuler={setShowRuler}
          onSetShowFormattingMarks={setShowFormattingMarks}
          onSetUserReadOnly={setUserReadOnly}
          onSetDrawState={handleSetDrawState}
          onPickImage={(source) => {
            void handlePickImage(source);
          }}
          onToggleReadAloud={handleToggleReadAloud}
          onOpenFind={() => setFindReplaceOpen(!isFindReplaceOpen)}
          onTriggerAi={(action) => handleOpenAi(action)}
          onTriggerEnhance={handleOpenEnhance}
          onTriggerExport={() => {
            void handleOpenExport();
          }}
        />
      ) : null}

      {showRuler && useTopRibbon ? <DocumentRuler pageMargins={pageMargins} /> : null}

      {isFindReplaceOpen ? (
        <FindReplaceBar
          totalMatches={findResult.totalMatches}
          readOnly={effectiveReadOnly}
          onFind={(query) => canvasRef.current?.runCommand({ type: 'findQuery', query })}
          onReplaceOne={(query, replacement) =>
            canvasRef.current?.runCommand({ type: 'replaceOne', query, replacement })
          }
          onReplaceAll={(query, replacement) =>
            canvasRef.current?.runCommand({ type: 'replaceAll', query, replacement })
          }
          onClose={() => setFindReplaceOpen(false)}
        />
      ) : null}

      <View style={styles.canvasWrap}>
        <RichTextCanvas
          ref={canvasRef}
          docId={doc.id}
          initialHtml={doc.html || '<p><br></p>'}
          layoutMode={layoutMode}
          pageMargins={pageMargins}
          pageOrientation={pageOrientation}
          pageSize={pageSize}
          pageColumns={pageColumns}
          showFormattingMarks={showFormattingMarks}
          zoomScale={zoomScale}
          readOnly={effectiveReadOnly}
          onChangeHtml={handleHtmlChange}
          onFormatsChange={handleFormatsChange}
          onFocusChange={(focused) => {
            if (focused && isRibbonOpen) {
              closeRibbon();
            }
          }}
          onFindResult={setFindResult}
          onDrawCommitted={() => setDrawMode(false)}
          onPageCountChange={setPageCount}
          onZoomChange={setZoomScale}
        />

        {!drawMode ? (
          <PrintZoomBar
            layoutMode={layoutMode}
            pageCount={pageCount}
            zoomScale={zoomScale}
            onZoomOut={() => stepZoom(-0.15)}
            onZoomReset={() => setZoomScale(1)}
            onZoomIn={() => stepZoom(0.15)}
            onToggleLayout={handleToggleLayout}
          />
        ) : null}
      </View>

      {!useTopRibbon ? (
        <KeyboardToolbar
          formats={activeFormats}
          layoutMode={layoutMode}
          isKeyboardVisible={keyboard.isVisible}
          isRibbonOpen={isRibbonOpen}
          readOnly={Boolean(readOnly)}
          onCommand={handleCommand}
          onToggleRibbon={handleToggleRibbon}
          onOpenRibbonTab={handleOpenRibbonTab}
          onToggleLayout={handleToggleLayout}
          onOpenAi={() => handleOpenAi()}
          onOpenEnhance={handleOpenEnhance}
          onOpenFind={() => setFindReplaceOpen(!isFindReplaceOpen)}
          onDismissKeyboard={dismissEditorKeyboard}
          onFocusEditor={() => {
            closeRibbon();
            canvasRef.current?.focus();
          }}
        />
      ) : null}

      <RibbonPopovers
        popover={activePopover}
        formats={activeFormats}
        stats={stats}
        pageMargins={pageMargins}
        pageOrientation={pageOrientation}
        pageSize={pageSize}
        pageColumns={pageColumns}
        readOnly={effectiveReadOnly}
        onClose={() => setActivePopover(null)}
        onCommand={handleCommand}
        onSetPageMargins={setPageMargins}
        onSetPageOrientation={setPageOrientation}
        onSetPageSize={setPageSize}
        onSetPageColumns={setPageColumns}
        onOpenFind={() => setFindReplaceOpen(!isFindReplaceOpen)}
        onTriggerAi={(action) => handleOpenAi(action)}
        onFileAction={(action) => {
          void handleFileAction(action);
        }}
      />
      </KeyboardAvoidingView>

      {!readOnly && isRibbonOpen ? (
        <FormatRibbonSheet
          isOpen={isRibbonOpen}
          activeTab={ribbonTab}
          snapIndex={ribbonSnapIndex}
          formats={activeFormats}
          stats={stats}
          layoutMode={layoutMode}
          zoomScale={zoomScale}
          pageMargins={pageMargins}
          onChangeTab={setRibbonTab}
          onChangeSnapIndex={setRibbonSnapIndex}
          onClose={closeRibbon}
          onCommand={handleCommand}
          onSetLayoutMode={(mode) => {
            triggerHaptic('light', settings.hapticsEnabled);
            setLayoutMode(mode);
          }}
          onSetZoomScale={setZoomScale}
          onSetPageMargins={setPageMargins}
          onOpenFind={() => setFindReplaceOpen(true)}
          onTriggerAi={(action) => handleOpenAi(action)}
          onTriggerExport={() => {
            void handleOpenExport();
          }}
        />
      ) : null}

      {isExportSheetOpen ? (
        <ExportSheet
          isOpen={isExportSheetOpen}
          title={title}
          html={html}
          pageMargins={pageMargins}
          pageOrientation={pageOrientation}
          pageSize={pageSize}
          onBeforeExport={flush}
          onClose={() => setExportSheetOpen(false)}
        />
      ) : null}

      {!effectiveReadOnly && isAiSheetOpen ? (
        <AiAssistSheet
          isOpen={isAiSheetOpen}
          initialAction={pendingAiAction}
          selectedText={activeFormats.selectedText}
          fullHtml={html}
          onReplaceSelection={(nextHtml) =>
            handleCommand({ type: 'replaceSelection', html: nextHtml })
          }
          onReplaceFullDocument={(nextHtml) =>
            handleCommand({ type: 'replaceDocumentHtml', html: nextHtml })
          }
          onInsertAtCursor={(nextHtml) =>
            handleCommand({ type: 'insertHtmlAtCursor', html: nextHtml })
          }
          onClose={() => {
            setPendingAiAction(null);
            setAiSheetOpen(false);
          }}
        />
      ) : null}

      {!effectiveReadOnly && isEnhanceSheetOpen ? (
        <AiEnhanceSheet
          isOpen={isEnhanceSheetOpen}
          docTitle={title}
          sourceHtml={html}
          onSetAiModifying={(active, label) =>
            canvasRef.current?.runCommand({
              type: 'setAiModifying',
              active,
              label,
            })
          }
          onApplyHtml={(nextHtml, animateReveal) =>
            handleCommand({
              type: 'replaceDocumentHtml',
              html: nextHtml,
              animateReveal,
            })
          }
          onClose={() => {
            canvasRef.current?.runCommand({
              type: 'setAiModifying',
              active: false,
            });
            setEnhanceSheetOpen(false);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  canvasWrap: {
    flex: 1,
    position: 'relative',
  },
  fallbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 10,
  },
  fallbackBackBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
  },
});
