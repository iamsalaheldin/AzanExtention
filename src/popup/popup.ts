/**
 * Popup UI Logic
 * Stateless design: reads from storage on open, computes locally
 */

import { getSettings, saveSettings } from '../lib/storage.js';
import {
  calculatePrayerTimesForCity,
  calculatePrayerTimes,
  formatTime,
  getNextPrayer,
} from '../lib/prayer-calculator.js';
import type { PrayerName } from '../types/index.js';

// DOM Elements
const locationEl = document.getElementById('location') as HTMLElement;
const dateEl = document.getElementById('date') as HTMLElement;
const prayerTimesEl = document.getElementById('prayerTimes') as HTMLElement;
const notificationsToggle = document.getElementById('notificationsToggle') as HTMLInputElement;
const settingsLink = document.getElementById('settingsLink') as HTMLAnchorElement;

// Prayer display names
const prayerNames: Record<PrayerName, string> = {
  fajr: 'Fajr',
  sunrise: 'Sunrise',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
};

/**
 * Format date for display
 */
function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Load and display prayer times
 */
async function loadPrayerTimes(): Promise<void> {
  try {
    const settings = await getSettings();
    const now = new Date();

    // Update location display
    if (settings.city) {
      locationEl.textContent = `${settings.city.name}, ${settings.city.country}`;
    } else if (settings.latitude !== undefined && settings.longitude !== undefined) {
      locationEl.textContent = `Lat: ${settings.latitude.toFixed(2)}, Lon: ${settings.longitude.toFixed(2)}`;
    } else {
      locationEl.textContent = 'Location not set';
      prayerTimesEl.innerHTML = '<div class="error">Please configure your location in Settings</div>';
      return;
    }

    // Update date
    dateEl.textContent = formatDate(now);

    // Calculate prayer times
    let prayerTimes;
    if (settings.city) {
      prayerTimes = calculatePrayerTimesForCity(settings.city);
    } else {
      prayerTimes = calculatePrayerTimes(settings.latitude!, settings.longitude!);
    }

    // Get next prayer
    const nextPrayer = getNextPrayer(prayerTimes, now);

    // Display prayer times
    const prayers: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const html = prayers
      .map((prayer) => {
        const time = prayerTimes[prayer];
        const isNext = nextPrayer && nextPrayer.prayer === prayer;
        const timeStr = formatTime(time);

        return `
          <div class="prayer-time-item ${isNext ? 'next' : ''}">
            <span class="prayer-name">${prayerNames[prayer]}</span>
            <span class="prayer-time">${timeStr}</span>
          </div>
        `;
      })
      .join('');

    prayerTimesEl.innerHTML = html;

    // Update notifications toggle
    notificationsToggle.checked = settings.notificationsEnabled;
  } catch (error) {
    console.error('Error loading prayer times:', error);
    prayerTimesEl.innerHTML = '<div class="error">Error loading prayer times</div>';
  }
}

/**
 * Handle notifications toggle
 */
async function handleNotificationsToggle(): Promise<void> {
  const enabled = notificationsToggle.checked;
  await saveSettings({ notificationsEnabled: enabled });

  // Reload to update UI
  await loadPrayerTimes();
}

/**
 * Open options page
 */
function openSettings(): void {
  chrome.runtime.openOptionsPage();
}

// Event listeners
notificationsToggle.addEventListener('change', handleNotificationsToggle);
settingsLink.addEventListener('click', (e) => {
  e.preventDefault();
  openSettings();
});

// Load prayer times on popup open
loadPrayerTimes();

