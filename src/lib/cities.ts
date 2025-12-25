/**
 * Egyptian cities database
 * Phase 1 MVP: Egypt only
 */

import type { City } from '../types/index.js';

export const EGYPTIAN_CITIES: City[] = [
  { name: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo' },
  { name: 'Alexandria', country: 'Egypt', latitude: 31.2001, longitude: 29.9187, timezone: 'Africa/Cairo' },
  { name: 'Giza', country: 'Egypt', latitude: 30.0131, longitude: 31.2089, timezone: 'Africa/Cairo' },
  { name: 'Shubra El Kheima', country: 'Egypt', latitude: 30.1286, longitude: 31.2422, timezone: 'Africa/Cairo' },
  { name: 'Port Said', country: 'Egypt', latitude: 31.2653, longitude: 32.3019, timezone: 'Africa/Cairo' },
  { name: 'Suez', country: 'Egypt', latitude: 29.9668, longitude: 32.5498, timezone: 'Africa/Cairo' },
  { name: 'Luxor', country: 'Egypt', latitude: 25.6872, longitude: 32.6396, timezone: 'Africa/Cairo' },
  { name: 'Aswan', country: 'Egypt', latitude: 24.0889, longitude: 32.8998, timezone: 'Africa/Cairo' },
  { name: 'Asyut', country: 'Egypt', latitude: 27.1783, longitude: 31.1859, timezone: 'Africa/Cairo' },
  { name: 'Ismailia', country: 'Egypt', latitude: 30.5965, longitude: 32.2715, timezone: 'Africa/Cairo' },
  { name: 'Faiyum', country: 'Egypt', latitude: 29.3084, longitude: 30.8441, timezone: 'Africa/Cairo' },
  { name: 'Zagazig', country: 'Egypt', latitude: 30.5877, longitude: 31.5022, timezone: 'Africa/Cairo' },
  { name: 'Damietta', country: 'Egypt', latitude: 31.4165, longitude: 31.8133, timezone: 'Africa/Cairo' },
  { name: 'Mansoura', country: 'Egypt', latitude: 31.0409, longitude: 31.3785, timezone: 'Africa/Cairo' },
  { name: 'Tanta', country: 'Egypt', latitude: 30.7825, longitude: 31.0000, timezone: 'Africa/Cairo' },
  { name: 'Minya', country: 'Egypt', latitude: 28.1099, longitude: 30.7503, timezone: 'Africa/Cairo' },
  { name: 'Beni Suef', country: 'Egypt', latitude: 29.0661, longitude: 31.0975, timezone: 'Africa/Cairo' },
  { name: 'Qena', country: 'Egypt', latitude: 26.1551, longitude: 32.7167, timezone: 'Africa/Cairo' },
  { name: 'Sohag', country: 'Egypt', latitude: 26.5569, longitude: 31.6948, timezone: 'Africa/Cairo' },
  { name: 'Hurghada', country: 'Egypt', latitude: 27.2574, longitude: 33.8129, timezone: 'Africa/Cairo' },
  { name: 'Sharm El Sheikh', country: 'Egypt', latitude: 27.9158, longitude: 34.3300, timezone: 'Africa/Cairo' },
  { name: 'Damanhur', country: 'Egypt', latitude: 31.0409, longitude: 30.4700, timezone: 'Africa/Cairo' },
  { name: 'Kafr el-Sheikh', country: 'Egypt', latitude: 31.1117, longitude: 30.9397, timezone: 'Africa/Cairo' },
  { name: 'Arish', country: 'Egypt', latitude: 31.1321, longitude: 33.8033, timezone: 'Africa/Cairo' },
  { name: 'Marsa Matruh', country: 'Egypt', latitude: 31.3525, longitude: 27.2453, timezone: 'Africa/Cairo' },
];

/**
 * Get city by name
 */
export function getCityByName(name: string): City | undefined {
  return EGYPTIAN_CITIES.find(
    (city) => city.name.toLowerCase() === name.toLowerCase()
  );
}

/**
 * Get all cities
 */
export function getAllCities(): City[] {
  return [...EGYPTIAN_CITIES];
}

/**
 * Search cities by name (case-insensitive partial match)
 */
export function searchCities(query: string): City[] {
  const lowerQuery = query.toLowerCase();
  return EGYPTIAN_CITIES.filter((city) =>
    city.name.toLowerCase().includes(lowerQuery)
  );
}

