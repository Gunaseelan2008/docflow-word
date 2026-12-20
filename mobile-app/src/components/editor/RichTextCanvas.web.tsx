import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';

import {
  EditorAppearanceConfig,
  EditorCommand,
  FindState,
  RichTextCanvasRef,
} from '@/components/editor/editorBridgeTypes';
import { buildEditorBootstrapHtml } from '@/components/editor/richEditorHtml';
import { useAppTheme } from '@/theme';
import {
  ActiveFormats,
  LayoutMode,
  PageMarginPreset,
  PageOrientation,
  PageSizePreset,
} from '@/types/document';

interface RichTextCanvasProps {
  docId: string;
  initialHtml: string;
  layoutMode: LayoutMode;
  pageMargins: PageMarginPreset;
  pageOrientation?: PageOrientation;
  pageSize?: PageSizePreset;
  pageColumns?: 1 | 2 | 3;
  showFormattingMarks?: boolean;
  zoomScale: number;
  readOnly: boolean;
  onChangeHtml: (html: string) => void;
  onFormatsChange: (formats: Partial<ActiveFormats>) => void;
  onFocusChange?: (focused: boolean) => void;
  onFindResult?: (result: FindState) => void;
  onDrawCommitted?: () => void;
  onPageCountChange?: (count: number) => void;
  onZoomChange?: (scale: number) => void;
}

interface BridgeWindow extends Window {
  __DOCFLOW_BRIDGE__?: {
    runCommand: (cmd: EditorCommand) => void;
    applyAppearance: (cfg: EditorAppearanceConfig) => void;
    setHtml: (html: string) => void;
  };
}

export const RichTextCanvas = forwardRef<RichTextCanvasRef, RichTextCanvasProps>(
  function RichTextCanvas(
    {
      docId,
      initialHtml,
      layoutMode,
      pageMargins,
      pageOrientation = 'portrait',
      pageSize = 'a4',
      pageColumns = 1,
      showFormattingMarks = false,
      zoomScale,
      readOnly,
      onChangeHtml,
      onFormatsChange,
      onFocusChange,
      onFindResult,
      onDrawCommitted,
      onPageCountChange,
      onZoomChange,
    },
    ref
  ) {
    const { isDark, colors } = useAppTheme();
    const iframeRef = useRef<HTMLIFrameElement | null>(null);
    const pendingSnapshotsRef = useRef<Map<string, (html: string) => void>>(new Map());
    const [viewportWidth, setViewportWidth] = useState(720);
    const [isReady, setIsReady] = useState(false);

    const bootstrapHtml = useMemo(
      () =>
        buildEditorBootstrapHtml(initialHtml, {
          isDark,
          layoutMode,
          pageMargins,
          pageOrientation,
          pageSize,
          pageColumns,
          showFormattingMarks,
          zoomScale,
          readOnly,
          viewportWidth,
        }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [docId]
    );

    const getBridge = useCallback(() => {
      const win = iframeRef.current?.contentWindow as BridgeWindow | null | undefined;
      return win?.__DOCFLOW_BRIDGE__;
    }, []);

    useEffect(() => {
      if (!isReady) return;
      getBridge()?.applyAppearance({
        isDark,
        layoutMode,
        pageMargins,
        pageOrientation,
        pageSize,
        pageColumns,
        showFormattingMarks,
        zoomScale,
        readOnly,
        viewportWidth,
      });
    }, [
      isReady,
      isDark,
      layoutMode,
      pageMargins,
      pageOrientation,
      pageSize,
      pageColumns,
      showFormattingMarks,
      zoomScale,
      readOnly,
      viewportWidth,
      getBridge,
    ]);

    useEffect(() => {
      const onWindowMessage = (event: MessageEvent) => {
        if (event.source !== iframeRef.current?.contentWindow) return;
        try {
          const msg = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
          if (msg.type === 'EDITOR_READY') {
            setIsReady(true);
            return;
          }
          if (msg.type === 'HTML_SNAPSHOT') {
            const resolver = pendingSnapshotsRef.current.get(String(msg.requestId ?? ''));
            if (resolver) {
              pendingSnapshotsRef.current.delete(String(msg.requestId ?? ''));
              resolver(typeof msg.html === 'string' ? msg.html : '');
            }
            return;
          }
          if (msg.type === 'EDITOR_FOCUS') {
            onFocusChange?.(Boolean(msg.focused));
            return;
          }
          if (msg.type === 'FIND_RESULT') {
            onFindResult?.({
              query: String(msg.query ?? ''),
              totalMatches: Number(msg.totalMatches ?? 0),
            });
            return;
          }
          if (msg.type === 'DRAW_COMMITTED') {
            onDrawCommitted?.();
            return;
          }
          if (msg.type === 'PAGE_COUNT') {
            const count = Number(msg.pageCount);
            if (Number.isFinite(count) && count >= 1) {
              onPageCountChange?.(Math.round(count));
            }
            return;
          }
          if (msg.type === 'ZOOM_CHANGED') {
            const scale = Number(msg.zoomScale);
            if (Number.isFinite(scale) && scale > 0) {
              onZoomChange?.(scale);
            }
            return;
          }
          if (msg.type === 'EDITOR_STATE') {
            if (msg.formats) onFormatsChange(msg.formats);
            if (typeof msg.html === 'string') onChangeHtml(msg.html);
          }
        } catch {
          // Ignore invalid messages.
        }
      };

      window.addEventListener('message', onWindowMessage);
      return () => window.removeEventListener('message', onWindowMessage);
    }, [
      onChangeHtml,
      onDrawCommitted,
      onFindResult,
      onFocusChange,
      onFormatsChange,
      onPageCountChange,
      onZoomChange,
    ]);

    useImperativeHandle(
      ref,
      () => ({
        runCommand: (command) => getBridge()?.runCommand(command),
        setHtml: (html) => getBridge()?.setHtml(html),
        getLatestHtml: () =>
          new Promise<string>((resolve) => {
            const requestId = `snap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
            const timer = setTimeout(() => {
              const fn = pendingSnapshotsRef.current.get(requestId);
              if (fn) {
                pendingSnapshotsRef.current.delete(requestId);
                resolve('');
              }
            }, 300);
            pendingSnapshotsRef.current.set(requestId, (htmlValue: string) => {
              clearTimeout(timer);
              resolve(htmlValue);
            });
            getBridge()?.runCommand({ type: 'requestSnapshot', requestId });
          }),
        focus: () => getBridge()?.runCommand({ type: 'focus' }),
        blur: () => getBridge()?.runCommand({ type: 'blur' }),
      }),
      [getBridge]
    );

    const handleLayout = useCallback((event: LayoutChangeEvent) => {
      const nextWidth = Math.round(event.nativeEvent.layout.width);
      if (nextWidth > 0) setViewportWidth(nextWidth);
    }, []);

    return (
      <View
        onLayout={handleLayout}
        style={[
          styles.container,
          {
            backgroundColor:
              layoutMode === 'print'
                ? isDark
                  ? '#0B0F17'
                  : '#E5E7EB'
                : colors.surface,
          },
        ]}>
        <iframe
          ref={iframeRef}
          title="DocFlow Rich Text Editor"
          srcDoc={bootstrapHtml}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            backgroundColor: 'transparent',
          }}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
