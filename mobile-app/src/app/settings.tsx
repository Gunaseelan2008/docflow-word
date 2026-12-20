import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDocuments } from '@/context/DocumentsContext';
import {
  AI_PROVIDER_OPTIONS,
  detectAiProvider,
  getProviderDisplayInfo,
  requestAiAssist,
} from '@/services/aiService';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useAppTheme } from '@/theme';
import { AiProviderId, LayoutMode, PageMarginPreset, ThemePreference } from '@/types/document';

const THEME_OPTIONS: {
  key: ThemePreference;
  label: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}[] = [
  {
    key: 'system',
    label: 'System Default',
    subtitle: 'Follows your device appearance settings automatically',
    icon: 'phone-portrait-outline',
  },
  {
    key: 'light',
    label: 'Light Mode',
    subtitle: 'Crisp white A4 surfaces with Word blue accents',
    icon: 'sunny-outline',
  },
  {
    key: 'dark',
    label: 'Dark Mode',
    subtitle: 'Low-glare dark surfaces tuned for comfortable reading',
    icon: 'moon-outline',
  },
];

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, mode, preference, setPreference, radii, shadows } = useAppTheme();
  const { docs, resetDocuments } = useDocuments();

  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);

  const [draftWebhookUrl, setDraftWebhookUrl] = useState<string | null>(null);
  const [draftHeaderName, setDraftHeaderName] = useState<string | null>(null);
  const [draftWebhookSecret, setDraftWebhookSecret] = useState<string | null>(null);
  const [draftProvider, setDraftProvider] = useState<AiProviderId | null>(null);
  const [draftApiKey, setDraftApiKey] = useState<string | null>(null);
  const [draftModel, setDraftModel] = useState<string | null>(null);
  const [draftBaseUrl, setDraftBaseUrl] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [savedAiNotice, setSavedAiNotice] = useState(false);
  const [testingAi, setTestingAi] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [resetDone, setResetDone] = useState(false);

  const webhookUrl = draftWebhookUrl ?? settings.webhookUrl;
  const headerName = draftHeaderName ?? settings.headerName;
  const webhookSecret = draftWebhookSecret ?? settings.webhookSecret;
  const aiProvider = draftProvider ?? settings.aiProvider ?? 'auto';
  const aiApiKey = draftApiKey ?? settings.aiApiKey ?? settings.geminiApiKey ?? '';
  const aiModel = draftModel ?? settings.aiModel ?? '';
  const aiBaseUrl = draftBaseUrl ?? settings.aiBaseUrl ?? '';

  const detectedProvider = detectAiProvider(aiApiKey, aiProvider, aiBaseUrl);
  const detectedInfo = getProviderDisplayInfo(detectedProvider, aiModel);

  const handleSaveAiConfig = async () => {
    await updateSettings({
      webhookUrl: webhookUrl.trim(),
      headerName: headerName.trim() || 'x-ai-secret',
      webhookSecret: webhookSecret.trim(),
      aiProvider,
      aiApiKey: aiApiKey.trim(),
      aiModel: aiModel.trim(),
      aiBaseUrl: aiBaseUrl.trim(),
      geminiApiKey: detectedProvider === 'gemini' ? aiApiKey.trim() : '',
    });
    setSavedAiNotice(true);
    setTimeout(() => setSavedAiNotice(false), 2000);
  };

  const handleTestConnection = async () => {
    setTestingAi(true);
    setTestResult(null);
    await handleSaveAiConfig();
    const res = await requestAiAssist(
      {
        text: 'The team are meeting tomorrow to discuss there project milestones.',
        action: 'grammar',
      },
      {
        webhookUrl: webhookUrl.trim(),
        headerName: headerName.trim() || 'x-ai-secret',
        webhookSecret: webhookSecret.trim(),
        aiProvider,
        aiApiKey: aiApiKey.trim(),
        aiModel: aiModel.trim(),
        aiBaseUrl: aiBaseUrl.trim(),
      }
    );
    setTestingAi(false);
    if (res.success) {
      setTestResult({
        ok: true,
        text: `Connected (${res.latencyMs ?? 0}ms): "${res.result}"`,
      });
    } else {
      setTestResult({
        ok: false,
        text: res.error,
      });
    }
  };

  const handleReset = async () => {
    await resetDocuments();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.headerBackground,
            paddingTop: Math.max(insets.top, 10) + 6,
          },
        ]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Close settings"
          style={({ pressed }) => [
            styles.closeBtn,
            { backgroundColor: colors.headerActionBg, borderRadius: radii.pill },
            pressed && { opacity: 0.72 },
          ]}>
          <Ionicons name="close" size={20} color={colors.headerText} />
        </Pressable>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>Settings</Text>
          <Text style={[styles.headerSub, { color: colors.headerSubtitle }]}>
            Appearance, editor defaults &amp; AI integration
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 28 },
        ]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            APPEARANCE ({mode.toUpperCase()} ACTIVE)
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                shadowColor: colors.shadowColor,
              },
              shadows.sm,
            ]}>
            {THEME_OPTIONS.map((option, index) => {
              const isSelected = preference === option.key;
              return (
                <Pressable
                  key={option.key}
                  onPress={() => setPreference(option.key)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  style={({ pressed }) => [
                    styles.optionRow,
                    index < THEME_OPTIONS.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.divider,
                    },
                    pressed && { backgroundColor: colors.surfacePressed },
                  ]}>
                  <View
                    style={[
                      styles.optionIconBox,
                      {
                        backgroundColor: isSelected ? colors.primarySoft : colors.surfaceSecondary,
                        borderRadius: radii.md,
                      },
                    ]}>
                    <Ionicons
                      name={option.icon}
                      size={20}
                      color={isSelected ? colors.primaryText : colors.textSecondary}
                    />
                  </View>
                  <View style={styles.optionBody}>
                    <Text style={[styles.optionTitle, { color: colors.text }]}>{option.label}</Text>
                    <Text style={[styles.optionSub, { color: colors.textSecondary }]}>
                      {option.subtitle}
                    </Text>
                  </View>
                  <Ionicons
                    name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={isSelected ? colors.primary : colors.border}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            EDITOR DEFAULTS
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                shadowColor: colors.shadowColor,
              },
              shadows.sm,
            ]}>
            <View style={[styles.prefBlock, { borderBottomColor: colors.divider }]}>
              <Text style={[styles.statLabel, { color: colors.text }]}>Default Document View</Text>
              <View style={styles.segmentedRow}>
                {(['reflow', 'print'] as LayoutMode[]).map((layout) => {
                  const selected = settings.defaultLayoutMode === layout;
                  return (
                    <Pressable
                      key={layout}
                      onPress={() => void updateSettings({ defaultLayoutMode: layout })}
                      style={[
                        styles.segmentBtn,
                        {
                          backgroundColor: selected ? colors.primarySoft : colors.surfaceSecondary,
                          borderColor: selected ? colors.primary : colors.border,
                          borderRadius: radii.md,
                        },
                      ]}>
                      <Ionicons
                        name={layout === 'reflow' ? 'phone-portrait-outline' : 'document-text-outline'}
                        size={16}
                        color={selected ? colors.primaryText : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.segmentText,
                          { color: selected ? colors.primaryText : colors.text },
                        ]}>
                        {layout === 'reflow' ? 'Mobile Reflow' : 'Print Layout'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={[styles.prefBlock, { borderBottomColor: colors.divider }]}>
              <Text style={[styles.statLabel, { color: colors.text }]}>Default Margins</Text>
              <View style={styles.segmentedRow}>
                {(['narrow', 'normal', 'wide'] as PageMarginPreset[]).map((margin) => {
                  const selected = settings.defaultPageMargins === margin;
                  return (
                    <Pressable
                      key={margin}
                      onPress={() => void updateSettings({ defaultPageMargins: margin })}
                      style={[
                        styles.segmentBtn,
                        {
                          backgroundColor: selected ? colors.primarySoft : colors.surfaceSecondary,
                          borderColor: selected ? colors.primary : colors.border,
                          borderRadius: radii.md,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.segmentText,
                          { color: selected ? colors.primaryText : colors.text },
                        ]}>
                        {margin[0].toUpperCase() + margin.slice(1)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.switchRow}>
              <View style={styles.switchCopy}>
                <Text style={[styles.statLabel, { color: colors.text }]}>Haptic Feedback</Text>
                <Text style={[styles.optionSub, { color: colors.textSecondary }]}>
                  Subtle tactile feedback on formatting actions
                </Text>
              </View>
              <Switch
                value={settings.hapticsEnabled}
                onValueChange={(val) => void updateSettings({ hapticsEnabled: val })}
                trackColor={{ false: colors.border, true: colors.primarySoft }}
                thumbColor={settings.hapticsEnabled ? colors.primary : colors.textTertiary}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            AI MODEL (GEMINI / OPENAI / CLAUDE / ANY API KEY)
          </Text>
          <View
            style={[
              styles.card,
              styles.formCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                shadowColor: colors.shadowColor,
              },
              shadows.sm,
            ]}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>AI Provider</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, paddingVertical: 2 }}>
                {AI_PROVIDER_OPTIONS.map((opt) => {
                  const active = aiProvider === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => setDraftProvider(opt.key)}
                      style={[
                        styles.segmentBtn,
                        {
                          flex: undefined,
                          paddingHorizontal: 11,
                          paddingVertical: 7,
                          backgroundColor: active ? colors.primarySoft : colors.surfaceSecondary,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: radii.pill,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.segmentText,
                          { color: active ? colors.primaryText : colors.text },
                        ]}>
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                API Key {aiApiKey.trim() ? `• Detected: ${detectedInfo.label}` : ''}
              </Text>
              <View
                style={[
                  styles.secretWrap,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}>
                <TextInput
                  value={aiApiKey}
                  onChangeText={setDraftApiKey}
                  placeholder="Paste AIza..., sk-..., sk-ant-..., gsk_..., sk-or-..."
                  placeholderTextColor={colors.searchPlaceholder}
                  secureTextEntry={!showApiKey}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.secretInput, { color: colors.text }]}
                />
                <Pressable onPress={() => setShowApiKey((v) => !v)} hitSlop={8}>
                  <Ionicons
                    name={showApiKey ? 'eye-off-outline' : 'eye-outline'}
                    size={19}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Model (Optional)
              </Text>
              <TextInput
                value={aiModel}
                onChangeText={setDraftModel}
                placeholder={`Default: ${detectedInfo.defaultModel}`}
                placeholderTextColor={colors.searchPlaceholder}
                autoCapitalize="none"
                autoCorrect={false}
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}
              />
            </View>

            {aiProvider === 'custom' ? (
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  Custom Base URL (OpenAI-Compatible)
                </Text>
                <TextInput
                  value={aiBaseUrl}
                  onChangeText={setDraftBaseUrl}
                  placeholder="https://api.example.com/v1"
                  placeholderTextColor={colors.searchPlaceholder}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: colors.border,
                      borderRadius: radii.md,
                    },
                  ]}
                />
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Optional Webhook URL (Advanced)
              </Text>
              <TextInput
                value={webhookUrl}
                onChangeText={setDraftWebhookUrl}
                placeholder="http://192.168.1.25:5678/webhook/ai-assist"
                placeholderTextColor={colors.searchPlaceholder}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Header Name</Text>
              <TextInput
                value={headerName}
                onChangeText={setDraftHeaderName}
                placeholder="x-ai-secret"
                placeholderTextColor={colors.searchPlaceholder}
                autoCapitalize="none"
                autoCorrect={false}
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Header Secret</Text>
              <View
                style={[
                  styles.secretWrap,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}>
                <TextInput
                  value={webhookSecret}
                  onChangeText={setDraftWebhookSecret}
                  placeholder="Enter shared webhook secret"
                  placeholderTextColor={colors.searchPlaceholder}
                  secureTextEntry={!showSecret}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.secretInput, { color: colors.text }]}
                />
                <Pressable onPress={() => setShowSecret((v) => !v)} hitSlop={8}>
                  <Ionicons
                    name={showSecret ? 'eye-off-outline' : 'eye-outline'}
                    size={19}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.aiButtonsRow}>
              <Pressable
                onPress={handleSaveAiConfig}
                style={[
                  styles.secondaryAction,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}>
                <Text style={[styles.actionBtnText, { color: colors.text }]}>
                  {savedAiNotice ? 'Saved!' : 'Save Config'}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleTestConnection}
                disabled={testingAi}
                style={[
                  styles.primaryAction,
                  { backgroundColor: colors.primary, borderRadius: radii.md },
                ]}>
                {testingAi ? (
                  <ActivityIndicator size="small" color={colors.textOnPrimary} />
                ) : (
                  <Ionicons name="flash-outline" size={16} color={colors.textOnPrimary} />
                )}
                <Text style={[styles.actionBtnText, { color: colors.textOnPrimary }]}>
                  {testingAi ? 'Testing…' : 'Test Connection'}
                </Text>
              </Pressable>
            </View>

            {testResult ? (
              <View
                style={[
                  styles.testBanner,
                  {
                    backgroundColor: testResult.ok ? colors.successSoft : colors.dangerSoft,
                    borderRadius: radii.md,
                  },
                ]}>
                <Ionicons
                  name={testResult.ok ? 'checkmark-circle' : 'alert-circle'}
                  size={17}
                  color={testResult.ok ? colors.success : colors.danger}
                />
                <Text
                  style={[
                    styles.testText,
                    { color: testResult.ok ? colors.success : colors.danger },
                  ]}>
                  {testResult.text}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>WORKSPACE</Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                shadowColor: colors.shadowColor,
              },
              shadows.sm,
            ]}>
            <View style={[styles.statRow, { borderBottomColor: colors.divider }]}>
              <Text style={[styles.statLabel, { color: colors.text }]}>Stored Documents</Text>
              <Text style={[styles.statValue, { color: colors.primaryText }]}>{docs.length}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={[styles.statLabel, { color: colors.text }]}>Shared Documents</Text>
              <Text style={[styles.statValue, { color: colors.primaryText }]}>
                {docs.filter((d) => d.isShared).length}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleReset}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.resetBtn,
              {
                backgroundColor: pressed ? colors.surfacePressed : colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
              },
            ]}>
            <Ionicons
              name={resetDone ? 'checkmark-circle-outline' : 'refresh-outline'}
              size={19}
              color={resetDone ? colors.success : colors.primaryText}
            />
            <Text
              style={[
                styles.resetBtnText,
                { color: resetDone ? colors.success : colors.primaryText },
              ]}>
              {resetDone ? 'Sample Documents Restored' : 'Restore Sample Documents'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 12,
    marginTop: 1,
  },
  content: {
    padding: 16,
    gap: 22,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    paddingHorizontal: 4,
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  formCard: {
    padding: 16,
    gap: 12,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  optionIconBox: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionBody: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  optionSub: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  prefBlock: {
    padding: 14,
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderWidth: 1,
  },
  segmentText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    gap: 12,
  },
  switchCopy: {
    flex: 1,
    gap: 2,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  secretWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  secretInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
  },
  aiButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  secondaryAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderWidth: 1,
  },
  primaryAction: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  testBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 11,
  },
  testText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  statLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
  },
  resetBtnText: {
    fontSize: 14.5,
    fontWeight: '600',
  },
});
