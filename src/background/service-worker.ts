/**
 * Service Worker for Prayer Time Reminder Extension
 * Handles prayer time calculation, notification scheduling, and alarm management
 * 
 * MV3 Lifecycle: Service worker is non-persistent and may be terminated at any time.
 * Critical: Must re-register alarms on wake-up to prevent silent notification failures.
 */

import { getSettings, onSettingsChange } from '../lib/storage.js';
import { calculatePrayerTimesForCity, calculatePrayerTimes } from '../lib/prayer-calculator.js';
import type { PrayerName, ConfigurablePrayer } from '../types/index.js';

const ALARM_PREFIX = 'prayer_';
const REMINDER_PREFIX = 'reminder_';
const RECALCULATE_ALARM = 'recalculate_daily';

/**
 * Clear all existing prayer-related alarms
 */
async function clearAllPrayerAlarms(): Promise<void> {
  return new Promise((resolve) => {
    chrome.alarms.getAll((alarms) => {
      alarms.forEach((alarm) => {
        if (alarm.name.startsWith(ALARM_PREFIX) || alarm.name.startsWith(REMINDER_PREFIX)) {
          chrome.alarms.clear(alarm.name);
        }
      });
      resolve();
    });
  });
}

/**
 * Schedule notification for a prayer time
 */
function schedulePrayerNotification(prayer: PrayerName, time: Date, enabled: boolean): void {
  if (!enabled || isNaN(time.getTime())) {
    return;
  }

  const alarmName = `${ALARM_PREFIX}${prayer}`;
  chrome.alarms.create(alarmName, {
    when: time.getTime(),
  });
}

/**
 * Schedule reminder notification before prayer
 */
function scheduleReminderNotification(
  prayer: PrayerName,
  prayerTime: Date,
  reminderMinutes: number | undefined,
  enabled: boolean
): void {
  if (!enabled || !reminderMinutes || reminderMinutes <= 0 || isNaN(prayerTime.getTime())) {
    return;
  }

  const reminderTime = new Date(prayerTime.getTime() - reminderMinutes * 60 * 1000);
  const now = new Date();

  // Only schedule if reminder time is in the future
  if (reminderTime > now) {
    const alarmName = `${REMINDER_PREFIX}${prayer}`;
    chrome.alarms.create(alarmName, {
      when: reminderTime.getTime(),
    });
  }
}

/**
 * Calculate and schedule all prayer notifications for today
 */
