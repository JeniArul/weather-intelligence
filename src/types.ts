/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Geocoding result from Open-Meteo
export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
}

// Complete weather codes mapping
export interface WeatherCodeDetails {
  label: string;
  icon: string;
  theme: string; // Tailwind class background
  description: string;
}

// Current weather info mapped from Open-Meteo
export interface CurrentWeather {
  time: string;
  temperature: number;
  apparentTemperature: number;
  isDay: boolean;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weatherCode: number;
  cloudCover: number;
  windSpeed: number;
  windDirection: number;
  relativeHumidity: number;
}

// Daily weather forecast mapped from Open-Meteo
export interface DailyForecastDay {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  apparentTempMax: number;
  apparentTempMin: number;
  sunrise: string;
  sunset: string;
  precipitationSum: number;
  precipitationProbability: number;
  windSpeedMax: number;
  windGustsMax: number;
  uvIndexMax: number;
}

export interface WeatherData {
  city: GeocodingResult;
  current: CurrentWeather;
  daily: DailyForecastDay[];
  timezone: string;
  elevation: number;
}

// AI-driven weather recommendation
export interface WeatherInsight {
  summary: string;
  persona: string;
  outdoorSuitability: number; // 0 to 100
  indoorSuitability: number; // 0 to 100
  travelStatus: 'Clear' | 'Cautious' | 'Alert';
  travelStatusReason: string;
  outdoorActivities: string[];
  indoorActivities: string[];
  clothingSuggestions: string[];
  healthSafetyTips: string[];
}

export type RecommendationPersona = 'Standard Planner' | 'Athletic/Runner' | 'Family Outing' | 'Fashion/Style Guide' | 'Elderly & Sensitive';
