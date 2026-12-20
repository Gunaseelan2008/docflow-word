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
import { WebView, WebViewMessageEvent } from 'react-native-webview';

import {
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
    const webViewRef = useRef<WebView<unknown>>(null);
    const pendingSnapshotsRef = useRef<Map<string, (html: string) => void>>(new Map());
    const [viewportWidth, setViewportWidth] = useState(390);
    const [isReady, setIsReady] = useState(false);

    const bootstrapSource = useMemo(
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
      // Only rebuild bootstrap HTML when switching documents.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [docId]
    );

    const injectBridgeCall = useCallback((script: string) => {
      webViewRef.current?.injectJavaScript(`${script}; true;`);
    }, []);

    useEffect(() => {
      if (!isReady) return;
      const cfg = JSON.stringify({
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
      injectBridgeCall(
        `window.__DOCFLOW_BRIDGE__ && window.__DOCFLOW_BRIDGE__.applyAppearance(${cfg})`
      );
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
      injectBridgeCall,
    ]);

    useImperativeHandle(
      ref,
      () => ({
        runCommand: (command: EditorCommand) => {
          const payload = JSON.stringify(command);
          injectBridgeCall(
            `window.__DOCFLOW_BRIDGE__ && window.__DOCFLOW_BRIDGE__.runCommand(${payload})`
          );
        },
        setHtml: (html: string) => {
          const payload = JSON.stringify(html);
          injectBridgeCall(
            `window.__DOCFLOW_BRIDGE__ && window.__DOCFLOW_BRIDGE__.setHtml(${payload})`
          );
        },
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
            const payload = JSON.stringify({ type: 'requestSnapshot', requestId });
            injectBridgeCall(
              `window.__DOCFLOW_BRIDGE__ && window.__DOCFLOW_BRIDGE__.runCommand(${payload})`
            );
          }),
        focus: () => {
          injectBridgeCall(
            `window.__DOCFLOW_BRIDGE__ && window.__DOCFLOW_BRIDGE__.runCommand({ type: 'focus' })`
          );
        },
        blur: () => {
          injectBridgeCall(
            `window.__DOCFLOW_BRIDGE__ && window.__DOCFLOW_BRIDGE__.runCommand({ type: 'blur' })`
          );
        },
      }),
      [injectBridgeCall]
    );

    const handleMessage = useCallback(
      (event: WebViewMessageEvent) => {
        try {
          const msg = JSON.parse(event.nativeEvent.data);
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
            if (msg.formats) {
              onFormatsChange(msg.formats);
            }
            if (typeof msg.html === 'string') {
              onChangeHtml(msg.html);
            }
          }
        } catch {
          // Ignore malformed bridge messages.
        }
      },
      [
        onChangeHtml,
        onDrawCommitted,
        onFindResult,
        onFocusChange,
        onFormatsChange,
        onPageCountChange,
        onZoomChange,
      ]
    );

    const handleLayout = useCallback((event: LayoutChangeEvent) => {
      const nextWidth = Math.round(event.nativeEvent.layout.width);
      if (nextWidth > 0) {
        setViewportWidth(nextWidth);
      }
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
        <WebView<unknown>
          ref={webViewRef}
          source={{ html: bootstrapSource }}
          originWhitelist={['*']}
          onMessage={handleMessage}
          javaScriptEnabled
          domStorageEnabled
          scrollEnabled
          nestedScrollEnabled
          keyboardDisplayRequiresUserAction={false}
          hideKeyboardAccessoryView
          automaticallyAdjustContentInsets={false}
          showsVerticalScrollIndicator={false}
          style={[
            styles.webview,
            {
              backgroundColor:
                layoutMode === 'print'
                  ? isDark
                    ? '#0B0F17'
                    : '#E5E7EB'
                  : colors.surface,
            },
          ]}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
});
