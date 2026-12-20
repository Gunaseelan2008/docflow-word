import { Ionicons } from '@expo/vector-icons';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  enhanceDocumentWithAi,
  recolorEnhancedHtml,
} from '@/services/aiEnhanceService';
import {
  AI_PROVIDER_OPTIONS,
  detectAiProvider,
  getProviderDisplayInfo,
  resolveApiKey,
} from '@/services/aiService';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useAppTheme } from '@/theme';
import { AiProviderId, AppSettings } from '@/types/document';

interface AiEnhanceSheetProps {
  isOpen: boolean;
  docTitle: string;
  sourceHtml: string;
  onApplyHtml: (html: string, animateReveal?: boolean) => void;
  onSetAiModifying?: (active: boolean, label?: string) => void;
  onClose: () => void;
}

const QUICK_REFINEMENTS = [
  {
    id: 'official',
    label: 'Formal Official Layout',
    prompt: 'Redesign this document in a formal, official legal/contract layout with structured numbered sections, clear hierarchy, and clean borders.',
  },
  {
    id: 'executive',
    label: 'Modern Executive Style',
    prompt: 'Redesign this document in a modern corporate executive style with a crisp header banner, summary highlights box, and clean visual spacing.',
  },
  {
    id: 'minimal',
    label: 'Clean Minimal Layout',
    prompt: 'Redesign this document in a clean, minimalist typographic layout with generous whitespace, subtle dividers, and crisp headings.',
  },
  {
    id: 'tables',
    label: 'Organize Data into Tables',
    prompt: 'Convert all measurements, quantities, calculations, key-value pairs, and structured details into neatly aligned bordered HTML tables with clear headers and bold total rows.',
  },
  {
    id: 'polish',
    label: 'Polish Language & Grammar',
    prompt: 'Keep the exact layout and all numbers/facts intact, but carefully fix all spelling mistakes, grammar issues, and phrasing in the document’s own language.',
  },
  {
    id: 'signature',
    label: 'Add Signature Section',
    prompt: 'Add a clean, properly spaced signature and date block at the bottom matching the parties/roles mentioned in this document.',
  },
];

const ACCENT_SWATCHES = [
  '#185ABD',
  '#B91C1C',
  '#047857',
  '#6D28D9',
  '#B45309',
  '#1E293B',
];

