/**
 * Prayer Time Calculator
 * Based on Adhan.js reference implementation
 * Adapted for offline use - calculation logic embedded directly
 * Implements Egyptian General Authority of Survey (EGAS) method
 */

import type { PrayerTimes, PrayerName, City } from '../types/index.js';

/**
 * Calculation parameters for Egyptian method
 */
const EGYPTIAN_PARAMS = {
  fajrAngle: 19.5,
  ishaAngle: 17.5,
  asrFactor: 1, // Standard shadow ratio
};

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Convert radians to degrees
 */
function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/**
 * Calculate the sun's declination angle for a given day of year
 */
function sunDeclination(dayOfYear: number): number {
  return 23.45 * Math.sin(toRadians((360 / 365) * (284 + dayOfYear)));
}

/**
 * Calculate the equation of time (correction for solar time)
 */
function equationOfTime(dayOfYear: number): number {
  const B = (360 / 365) * (dayOfYear - 81);
  return 9.87 * Math.sin(2 * toRadians(B)) - 7.53 * Math.cos(toRadians(B)) - 1.5 * Math.sin(toRadians(B));
}

/**
 * Calculate time correction for longitude
 */
function timeCorrection(longitude: number, timezone: number): number {
  return 4 * (longitude - 15 * timezone);
}

/**
 * Calculate the hour angle for a given angle below horizon (for Fajr/Isha)
 * Angle is in degrees below the horizon (e.g., 19.5 for Fajr)
 */
function hourAngle(latitude: number, declination: number, angle: number): number {
  const latRad = toRadians(latitude);
  const decRad = toRadians(declination);
  const angleRad = toRadians(angle);

  // Formula: cos(H) = -tan(lat) * tan(dec) - sin(angle) / (cos(lat) * cos(dec))
  const cosH = (-Math.sin(angleRad) - Math.sin(latRad) * Math.sin(decRad)) / 
               (Math.cos(latRad) * Math.cos(decRad));
  
  if (cosH < -1 || cosH > 1) {
    // Sun doesn't reach this angle (polar day/night)
    return NaN;
  }

  return toDegrees(Math.acos(cosH));
}

/**
 * Calculate solar noon time
 */
function solarNoon(longitude: number, timezone: number, dayOfYear: number): number {
  const eqTime = equationOfTime(dayOfYear);
  const timeCorr = timeCorrection(longitude, timezone);
  return 12 + (timeCorr - eqTime) / 60;
}

/**
 * Calculate prayer time in hours (0-24)
 */
function prayerTime(
  solarNoonHour: number,
  hourAngle: number,
  isAfterNoon: boolean = true
): number {
  if (isNaN(hourAngle)) {
    return NaN;
  }
  const time = solarNoonHour + (isAfterNoon ? 1 : -1) * (hourAngle / 15);
  return time;
}

/**
 * Convert hours to Date object (for today)
 */
function hoursToDate(hours: number, date: Date): Date {
  if (isNaN(hours)) {
    return new Date(NaN);
  }
  const result = new Date(date);
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  const s = Math.floor(((hours - h) * 60 - m) * 60);
  result.setHours(h, m, s, 0);
  return result;
}

/**
 * Get day of year (1-365/366)
 */
function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/**
 * Get timezone offset in hours
 */
function getTimezoneOffset(date: Date): number {
  return -date.getTimezoneOffset() / 60;
}

/**
 * Calculate all prayer times for a given date and location
 */
export function calculatePrayerTimes(
  latitude: number,
  longitude: number,
  date: Date = new Date()
): PrayerTimes {
  const dayOfYear = getDayOfYear(date);
  const timezone = getTimezoneOffset(date);
  const declination = sunDeclination(dayOfYear);
  const solarNoonHour = solarNoon(longitude, timezone, dayOfYear);

  // Calculate hour angles
  // Fajr and Isha use angles below horizon
  const fajrAngle = hourAngle(latitude, declination, EGYPTIAN_PARAMS.fajrAngle);
  const ishaAngle = hourAngle(latitude, declination, EGYPTIAN_PARAMS.ishaAngle);
  
  // Sunrise/sunset use standard angle (0.833° below horizon for atmospheric refraction)
  const sunriseAngle = hourAngle(latitude, declination, 0.833);
  
  // Asr: calculate when shadow length = object height
  // Formula: cot(H) = tan(|lat - dec|) + 1
  const latRad = toRadians(latitude);
  const decRad = toRadians(declination);
  const asrFactor = 1; // Standard shadow ratio
  const asrAngleRad = Math.atan(1 / (asrFactor + Math.tan(Math.abs(latRad - decRad))));
  const asrAngle = toDegrees(asrAngleRad);

  // Calculate prayer times
  const fajrHours = prayerTime(solarNoonHour, fajrAngle, false);
  const sunriseHours = prayerTime(solarNoonHour, sunriseAngle, false);
  const dhuhrHours = solarNoonHour;
  const asrHours = prayerTime(solarNoonHour, asrAngle, true);
  const maghribHours = prayerTime(solarNoonHour, sunriseAngle, true);
  const ishaHours = prayerTime(solarNoonHour, ishaAngle, true);

  return {
    fajr: hoursToDate(fajrHours, date),
    sunrise: hoursToDate(sunriseHours, date),
    dhuhr: hoursToDate(dhuhrHours, date),
    asr: hoursToDate(asrHours, date),
    maghrib: hoursToDate(maghribHours, date),
    isha: hoursToDate(ishaHours, date),
  };
}

/**
 * Calculate prayer times using City object
 */
export function calculatePrayerTimesForCity(
  city: City,
  date: Date = new Date()
): PrayerTimes {
  return calculatePrayerTimes(city.latitude, city.longitude, date);
}

/**
 * Format time as HH:MM
 */
export function formatTime(date: Date): string {
  if (isNaN(date.getTime())) {
    return '--:--';
  }
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Get next upcoming prayer
 */
export function getNextPrayer(times: PrayerTimes, now: Date = new Date()): {
  prayer: PrayerName;
  time: Date;
} | null {
  const prayers: Array<{ prayer: PrayerName; time: Date }> = [
    { prayer: 'fajr', time: times.fajr },
    { prayer: 'dhuhr', time: times.dhuhr },
    { prayer: 'asr', time: times.asr },
    { prayer: 'maghrib', time: times.maghrib },
    { prayer: 'isha', time: times.isha },
  ];

  // Filter out invalid times and find next prayer
  const validPrayers = prayers.filter((p) => !isNaN(p.time.getTime()));
  const nextPrayer = validPrayers.find((p) => p.time > now);

  if (nextPrayer) {
    return nextPrayer;
  }

  // If no prayer found today, return first prayer tomorrow
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowTimes = calculatePrayerTimes(
    times.fajr.getTime() ? 30 : 0, // Use a default if we have no reference
    times.fajr.getTime() ? 31 : 0,
    tomorrow
  );

  return { prayer: 'fajr', time: tomorrowTimes.fajr };
}

