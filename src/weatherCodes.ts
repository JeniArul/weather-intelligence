/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WeatherCodeDetails } from './types';

export const weatherCodeMap: Record<number, WeatherCodeDetails> = {
  0: {
    label: 'Clear Sky',
    icon: 'Sun',
    theme: 'from-amber-400 to-orange-500 text-amber-950 bg-amber-50/50',
    description: 'Perfect, cloudless sky. Ideal for outdoor activities.'
  },
  1: {
    label: 'Mainly Clear',
    icon: 'SunDim',
    theme: 'from-yellow-400 to-amber-500 text-amber-900 bg-yellow-50/50',
    description: 'Mostly sunny with a few passing clouds.'
  },
  2: {
    label: 'Partly Cloudy',
    icon: 'CloudSun',
    theme: 'from-sky-300 to-indigo-400 text-indigo-950 bg-sky-50/50',
    description: 'A mix of sun and clouds.'
  },
  3: {
    label: 'Overcast',
    icon: 'Cloud',
    theme: 'from-slate-400 to-slate-500 text-slate-950 bg-slate-100/70',
    description: 'Gray, solid cloud cover. Dull lighting.'
  },
  45: {
    label: 'Foggy',
    icon: 'CloudFog',
    theme: 'from-zinc-300 to-zinc-400 text-zinc-900 bg-zinc-50/70',
    description: 'Low visibility due to thick fog.'
  },
  48: {
    label: 'Depositing Rime Fog',
    icon: 'CloudFog',
    theme: 'from-zinc-300 to-blue-300 text-blue-950 bg-blue-50/70',
    description: 'Extremely cold fog causing ice build-up on surfaces.'
  },
  51: {
    label: 'Light Drizzle',
    icon: 'CloudDrizzle',
    theme: 'from-sky-300 to-blue-400 text-blue-950 bg-blue-50/50',
    description: 'Very light, fine rain.'
  },
  53: {
    label: 'Moderate Drizzle',
    icon: 'CloudDrizzle',
    theme: 'from-sky-400 to-blue-500 text-blue-950 bg-blue-50/60',
    description: 'Steady, fine rain.'
  },
  55: {
    label: 'Dense Drizzle',
    icon: 'CloudDrizzle',
    theme: 'from-blue-400 to-blue-500 text-blue-950 bg-blue-100/50',
    description: 'Thick drizzle limiting visibility.'
  },
  56: {
    label: 'Light Freezing Drizzle',
    icon: 'CloudSnow',
    theme: 'from-cyan-300 to-blue-400 text-cyan-950 bg-cyan-50/50',
    description: 'Drizzle that freezes immediately on contact with surfaces.'
  },
  57: {
    label: 'Dense Freezing Drizzle',
    icon: 'CloudSnow',
    theme: 'from-cyan-400 to-blue-500 text-cyan-950 bg-cyan-100/60',
    description: 'Thick freezing drizzle, icy surfaces.'
  },
  61: {
    label: 'Slight Rain',
    icon: 'CloudRain',
    theme: 'from-blue-300 to-indigo-400 text-indigo-950 bg-blue-50/50',
    description: 'Gentle, light rain showers.'
  },
  63: {
    label: 'Moderate Rain',
    icon: 'CloudRain',
    theme: 'from-blue-400 to-indigo-500 text-indigo-950 bg-blue-100/50',
    description: 'Steady rain. Umbrella advised.'
  },
  65: {
    label: 'Heavy Rain',
    icon: 'CloudRainWind',
    theme: 'from-blue-500 to-indigo-600 text-indigo-50 bg-indigo-900/40 border-indigo-200',
    description: 'Torrential downpour. Possible localized pooling.'
  },
  66: {
    label: 'Light Freezing Rain',
    icon: 'CloudSnow',
    theme: 'from-cyan-300 to-blue-500 text-cyan-950 bg-cyan-50/50',
    description: 'Slight rain freezing instantly. Dangerous black ice.'
  },
  67: {
    label: 'Heavy Freezing Rain',
    icon: 'CloudSnow',
    theme: 'from-cyan-500 to-blue-600 text-cyan-50 bg-cyan-950/40',
    description: 'Heavy freezing rain. Extremely slick roads.'
  },
  71: {
    label: 'Slight Snowfall',
    icon: 'CloudSnow',
    theme: 'from-teal-100 to-sky-200 text-slate-900 bg-sky-50/70',
    description: 'Light snow flurries. Minor accumulation.'
  },
  73: {
    label: 'Moderate Snowfall',
    icon: 'CloudSnow',
    theme: 'from-slate-100 to-sky-300 text-slate-950 bg-sky-100/70',
    description: 'Steady snow. Beautiful but slick.'
  },
  75: {
    label: 'Heavy Snowfall',
    icon: 'Snowflake',
    theme: 'from-sky-200 to-blue-400 text-blue-950 bg-blue-50/80 border-blue-200',
    description: 'Major snowfall with accumulation. Travel impact expected.'
  },
  77: {
    label: 'Snow Grains',
    icon: 'Snowflake',
    theme: 'from-slate-200 to-slate-300 text-slate-900 bg-slate-50/80',
    description: 'Tiny white grains of ice.'
  },
  80: {
    label: 'Slight Rain Showers',
    icon: 'CloudRain',
    theme: 'from-blue-300 to-sky-400 text-blue-950 bg-blue-50/50',
    description: 'Brief, passing light rain.'
  },
  81: {
    label: 'Moderate Rain Showers',
    icon: 'CloudRain',
    theme: 'from-blue-400 to-indigo-400 text-indigo-950 bg-blue-50/60',
    description: 'Sudden, steady showers.'
  },
  82: {
    label: 'Violent Rain Showers',
    icon: 'CloudRainWind',
    theme: 'from-blue-600 to-indigo-700 text-white bg-indigo-950/40 border-indigo-400',
    description: 'Extreme, localized downpour. Watch out for flash floods.'
  },
  85: {
    label: 'Slight Snow Showers',
    icon: 'CloudSnow',
    theme: 'from-sky-200 to-sky-300 text-sky-950 bg-sky-50/60',
    description: 'Brief, light snow showers.'
  },
  86: {
    label: 'Heavy Snow Showers',
    icon: 'Snowflake',
    theme: 'from-sky-300 to-blue-300 text-blue-950 bg-blue-50/80',
    description: 'Short bursts of intense snow.'
  },
  95: {
    label: 'Thunderstorm',
    icon: 'CloudLightning',
    theme: 'from-purple-500 to-slate-700 text-purple-50 bg-purple-950/40 border-purple-400',
    description: 'Lightning, thunder, and rain showers.'
  },
  96: {
    label: 'Thunderstorm with Slight Hail',
    icon: 'CloudLightning',
    theme: 'from-purple-600 to-slate-800 text-purple-50 bg-purple-950/50 border-purple-400',
    description: 'Thunderstorm accompanied by small hail.'
  },
  99: {
    label: 'Thunderstorm with Heavy Hail',
    icon: 'CloudLightning',
    theme: 'from-purple-700 to-violet-900 text-purple-100 bg-purple-950/65 border-violet-500',
    description: 'Severe thunderstorm with heavy, damaging hail.'
  }
};

export function getWeatherCodeDetails(code: number): WeatherCodeDetails {
  return weatherCodeMap[code] || {
    label: 'Unknown',
    icon: 'CloudQuestion',
    theme: 'from-gray-300 to-gray-400 text-gray-900 bg-gray-50/50',
    description: 'Weather conditions not specified.'
  };
}
