/**
 * Storage utilities for Chrome Extension
 * Provides type-safe wrappers for chrome.storage.local
 */

import type { UserSettings, PrayerSettings, ConfigurablePrayer } from '../types/index.js';

const DEFAULT_SETTINGS: UserSettings = {
  calculationMethod: 'egyptian',
  daylightSavingTime: true,
  notificationsEnabled: true,
  prayerSettings: {
    fajr: { enabled: true },
    dhuhr: { enabled: true },
    asr: { enabled: true },
    maghrib: { enabled: true },
    isha: { enabled: true },
  },
};

const STORAGE_KEY = 'prayerReminderSettings';

/**
 * Get user settings from storage, with defaults applied
 */
export async function getSettings(): Promise<UserSettings> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      const stored = result[STORAGE_KEY] as UserSettings | undefined;
      if (stored) {
        // Merge with defaults to handle missing fields
        resolve({ ...DEFAULT_SETTINGS, ...stored });
      } else {
        resolve(DEFAULT_SETTINGS);
      }
    });
  });
}

/**
 * Save user settings to storage
 */
export async function saveSettings(settings: Partial<UserSettings>): Promise<void> {
  return new Promise((resolve, reject) => {
    getSettings().then((current) => {
      const updated = { ...current, ...settings };
      chrome.storage.local.set({ [STORAGE_KEY]: updated }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  });
}

/**
 * Update a specific prayer's settings
 */
export async function updatePrayerSettings(
  prayer: ConfigurablePrayer,
  settings: Partial<PrayerSettings>
): Promise<void> {
  const current = await getSettings();
  const updated = {
    ...current,
    prayerSettings: {
      ...current.prayerSettings,
      [prayer]: {
        ...current.prayerSettings[prayer],
        ...settings,
      },
    },
  };
  await saveSettings(updated);
}

/**
 * Listen for storage changes
 */
export function onSettingsChange(
  callback: (newSettings: UserSettings, oldSettings: UserSettings) => void
): () => void {
  const listener = (
    changes: { [key: string]: chrome.storage.StorageChange },
    areaName: string
  ) => {
    if (areaName === 'local' && changes[STORAGE_KEY]) {
      const newSettings = changes[STORAGE_KEY].newValue as UserSettings;
      const oldSettings = changes[STORAGE_KEY].oldValue as UserSettings;
      if (newSettings && oldSettings) {
        callback(newSettings, oldSettings);
      }
    }
  };

  chrome.storage.onChanged.addListener(listener);

  // Return cleanup function
  return () => {
    chrome.storage.onChanged.removeListener(listener);
  };
}