export function AiEnhanceSheet({
  isOpen,
  docTitle,
  sourceHtml,
  onApplyHtml,
  onSetAiModifying,
  onClose,
}: AiEnhanceSheetProps) {
  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const { colors, radii } = useAppTheme();
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  const existingKey = resolveApiKey(settings);

  const [backupHtml, setBackupHtml] = useState(sourceHtml);
  const [currentHtml, setCurrentHtml] = useState(sourceHtml);
  const [isWorking, setIsWorking] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastMeta, setLastMeta] = useState<{
    providerLabel: string;
    modelUsed: string;
    latencyMs: number;
  } | null>(null);
  const [hasEnhancedOnce, setHasEnhancedOnce] = useState(false);

  // Inline API Key setup / editor state
  const [showKeyForm, setShowKeyForm] = useState(!existingKey);
  const [draftProvider, setDraftProvider] = useState<AiProviderId>(
    settings.aiProvider ?? 'auto'
  );
  const [draftKey, setDraftKey] = useState(existingKey);
  const [draftModel, setDraftModel] = useState(settings.aiModel ?? '');
  const [draftBaseUrl, setDraftBaseUrl] = useState(settings.aiBaseUrl ?? '');
  const [revealKey, setRevealKey] = useState(false);

  // Post-build customization state
  const [customPrompt, setCustomPrompt] = useState('');
  const [lastAccent, setLastAccent] = useState<string | null>(null);

  const snapPoints = useMemo(() => ['22%', '56%', '86%'], []);

  useEffect(() => {
    if (!isWorking) {
      setElapsedSec(0);
      return;
    }
    const started = Date.now();
    const timer = setInterval(() => {
      setElapsedSec(Number(((Date.now() - started) / 1000).toFixed(1)));
    }, 200);
    return () => clearInterval(timer);
  }, [isWorking]);

  useEffect(() => {
    return () => {
      onSetAiModifying?.(false);
    };
  }, [onSetAiModifying]);

  const detectedProvider = detectAiProvider(draftKey, draftProvider, draftBaseUrl);
  const detectedInfo = getProviderDisplayInfo(detectedProvider, draftModel);

  const phaseText =
    elapsedSec < 2.2
      ? 'Reading & understanding document…'
      : elapsedSec < 5.5
        ? 'Structuring sections, lists & tables…'
        : 'Designing professional A4 layout…';

  const runAiEnhance = useCallback(
    async (
      htmlInput: string,
      overrideSettings: Partial<AppSettings>,
      instruction?: string
    ) => {
      const apiKey = resolveApiKey(overrideSettings);
      if (!apiKey) {
        setShowKeyForm(true);
        sheetRef.current?.snapToIndex(2);
        return;
      }
      const prov = detectAiProvider(
        apiKey,
        overrideSettings.aiProvider,
        overrideSettings.aiBaseUrl
      );
      const info = getProviderDisplayInfo(prov, overrideSettings.aiModel);
      const overlayLabel = instruction
        ? `✨ ${info.label} is customizing your document…`
        : `✨ ${info.label} is modifying your document…`;

      setIsWorking(true);
      setErrorMsg(null);
      setStatusLabel(
        instruction
          ? `Applying customization with ${info.label} (${info.activeModel})…`
          : `Analyzing & editing full document with ${info.label} (${info.activeModel})…`
      );
      onSetAiModifying?.(true, overlayLabel);
      Keyboard.dismiss();
      // Minimize sheet so the user clearly sees the live AI modifying animation on the A4 page!
      sheetRef.current?.snapToIndex(0);

      const res = await enhanceDocumentWithAi({
        title: docTitle,
        html: htmlInput,
        customInstruction: instruction,
        settings: overrideSettings,
      });

      setIsWorking(false);
      setStatusLabel('');
      onSetAiModifying?.(false);

      if (res.success) {
        setCurrentHtml(res.html);
        setLastMeta({
          providerLabel: res.providerLabel,
          modelUsed: res.modelUsed,
          latencyMs: res.latencyMs,
        });
        setHasEnhancedOnce(true);
        setShowKeyForm(false);
        setCustomPrompt('');
        onApplyHtml(res.html, true);
        sheetRef.current?.snapToIndex(1);
      } else {
        setErrorMsg(res.error);
        if (res.needsApiKey) {
          setShowKeyForm(true);
          sheetRef.current?.snapToIndex(2);
        } else {
          sheetRef.current?.snapToIndex(1);
        }
      }
    },
    [docTitle, onApplyHtml, onSetAiModifying]
  );

  const didInitRef = useRef(false);
  useEffect(() => {
    if (isOpen && !didInitRef.current) {
      didInitRef.current = true;
      setBackupHtml(sourceHtml);
      setCurrentHtml(sourceHtml);
      setErrorMsg(null);
      setHasEnhancedOnce(false);
      setLastMeta(null);
      setCustomPrompt('');
      setLastAccent(null);
      if (resolveApiKey(settings)) {
        setShowKeyForm(false);
      } else {
        setShowKeyForm(true);
        setTimeout(() => sheetRef.current?.snapToIndex(2), 60);
      }
    } else if (!isOpen) {
      didInitRef.current = false;
      onSetAiModifying?.(false);
    }
  }, [isOpen, onSetAiModifying, settings, sourceHtml]);

  const handleSaveKey = async () => {
    const cleanKey = draftKey.trim();
    if (!cleanKey) {
      setErrorMsg('Please paste a valid API key first.');
      return;
    }
    const nextPatch: Partial<AppSettings> = {
      aiProvider: draftProvider,
      aiApiKey: cleanKey,
      aiModel: draftModel.trim(),
      aiBaseUrl: draftBaseUrl.trim(),
      geminiApiKey: detectedProvider === 'gemini' ? cleanKey : '',
    };
    await updateSettings(nextPatch);
    setErrorMsg(null);
    setShowKeyForm(false);
    Keyboard.dismiss();
    sheetRef.current?.snapToIndex(1);
  };

  const handleDonePress = () => {
    const trimmed = customPrompt.trim();
    if (trimmed) {
      void runAiEnhance(
        hasEnhancedOnce ? currentHtml : backupHtml,
        settings,
        trimmed
      );
      return;
    }
    if (!hasEnhancedOnce) {
      void runAiEnhance(backupHtml, settings);
      return;
    }
    onClose();
  };

  const handleApplyAccent = (hex: string) => {
    const updated = recolorEnhancedHtml(currentHtml, lastAccent, hex);
    setLastAccent(hex);
    setCurrentHtml(updated);
    onApplyHtml(updated);
  };

  const handleRevert = () => {
    onApplyHtml(backupHtml);
    setCurrentHtml(backupHtml);
    onClose();
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={isWorking ? 0.05 : 0.28}
        pressBehavior={isWorking ? 'none' : 'close'}
      />
    ),
    [isWorking]
  );

  return (
    <BottomSheet
      ref={sheetRef}
      index={isOpen ? (isWorking ? 0 : 1) : -1}
      snapPoints={snapPoints}
      enablePanDownToClose={!isWorking}
      enableDynamicSizing={false}
      backdropComponent={renderBackdrop}
      onChange={(index) => {
        if (index === -1) {
          onSetAiModifying?.(false);
          onClose();
        }
      }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 44 }}
      backgroundStyle={{
        backgroundColor: colors.modalSurface,
        borderTopLeftRadius: radii.xl,
        borderTopRightRadius: radii.xl,
      }}>
      <BottomSheetScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 22 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <Ionicons name="sparkles" size={20} color="#185ABD" />
            <Text style={[styles.title, { color: colors.text }]}>AI Full Enhance</Text>
          </View>
          <View style={styles.headerRight}>
            {lastMeta && !isWorking ? (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: colors.primarySoft, borderRadius: radii.pill },
                ]}>
                <Text style={[styles.badgeText, { color: colors.primaryText }]}>
                  {lastMeta.providerLabel} • {(lastMeta.latencyMs / 1000).toFixed(1)}s
                </Text>
              </View>
            ) : null}
            <Pressable onPress={onClose} hitSlop={8} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
        </View>

        {/* Loading State */}
        {isWorking ? (
          <View
            style={[
              styles.loadingCard,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: '#185ABD',
                borderRadius: radii.lg,
              },
            ]}>
            <ActivityIndicator size="small" color="#185ABD" />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.loadingText, { color: colors.text }]}>
                {phaseText}
              </Text>
              <Text style={[styles.detectedHint, { color: colors.textSecondary }]}>
                {statusLabel} ({elapsedSec.toFixed(1)}s)
              </Text>
            </View>
          </View>
        ) : null}

        {/* Error Card */}
        {errorMsg && !isWorking ? (
          <View
            style={[
              styles.errorCard,
              { backgroundColor: colors.dangerSoft, borderRadius: radii.lg },
            ]}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={[styles.errorText, { color: colors.danger }]}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* Inline API Key Setup / Editor */}
        {showKeyForm && !isWorking ? (
          <View
            style={[
              styles.setupCard,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: colors.border,
                borderRadius: radii.lg,
              },
            ]}>
            <Text style={[styles.setupTitle, { color: colors.text }]}>
              Connect Any AI API Key
            </Text>
            <Text style={[styles.setupSub, { color: colors.textSecondary }]}>
              Supports Gemini, OpenAI (GPT), Claude, Groq, OpenRouter, DeepSeek, Grok, or any OpenAI-compatible API.
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.providerRow}>
              {AI_PROVIDER_OPTIONS.map((opt) => {
                const active = draftProvider === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => setDraftProvider(opt.key)}
                    style={[
                      styles.providerPill,
                      {
                        backgroundColor: active ? '#185ABD' : colors.surface,
                        borderColor: active ? '#185ABD' : colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.providerPillText,
                        { color: active ? '#FFFFFF' : colors.text },
                      ]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View
              style={[
                styles.keyInputWrap,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <TextInput
                value={draftKey}
                onChangeText={setDraftKey}
                placeholder="Paste AIza..., sk-..., sk-ant-..., gsk_..., sk-or-..."
                placeholderTextColor={colors.textTertiary}
                secureTextEntry={!revealKey}
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.keyInput, { color: colors.text }]}
              />
              <Pressable onPress={() => setRevealKey((v) => !v)} hitSlop={8}>
                <Ionicons
                  name={revealKey ? 'eye-off-outline' : 'eye-outline'}
                  size={19}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>

            {draftKey.trim() ? (
              <Text style={[styles.detectedHint, { color: colors.primaryText }]}>
                Detected: {detectedInfo.label} ({detectedInfo.activeModel})
              </Text>
            ) : null}

            <TextInput
              value={draftModel}
              onChangeText={setDraftModel}
              placeholder={`Optional model override (default: ${detectedInfo.defaultModel})`}
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.textInput,
                {
                  color: colors.text,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            />

            {draftProvider === 'custom' ? (
              <TextInput
                value={draftBaseUrl}
                onChangeText={setDraftBaseUrl}
                placeholder="Base URL (e.g. https://api.example.com/v1)"
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={[
                  styles.textInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              />
            ) : null}

            <View style={styles.keyActionRow}>
              {existingKey ? (
                <Pressable
                  onPress={() => {
                    setErrorMsg(null);
                    setShowKeyForm(false);
                    sheetRef.current?.snapToIndex(1);
                  }}
                  style={[
                    styles.secondaryBtn,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: radii.md,
                    },
                  ]}>
                  <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                    Back
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => void handleSaveKey()}
                style={[
                  styles.primaryBtn,
                  styles.keySaveBtn,
                  { backgroundColor: '#185ABD', borderRadius: radii.md },
                ]}>
                <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>Save API Key</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* AI Customization Controls */}
        {!showKeyForm && !isWorking ? (
          <>
            {hasEnhancedOnce ? (
              <View
                style={[
                  styles.successBanner,
                  { backgroundColor: colors.successSoft, borderRadius: radii.md },
                ]}>
                <Ionicons name="checkmark-circle" size={17} color={colors.success} />
                <Text style={[styles.successText, { color: colors.success }]}>
                  Document updated live by {lastMeta?.providerLabel} ({lastMeta?.modelUsed}). Customize further below or tap Done to finish.
                </Text>
              </View>
            ) : !errorMsg ? (
              <View
                style={[
                  styles.successBanner,
                  { backgroundColor: colors.primarySoft, borderRadius: radii.md },
                ]}>
                <Ionicons name="sparkles-outline" size={17} color="#185ABD" />
                <Text style={[styles.successText, { color: colors.primaryText }]}>
                  Enter a prompt or choose an option below — or tap Done empty to auto-analyze &amp; format your document.
                </Text>
              </View>
            ) : null}

            {/* Custom AI Instruction */}
            <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>
              {hasEnhancedOnce ? 'ASK AI TO CUSTOMIZE FURTHER' : 'ASK AI TO CUSTOMIZE'}
            </Text>
            <View style={styles.promptBoxRow}>
              <TextInput
                value={customPrompt}
                onChangeText={setCustomPrompt}
                placeholder="e.g. Convert items to table, make tone formal, add terms…"
                placeholderTextColor={colors.textTertiary}
                multiline
                style={[
                  styles.promptInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}
              />
              <Pressable
                disabled={!customPrompt.trim()}
                onPress={() =>
                  void runAiEnhance(
                    hasEnhancedOnce ? currentHtml : backupHtml,
                    settings,
                    customPrompt.trim()
                  )
                }
                style={[
                  styles.sendBtn,
                  {
                    backgroundColor: '#185ABD',
                    borderRadius: radii.md,
                    opacity: customPrompt.trim() ? 1 : 0.45,
                  },
                ]}>
                <Ionicons name="send" size={16} color="#FFFFFF" />
              </Pressable>
            </View>

            {/* 1-Tap AI Refinements */}
            <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>
              ONE-TAP AI REFINEMENTS
            </Text>
            <View style={styles.chipsGrid}>
              {QUICK_REFINEMENTS.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() =>
                    void runAiEnhance(
                      hasEnhancedOnce ? currentHtml : backupHtml,
                      settings,
                      item.prompt
                    )
                  }
                  style={[
                    styles.refineChip,
                    {
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: colors.border,
                      borderRadius: radii.md,
                    },
                  ]}>
                  <Ionicons name="sparkles-outline" size={14} color="#185ABD" />
                  <Text style={[styles.refineChipText, { color: colors.text }]}>
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Instant Accent Color Swap */}
            {hasEnhancedOnce ? (
              <>
                <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>
                  QUICK ACCENT COLOR
                </Text>
                <View style={styles.swatchRow}>
                  {ACCENT_SWATCHES.map((hex) => (
                    <Pressable
                      key={hex}
                      onPress={() => handleApplyAccent(hex)}
                      style={[
                        styles.swatch,
                        {
                          backgroundColor: hex,
                          borderColor: lastAccent === hex ? colors.text : colors.border,
                          borderWidth: lastAccent === hex ? 2.5 : 1,
                        },
                      ]}>
                      {lastAccent === hex ? (
                        <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              </>
            ) : null}

            {/* Footer Actions */}
            <View style={styles.footerRow}>
              <Pressable
                onPress={hasEnhancedOnce ? handleRevert : onClose}
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}>
                <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                  {hasEnhancedOnce ? 'Revert Original' : 'Cancel'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setShowKeyForm(true);
                  sheetRef.current?.snapToIndex(2);
                }}
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}>
                <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                  API Key
                </Text>
              </Pressable>
              <Pressable
                onPress={handleDonePress}
                style={[
                  styles.doneBtn,
                  { backgroundColor: '#185ABD', borderRadius: radii.md },
                ]}>
                {!hasEnhancedOnce || Boolean(customPrompt.trim()) ? (
                  <Ionicons name="sparkles" size={15} color="#FFFFFF" />
                ) : null}
                <Text style={styles.primaryBtnText}>Done</Text>
              </Pressable>
            </View>
          </>
        ) : null}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 4,
    gap: 12,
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
    gap: 8,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  closeBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 20,
    borderWidth: 1,
  },
  loadingText: {
    fontSize: 13.5,
    fontWeight: '600',
    flex: 1,
    lineHeight: 19,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    lineHeight: 18,
  },
  setupCard: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  setupTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  setupSub: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  providerRow: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 2,
  },
  providerPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  providerPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  keyInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  keyInput: {
    flex: 1,
    fontSize: 13.5,
    paddingVertical: 10,
  },
  detectedHint: {
    fontSize: 12,
    fontWeight: '600',
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 13,
  },
  keyActionRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  keySaveBtn: {
    flex: 1.4,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  successText: {
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
    lineHeight: 17,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginTop: 2,
  },
  promptBoxRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  promptInput: {
    flex: 1,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 9,
    fontSize: 13.5,
    minHeight: 46,
    maxHeight: 96,
    textAlignVertical: 'top',
  },
  sendBtn: {
    width: 44,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  refineChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
  },
  refineChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  secondaryBtn: {
    flex: 1.1,
    alignItems: 'center',
    paddingVertical: 11,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  doneBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
  },
});
