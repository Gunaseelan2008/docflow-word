import { create } from 'zustand';

import {
  DEFAULT_SETTINGS,
  loadAppSettings,
  saveAppSettings,
} from '@/storage/settingsStorage';
import { AppSettings } from '@/types/document';

interface SettingsStoreState {
  settings: AppSettings;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  resetSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsStoreState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isHydrated: false,

  hydrate: async () => {
    const loaded = await loadAppSettings();
    set({ settings: loaded, isHydrated: true });
  },

  updateSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    set({ settings: next });
    await saveAppSettings(next);
  },

  resetSettings: async () => {
    set({ settings: DEFAULT_SETTINGS });
    await saveAppSettings(DEFAULT_SETTINGS);
  },
}));