async function scheduleTodayPrayers(): Promise<void> {
  const settings = await getSettings();

  // Check if notifications are enabled
  if (!settings.notificationsEnabled) {
    return;
  }

  // Get location
  let prayerTimes;
  if (settings.city) {
    prayerTimes = calculatePrayerTimesForCity(settings.city);
  } else if (settings.latitude !== undefined && settings.longitude !== undefined) {
    prayerTimes = calculatePrayerTimes(settings.latitude, settings.longitude);
  } else {
    // No location configured
    return;
  }

  const now = new Date();
  const today = now.toDateString();

  // Check if we already calculated for today
  if (settings.lastCalculatedDate === today) {
    // Only schedule if we haven't already
    return;
  }

  // Clear existing alarms
  await clearAllPrayerAlarms();

  // Schedule each prayer (excluding sunrise - it's informational only)
  const prayers: ConfigurablePrayer[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  prayers.forEach((prayer) => {
    const prayerTime = prayerTimes[prayer];
    const prayerSettings = settings.prayerSettings[prayer];

    if (prayerSettings.enabled && prayerTime > now) {
      // Schedule main notification
      schedulePrayerNotification(prayer, prayerTime, true);

      // Schedule reminder if configured
      scheduleReminderNotification(
        prayer,
        prayerTime,
        prayerSettings.reminderMinutes,
        true
      );
    }
  });

  // Update last calculated date
  await chrome.storage.local.set({
    prayerReminderSettings: {
      ...settings,
      lastCalculatedDate: today,
    },
  });
}

/**
 * Schedule daily recalculation alarm (at midnight)
 */
function scheduleDailyRecalculation(): void {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  chrome.alarms.create(RECALCULATE_ALARM, {
    when: tomorrow.getTime(),
  });
}

/**
 * Handle alarm trigger
 */
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === RECALCULATE_ALARM) {
    // Daily recalculation
    await scheduleTodayPrayers();
    scheduleDailyRecalculation();
  } else if (alarm.name.startsWith(ALARM_PREFIX)) {
    // Prayer time notification
    const prayer = alarm.name.replace(ALARM_PREFIX, '') as PrayerName;
    const prayerNames: Record<PrayerName, string> = {
      fajr: 'Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    };

    chrome.notifications.create({
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon128.png'),
      title: 'Prayer Time',
      message: `It's time for ${prayerNames[prayer]} prayer`,
      priority: 1,
    }, (notificationId) => {
      if (chrome.runtime.lastError) {
        console.error('Error creating notification:', chrome.runtime.lastError);
      } else {
        console.log('Notification created:', notificationId);
      }
    });
  } else if (alarm.name.startsWith(REMINDER_PREFIX)) {
    // Reminder notification
    const prayer = alarm.name.replace(REMINDER_PREFIX, '') as PrayerName;
    const prayerNames: Record<PrayerName, string> = {
      fajr: 'Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    };

    chrome.notifications.create({
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon48.png'),
      title: 'Prayer Reminder',
      message: `${prayerNames[prayer]} prayer is coming soon`,
      priority: 0,
    }, (notificationId) => {
      if (chrome.runtime.lastError) {
        console.error('Error creating reminder notification:', chrome.runtime.lastError);
      } else {
        console.log('Reminder notification created:', notificationId);
      }
    });
  }
});

/**
 * Handle notification click
 */
chrome.notifications.onClicked.addListener((notificationId) => {
  chrome.notifications.clear(notificationId);
});

/**
 * Re-register alarms - called on service worker wake-up
 * Critical for MV3 lifecycle management
 */
async function reRegisterAlarms(): Promise<void> {
  const settings = await getSettings();
  const today = new Date().toDateString();

  // If we haven't calculated for today, or if date changed, recalculate
  if (settings.lastCalculatedDate !== today) {
    await scheduleTodayPrayers();
  }

  // Ensure daily recalculation alarm is set
  scheduleDailyRecalculation();
}

/**
 * Extension installed or updated
 */
chrome.runtime.onInstalled.addListener(async () => {
  await reRegisterAlarms();
});

/**
 * Browser startup
 */
chrome.runtime.onStartup.addListener(async () => {
  await reRegisterAlarms();
});

/**
 * Initialize service worker
 */
async function initializeServiceWorker() {
  try {
    // Set up settings change listener
    onSettingsChange((newSettings, oldSettings) => {
      const locationChanged =
        newSettings.city?.name !== oldSettings.city?.name ||
        newSettings.latitude !== oldSettings.latitude ||
        newSettings.longitude !== oldSettings.longitude;

      const notificationsChanged =
        newSettings.notificationsEnabled !== oldSettings.notificationsEnabled;

      const prayerSettingsChanged = JSON.stringify(newSettings.prayerSettings) !==
        JSON.stringify(oldSettings.prayerSettings);

      if (locationChanged || notificationsChanged || prayerSettingsChanged) {
        reRegisterAlarms().catch((error) => {
          console.error('Error re-registering alarms:', error);
        });
      }
    });

    // Initial alarm registration
    await reRegisterAlarms();
  } catch (error) {
    console.error('Error initializing service worker:', error);
  }
}

// Initialize when service worker loads
// Use .catch() to handle any initialization errors gracefully
initializeServiceWorker().catch((error) => {
  console.error('Failed to initialize service worker:', error);
});

