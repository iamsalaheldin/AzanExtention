/**
 * Options Page Logic
 * Handles user settings configuration
 */

import { getSettings, saveSettings } from '../lib/storage.js';
import { getAllCities } from '../lib/cities.js';
import type { ConfigurablePrayer } from '../types/index.js';

// DOM Elements
const form = document.getElementById('settingsForm') as HTMLFormElement;
const locationMethod = document.getElementById('locationMethod') as HTMLSelectElement;
const citySelect = document.getElementById('citySelect') as HTMLSelectElement;
const cityGroup = document.getElementById('cityGroup') as HTMLElement;
const coordinatesGroup = document.getElementById('coordinatesGroup') as HTMLElement;
const detectLocationBtn = document.getElementById('detectLocationBtn') as HTMLButtonElement;
const latitudeInput = document.getElementById('latitude') as HTMLInputElement;
const longitudeInput = document.getElementById('longitude') as HTMLInputElement;
const calculationMethod = document.getElementById('calculationMethod') as HTMLSelectElement;
const daylightSavingTime = document.getElementById('daylightSavingTime') as HTMLInputElement;
const notificationsEnabled = document.getElementById('notificationsEnabled') as HTMLInputElement;
const prayerSettings = document.getElementById('prayerSettings') as HTMLElement;
const resetBtn = document.getElementById('resetBtn') as HTMLButtonElement;
const statusMessage = document.getElementById('statusMessage') as HTMLElement;

/**
 * Show status message
 */
function showStatus(message: string, type: 'success' | 'error' = 'success'): void {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
  statusMessage.style.display = 'block';

  setTimeout(() => {
    statusMessage.style.display = 'none';
  }, 3000);
}

/**
 * Populate city dropdown
 */
function populateCities(): void {
  const cities = getAllCities();
  citySelect.innerHTML = '<option value="">Select a city...</option>';
  cities.forEach((city) => {
    const option = document.createElement('option');
    option.value = city.name;
    option.textContent = `${city.name}, ${city.country}`;
    citySelect.appendChild(option);
  });
}

/**
 * Update form visibility based on location method
 */
function updateLocationMethodVisibility(): void {
  const method = locationMethod.value;

  if (method === 'city') {
    cityGroup.style.display = 'block';
    coordinatesGroup.style.display = 'none';
    detectLocationBtn.style.display = 'none';
  } else if (method === 'geolocation') {
    cityGroup.style.display = 'none';
    coordinatesGroup.style.display = 'none';
    detectLocationBtn.style.display = 'block';
  } else if (method === 'manual') {
    cityGroup.style.display = 'none';
    coordinatesGroup.style.display = 'block';
    detectLocationBtn.style.display = 'none';
  }
}

/**
 * Detect user location using geolocation API
 */
function detectLocation(): void {
  if (!navigator.geolocation) {
    showStatus('Geolocation is not supported by your browser', 'error');
    return;
  }

  detectLocationBtn.disabled = true;
  detectLocationBtn.textContent = 'Detecting...';

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      latitudeInput.value = lat.toFixed(6);
      longitudeInput.value = lon.toFixed(6);

      // Switch to manual mode and show coordinates
      locationMethod.value = 'manual';
      updateLocationMethodVisibility();

      detectLocationBtn.disabled = false;
      detectLocationBtn.textContent = 'Detect My Location';
      showStatus('Location detected successfully');
    },
    (error) => {
      detectLocationBtn.disabled = false;
      detectLocationBtn.textContent = 'Detect My Location';
      showStatus(`Location detection failed: ${error.message}`, 'error');
    }
  );
}

/**
 * Load settings into form
 */
