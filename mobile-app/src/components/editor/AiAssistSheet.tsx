import { Ionicons } from '@expo/vector-icons';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { requestAiAssist } from '@/services/aiService';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useAppTheme } from '@/theme';
import { AiAction } from '@/types/document';
import { plainTextToHtml, stripHtmlToMultilineText } from '@/utils/htmlHelpers';

interface AiAssistSheetProps {
  isOpen: boolean;
  initialAction?: AiAction | null;
  selectedText: string;
  fullHtml: string;
  onReplaceSelection: (html: string) => void;
  onReplaceFullDocument: (html: string) => void;
  onInsertAtCursor: (html: string) => void;
  onClose: () => void;
}

const AI_ACTIONS: { key: AiAction; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'rewrite', label: 'Rewrite', icon: 'create-outline' },
  { key: 'grammar', label: 'Fix Grammar', icon: 'checkmark-done-outline' },
  { key: 'summarize', label: 'Summarize', icon: 'list-outline' },
];

export function AiAssistSheet({
  isOpen,
  initialAction,
  selectedText,
  fullHtml,
  onReplaceSelection,
  onReplaceFullDocument,
  onInsertAtCursor,
  onClose,
}: AiAssistSheetProps) {
  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, radii } = useAppTheme();
  const settings = useSettingsStore((s) => s.settings);

  const [loadingAction, setLoadingAction] = useState<AiAction | null>(null);
  const [resultText, setResultText] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  const hasSelection = selectedText.trim().length > 0;
  const targetPlainText = useMemo(
    () => (hasSelection ? selectedText.trim() : stripHtmlToMultilineText(fullHtml)),
    [hasSelection, selectedText, fullHtml]
  );

  const snapPoints = useMemo(() => ['52%', '80%'], []);

  const runAction = useCallback(
    async (action: AiAction) => {
      setLoadingAction(action);
      setErrorMsg(null);
      setResultText(null);
      const res = await requestAiAssist(
        { text: targetPlainText, action },
        settings
      );
      setLoadingAction(null);
      if (res.success) {
        setResultText(res.result);
        setLatencyMs(res.latencyMs ?? null);
      } else {
        setErrorMsg(res.error);
      }
    },
    [settings, targetPlainText]
  );

  useEffect(() => {
    if (isOpen) {
      sheetRef.current?.snapToIndex(0);
      if (initialAction) {
        const timer = setTimeout(() => {
          void runAction(initialAction);
        }, 0);
        return () => clearTimeout(timer);
      }
    } else {
      sheetRef.current?.close();
    }
  }, [isOpen, initialAction, runAction]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.42}
        pressBehavior="close"
      />
    ),
    []
  );

  const handleApplyReplace = () => {
    if (!resultText) return;
    const nextHtml = plainTextToHtml(resultText);
    if (hasSelection) {
      onReplaceSelection(nextHtml);
    } else {
      onReplaceFullDocument(nextHtml);
    }
    onClose();
  };

  const handleApplyInsert = () => {
    if (!resultText) return;
    onInsertAtCursor(plainTextToHtml(resultText));
    onClose();
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={isOpen ? 0 : -1}
      snapPoints={snapPoints}
      enablePanDownToClose
      enableDynamicSizing={false}
      backdropComponent={renderBackdrop}
      onChange={(index) => {
        if (index === -1) {
          setResultText(null);
          setErrorMsg(null);
          onClose();
        }
      }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 42 }}
      backgroundStyle={{
        backgroundColor: colors.modalSurface,
        borderTopLeftRadius: radii.xl,
        borderTopRightRadius: radii.xl,
      }}>
      <BottomSheetScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 16 },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <Ionicons name="sparkles" size={19} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>AI Writing Assistant</Text>
          </View>

          <View style={styles.headerRight}>
            <View
              style={[
                styles.scopeBadge,
                { backgroundColor: colors.primarySoft, borderRadius: radii.pill },
              ]}>
              <Text style={[styles.scopeText, { color: colors.primaryText }]}>
                {hasSelection ? 'Selected text' : 'Entire document'}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.actionsRow}>
          {AI_ACTIONS.map((item) => {
            const busy = loadingAction === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => runAction(item.key)}
                disabled={loadingAction !== null}
                style={({ pressed }) => [
                  styles.actionChip,
                  {
                    backgroundColor: busy ? colors.primary : colors.surfaceSecondary,
                    borderColor: busy ? colors.primary : colors.border,
                    borderRadius: radii.md,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}>
                <Ionicons
                  name={item.icon}
                  size={16}
                  color={busy ? colors.textOnPrimary : colors.primaryText}
                />
                <Text
                  style={[
                    styles.actionChipText,
                    { color: busy ? colors.textOnPrimary : colors.text },
                  ]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {loadingAction ? (
          <View
            style={[
              styles.stateCard,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: colors.border,
                borderRadius: radii.lg,
              },
            ]}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.stateText, { color: colors.textSecondary }]}>
              Running {loadingAction} via Gemini Flash…
            </Text>
          </View>
        ) : null}

        {errorMsg ? (
          <View
            style={[
              styles.errorCard,
              {
                backgroundColor: colors.dangerSoft,
                borderRadius: radii.lg,
              },
            ]}>
            <Text style={[styles.errorText, { color: colors.danger }]}>{errorMsg}</Text>
            <Pressable
              onPress={() => {
                onClose();
                router.push('/settings');
              }}
              style={[
                styles.settingsBtn,
                { backgroundColor: colors.surface, borderRadius: radii.md },
              ]}>
              <Ionicons name="settings-outline" size={15} color={colors.primaryText} />
              <Text style={[styles.settingsBtnText, { color: colors.primaryText }]}>
                Open Settings
              </Text>
            </Pressable>
          </View>
        ) : null}

        {resultText ? (
          <View style={styles.resultSection}>
            <View style={styles.resultMetaRow}>
              <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>
                AI SUGGESTION
              </Text>
              {latencyMs ? (
                <Text style={[styles.latencyText, { color: colors.textTertiary }]}>
                  {latencyMs}ms
                </Text>
              ) : null}
            </View>
            <View
              style={[
                styles.resultBox,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                  borderRadius: radii.lg,
                },
              ]}>
              <Text style={[styles.resultText, { color: colors.text }]}>{resultText}</Text>
            </View>
            <View style={styles.applyRow}>
              <Pressable
                onPress={handleApplyInsert}
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}>
                <Text style={[styles.btnLabel, { color: colors.text }]}>Insert</Text>
              </Pressable>
              <Pressable
                onPress={handleApplyReplace}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: colors.primary, borderRadius: radii.md },
                ]}>
                <Text style={[styles.btnLabel, { color: colors.textOnPrimary }]}>
                  {hasSelection ? 'Replace Selection' : 'Replace Document'}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : !loadingAction && !errorMsg ? (
          <View
            style={[
              styles.previewBox,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: colors.border,
                borderRadius: radii.lg,
              },
            ]}>
            <Text style={[styles.previewTitle, { color: colors.textSecondary }]}>
              Source preview
            </Text>
            <Text style={[styles.previewText, { color: colors.text }]} numberOfLines={4}>
              {targetPlainText || 'Your document is currently empty.'}
            </Text>
          </View>
        ) : null}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 18,
    paddingTop: 6,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scopeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  scopeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    borderWidth: 1,
  },
  actionChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  stateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 20,
    borderWidth: 1,
  },
  stateText: {
    fontSize: 14,
    fontWeight: '600',
  },
  errorCard: {
    padding: 14,
    gap: 10,
  },
  errorText: {
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '600',
  },
  settingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  settingsBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  resultSection: {
    gap: 10,
  },
  resultMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  latencyText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  resultBox: {
    padding: 14,
    borderWidth: 1,
  },
  resultText: {
    fontSize: 14.5,
    lineHeight: 21,
  },
  applyRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 1,
  },
  primaryBtn: {
    flex: 1.4,
    alignItems: 'center',
    paddingVertical: 12,
  },
  btnLabel: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  previewBox: {
    padding: 14,
    borderWidth: 1,
    gap: 6,
  },
  previewTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewText: {
    fontSize: 13.5,
    lineHeight: 19,
  },
});
