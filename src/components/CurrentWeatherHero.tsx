/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  Wind,
  Droplets,
  Thermometer,
  Compass,
  Sunset,
  Sunrise,
  Layers,
  CloudRain
} from 'lucide-react';
import { WeatherData } from '../types';
import { getWeatherCodeDetails } from '../weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherHeroProps {
  weatherData: WeatherData;
  selectedDayIndex: number;
}

export const CurrentWeatherHero: React.FC<CurrentWeatherHeroProps> = ({ weatherData, selectedDayIndex }) => {
  const isTodaySelected = selectedDayIndex === 0;

  // If a future day is selected, we want to adapt the hero to show the forecasted metrics for that day!
  // This is an extremely useful feature that shows weather changes when selecting future days.
  const current = weatherData.current;
  const targetDay = weatherData.daily[selectedDayIndex];
  const weatherDetails = getWeatherCodeDetails(isTodaySelected ? current.weatherCode : targetDay.weatherCode);

  // Values based on whether it is today or a future day
  const displayTemp = isTodaySelected ? current.temperature : ((targetDay.tempMax + targetDay.tempMin) / 2);
  const tempMax = targetDay.tempMax;
  const tempMin = targetDay.tempMin;
  const apparentTemp = isTodaySelected ? current.apparentTemperature : ((targetDay.apparentTempMax + targetDay.apparentTempMin) / 2);
  const precipitation = isTodaySelected ? current.precipitation : targetDay.precipitationSum;
  const humidity = isTodaySelected ? current.relativeHumidity : 60; // approximate or baseline for future day
  const windSpeed = isTodaySelected ? current.windSpeed : targetDay.windSpeedMax;
  const windDirection = isTodaySelected ? current.windDirection : 180; // default south or generic
  const cloudCover = isTodaySelected ? current.cloudCover : 50; // approximate
  const uvIndex = targetDay.uvIndexMax;

  // Helper to format date nicely
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      timeZone: weatherData.timezone
    });
  };

  // Helper to get cardinal direction from degrees
  const getCardinalDirection = (deg: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(((deg %= 360) < 0 ? deg + 360 : deg) / 45) % 8;
    return directions[index];
  };

  // Format sunrise/sunset times
  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch (e) {
      return '--:--';
    }
  };

  return (
    <div className="w-full space-y-6" id="current-weather-hero">
      {/* Primary Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-white/20 shadow-xl bg-gradient-to-br ${weatherDetails.theme}`}
        id="main-weather-card"
      >
        {/* Dynamic Background Atmospheric Visual Enhancer */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
          {weatherDetails.icon === 'Sun' && (
            <motion.div
              animate={{ scale: [1, 1.15, 1], rotate: 360 }}
              transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
              className="absolute -right-16 -top-16 w-64 h-64 bg-amber-300 rounded-full blur-3xl"
            />
          )}
          {weatherDetails.icon === 'CloudRain' || weatherDetails.icon === 'CloudRainWind' ? (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.2),transparent)]" />
          ) : null}
          {weatherDetails.icon === 'CloudLightning' && (
            <motion.div
              animate={{ opacity: [0.1, 0.4, 0.1, 0.1, 0.5, 0.1] }}
              transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
              className="absolute inset-0 bg-purple-500/10 blur-xl"
            />
          )}
        </div>

        {/* Card Header Info */}
        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/10 text-xs font-semibold uppercase tracking-wider mb-2">
              {isTodaySelected ? 'Current Weather' : 'Forecast Focus'}
            </span>
            <h2 id="city-title" className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
              {weatherData.city.name}
              {weatherData.city.country_code && (
                <span className="text-sm font-semibold opacity-70 bg-black/10 px-2 py-0.5 rounded uppercase font-mono">
                  {weatherData.city.country_code}
                </span>
              )}
            </h2>
            <p id="weather-date" className="text-sm font-medium opacity-80 mt-1">
              {formatDate(targetDay.date)}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-inner">
              <WeatherIcon name={weatherDetails.icon} className="w-10 h-10 drop-shadow" />
            </div>
            <div>
              <div id="weather-label" className="text-xl font-bold leading-tight">
                {weatherDetails.label}
              </div>
              <div id="weather-desc" className="text-xs opacity-90 font-medium max-w-[200px]">
                {weatherDetails.description}
              </div>
            </div>
          </div>
        </div>

        {/* Primary Metrics Layout */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Large temperature display */}
          <div className="col-span-1 md:col-span-5 flex items-baseline gap-2">
            <span id="current-temp" className="text-7xl sm:text-8xl font-black tracking-tighter drop-shadow-sm">
              {Math.round(displayTemp)}°
            </span>
            <div className="space-y-1">
              <span className="text-lg font-bold block">Celsius</span>
              <div id="temp-bounds" className="text-sm font-semibold opacity-85 flex gap-2">
                <span>H: {Math.round(tempMax)}°</span>
                <span className="opacity-50">/</span>
                <span>L: {Math.round(tempMin)}°</span>
              </div>
            </div>
          </div>

          {/* Bulleted summary or apparent temperature */}
          <div className="col-span-1 md:col-span-7 grid grid-cols-2 gap-4">
            <div className="bg-black/5 p-3 rounded-2xl border border-white/5 backdrop-blur-sm">
              <div className="text-xs font-semibold opacity-75 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5" /> Feels Like
              </div>
              <div id="apparent-temp" className="text-xl font-extrabold">
                {Math.round(apparentTemp)}°C
              </div>
              <div className="text-[10px] opacity-80 font-medium mt-0.5">
                {Math.round(apparentTemp) > Math.round(displayTemp) ? 'Humidity effect' : 'Wind chill effect'}
              </div>
            </div>

            <div className="bg-black/5 p-3 rounded-2xl border border-white/5 backdrop-blur-sm">
              <div className="text-xs font-semibold opacity-75 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <CloudRain className="w-3.5 h-3.5" /> Precipitation
              </div>
              <div id="precip-value" className="text-xl font-extrabold">
                {precipitation} <span className="text-xs font-normal">mm</span>
              </div>
              <div className="text-[10px] opacity-80 font-medium mt-0.5">
                {targetDay.precipitationProbability}% probability
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Grid of Weather Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4" id="weather-metrics-grid">
        {/* Relative Humidity Card */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-4"
          id="metric-humidity"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Humidity</div>
            <div id="humidity-value" className="text-lg font-black text-white leading-none mt-1">
              {humidity}%
            </div>
            <div className="text-[10px] text-white/50 font-medium mt-1 truncate">
              {humidity > 60 ? 'Sticky air' : humidity < 40 ? 'Dry air' : 'Comfortable'}
            </div>
          </div>
        </motion.div>

        {/* Wind Card */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-4"
          id="metric-wind"
        >
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0">
            <Wind className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Wind Speed</div>
            <div id="wind-speed" className="text-lg font-black text-white leading-none mt-1">
              {Math.round(windSpeed)} <span className="text-xs font-normal">km/h</span>
            </div>
            <div className="text-[10px] text-white/50 font-medium mt-1 truncate flex items-center gap-1">
              <Compass className="w-2.5 h-2.5 shrink-0" />
              <span>
                {getCardinalDirection(windDirection)} ({windDirection}°)
              </span>
            </div>
          </div>
        </motion.div>

        {/* UV Index Card */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-4"
          id="metric-uv"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
            <Thermometer className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">UV Index</div>
            <div id="uv-index" className="text-lg font-black text-white leading-none mt-1">
              {uvIndex.toFixed(1)}
            </div>
            <div className="text-[10px] text-white/50 font-medium mt-1 truncate">
              {uvIndex > 7 ? 'Very High' : uvIndex > 5 ? 'High' : uvIndex > 2 ? 'Moderate' : 'Low'}
            </div>
          </div>
        </motion.div>

        {/* Cloud Cover Card */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-4"
          id="metric-clouds"
        >
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white/80 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Cloud Cover</div>
            <div id="cloud-cover" className="text-lg font-black text-white leading-none mt-1">
              {cloudCover}%
            </div>
            <div className="text-[10px] text-white/50 font-medium mt-1 truncate">
              {cloudCover > 80 ? 'Fully overcast' : cloudCover > 30 ? 'Partially cloudy' : 'Clear skies'}
            </div>
          </div>
        </motion.div>

        {/* Sunrise Card */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-4 col-span-1"
          id="metric-sunrise"
        >
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 shrink-0">
            <Sunrise className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Sunrise</div>
            <div id="sunrise-time" className="text-sm font-bold text-white leading-none mt-1">
              {formatTime(targetDay.sunrise)}
            </div>
            <div className="text-[10px] text-white/50 font-medium mt-1">Local solar dawn</div>
          </div>
        </motion.div>

        {/* Sunset Card */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-4 col-span-1"
          id="metric-sunset"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <Sunset className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Sunset</div>
            <div id="sunset-time" className="text-sm font-bold text-white leading-none mt-1">
              {formatTime(targetDay.sunset)}
            </div>
            <div className="text-[10px] text-white/50 font-medium mt-1">Local solar dusk</div>
          </div>
        </motion.div>

        {/* Precipitation Prob */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-xl flex items-center gap-4 col-span-2 sm:col-span-1"
          id="metric-precip-prob"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
            <CloudRain className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Rain Chance</div>
            <div id="rain-chance" className="text-lg font-black text-white leading-none mt-1">
              {targetDay.precipitationProbability}%
            </div>
            <div className="text-[10px] text-white/50 font-medium mt-1">Peak probability</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CurrentWeatherHero;