async function loadSettings(): Promise<void> {
  const settings = await getSettings();

  // Location
  if (settings.city) {
    locationMethod.value = 'city';
    citySelect.value = settings.city.name;
  } else if (settings.latitude !== undefined && settings.longitude !== undefined) {
    locationMethod.value = 'manual';
    latitudeInput.value = settings.latitude.toString();
    longitudeInput.value = settings.longitude.toString();
  } else {
    locationMethod.value = 'geolocation';
  }
  updateLocationMethodVisibility();

  // Calculation
  calculationMethod.value = settings.calculationMethod;
  daylightSavingTime.checked = settings.daylightSavingTime;

  // Notifications
  notificationsEnabled.checked = settings.notificationsEnabled;
  prayerSettings.style.display = settings.notificationsEnabled ? 'block' : 'none';

  // Prayer settings
  const prayers: ConfigurablePrayer[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  prayers.forEach((prayer) => {
    const enabledCheckbox = document.querySelector(
      `.prayer-enabled[data-prayer="${prayer}"]`
    ) as HTMLInputElement;
    const reminderInput = document.querySelector(
      `.reminder-minutes[data-prayer="${prayer}"]`
    ) as HTMLInputElement;

    if (enabledCheckbox) {
      enabledCheckbox.checked = settings.prayerSettings[prayer].enabled;
    }
    if (reminderInput) {
      reminderInput.value = settings.prayerSettings[prayer].reminderMinutes?.toString() || '';
    }
  });
}

/**
 * Save settings from form
 */
async function saveFormSettings(): Promise<void> {
  try {
    const cities = getAllCities();
    let city;
    let latitude: number | undefined;
    let longitude: number | undefined;

    // Get location based on method
    if (locationMethod.value === 'city') {
      const selectedCity = cities.find((c) => c.name === citySelect.value);
      if (!selectedCity) {
        showStatus('Please select a city', 'error');
        return;
      }
      city = selectedCity;
    } else if (locationMethod.value === 'manual') {
      const lat = parseFloat(latitudeInput.value);
      const lon = parseFloat(longitudeInput.value);

      if (isNaN(lat) || isNaN(lon)) {
        showStatus('Please enter valid coordinates', 'error');
        return;
      }

      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        showStatus('Coordinates out of valid range', 'error');
        return;
      }

      latitude = lat;
      longitude = lon;
    } else {
      // Geolocation - will be set when user clicks detect
      showStatus('Please detect your location or select a city', 'error');
      return;
    }

    // Get prayer settings
    const prayers: ConfigurablePrayer[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const prayerSettingsData: Record<ConfigurablePrayer, { enabled: boolean; reminderMinutes?: number }> = {} as any;

    prayers.forEach((prayer) => {
      const enabledCheckbox = document.querySelector(
        `.prayer-enabled[data-prayer="${prayer}"]`
      ) as HTMLInputElement;
      const reminderInput = document.querySelector(
        `.reminder-minutes[data-prayer="${prayer}"]`
      ) as HTMLInputElement;

      const enabled = enabledCheckbox?.checked ?? true;
      const reminderMinutes = reminderInput?.value
        ? parseInt(reminderInput.value, 10)
        : undefined;

      prayerSettingsData[prayer] = {
        enabled,
        reminderMinutes: reminderMinutes && reminderMinutes > 0 ? reminderMinutes : undefined,
      };
    });

    // Save settings
    await saveSettings({
      city,
      latitude,
      longitude,
      calculationMethod: calculationMethod.value as 'egyptian',
      daylightSavingTime: daylightSavingTime.checked,
      notificationsEnabled: notificationsEnabled.checked,
      prayerSettings: prayerSettingsData,
    });

    showStatus('Settings saved successfully');
  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus('Error saving settings', 'error');
  }
}

/**
 * Reset to defaults
 */
async function resetToDefaults(): Promise<void> {
  if (!confirm('Are you sure you want to reset all settings to defaults?')) {
    return;
  }

  await chrome.storage.local.remove('prayerReminderSettings');
  await loadSettings();
  showStatus('Settings reset to defaults');
}

// Event listeners
locationMethod.addEventListener('change', updateLocationMethodVisibility);
detectLocationBtn.addEventListener('click', detectLocation);
notificationsEnabled.addEventListener('change', () => {
  prayerSettings.style.display = notificationsEnabled.checked ? 'block' : 'none';
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  await saveFormSettings();
});

resetBtn.addEventListener('click', resetToDefaults);

// Initialize
populateCities();
loadSettings();

