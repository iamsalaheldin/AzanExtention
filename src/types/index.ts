/**
 * Type definitions for Prayer Time Reminder Extension
 */

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

// Configurable prayers (excludes sunrise which is informational only)
export type ConfigurablePrayer = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerTime {
  name: PrayerName;
  time: Date;
  displayTime: string;
}

export interface PrayerTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export interface City {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export type CalculationMethod = 'egyptian';

export interface PrayerSettings {
  enabled: boolean;
  reminderMinutes?: number;
}

export interface UserSettings {
  // Location
  city?: City;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  
  // Calculation
  calculationMethod: CalculationMethod;
  daylightSavingTime: boolean;
  
  // Notifications
  notificationsEnabled: boolean;
  prayerSettings: {
    fajr: PrayerSettings;
    dhuhr: PrayerSettings;
    asr: PrayerSettings;
    maghrib: PrayerSettings;
    isha: PrayerSettings;
  };
  
  // Last calculated date (for daily recalculation)
  lastCalculatedDate?: string;
}

export interface AlarmInfo {
  name: string;
  prayer: PrayerName;
  scheduledTime: number;
  isReminder: boolean;
}

