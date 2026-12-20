import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppSettings } from '@/types/document';

const SETTINGS_KEY = '@word_editor/settings';

export const DEFAULT_SETTINGS: AppSettings = {
  webhookUrl: '',
  webhookSecret: '',
  headerName: 'x-ai-secret',
  aiProvider: 'auto',
  aiApiKey: '',
  aiModel: '',
  aiBaseUrl: '',
  geminiApiKey: '',
  defaultLayoutMode: 'print',
  defaultPageMargins: 'normal',
  hapticsEnabled: true,
  layoutDefaultMigratedV2: true,
};

export async function loadAppSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const migratedApiKey =
      (parsed.aiApiKey ?? '').trim() || (parsed.geminiApiKey ?? '').trim();
    if (!parsed.layoutDefaultMigratedV2) {
      const migrated: AppSettings = {
        ...DEFAULT_SETTINGS,
        ...parsed,
        aiApiKey: migratedApiKey,
        defaultLayoutMode: 'print',
        layoutDefaultMigratedV2: true,
      };
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(migrated));
      return migrated;
    }
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      aiApiKey: migratedApiKey,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveAppSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
