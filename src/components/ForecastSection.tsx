/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { CloudRain, Sun } from 'lucide-react';
import { WeatherData } from '../types';
import { getWeatherCodeDetails } from '../weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastSectionProps {
  weatherData: WeatherData;
  selectedDayIndex: number;
  onSelectDayIndex: (index: number) => void;
}

export const ForecastSection: React.FC<ForecastSectionProps> = ({
  weatherData,
  selectedDayIndex,
  onSelectDayIndex
}) => {
  const daily = weatherData.daily;

  // Helper to get formatted day names
  const getDayLabel = (dateStr: string, index: number) => {
    if (index === 0) return 'Today';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const getMonthDateLabel = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-4" id="forecast-section-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span>7-Day Strategic Forecast</span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-blue-300 font-mono uppercase tracking-wider">
            Weekly
          </span>
        </h3>
        <p className="text-xs text-white/40 font-medium">Select a day to inspect details & trigger recommendations</p>
      </div>

      {/* Horizontal deck scrollable on mobile, flex grid on desktop */}
      <div
        className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-7"
        id="forecast-days-list"
      >
        {daily.map((day, index) => {
          const details = getWeatherCodeDetails(day.weatherCode);
          const isSelected = index === selectedDayIndex;

          return (
            <motion.button
              id={`forecast-day-btn-${index}`}
              key={day.date}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectDayIndex(index)}
              className={`flex-shrink-0 w-32 sm:w-auto p-4 rounded-2xl border transition-all text-center flex flex-col justify-between cursor-pointer focus:outline-none ${
                isSelected
                  ? 'bg-blue-500/20 border-blue-400/40 text-white shadow-xl shadow-blue-500/10'
                  : 'bg-white/5 backdrop-blur-md border-white/10 text-white hover:bg-white/10 shadow-sm'
              }`}
            >
              <div className="space-y-0.5">
                <span className={`text-sm font-extrabold block ${isSelected ? 'text-blue-300' : 'text-white/90'}`}>
                  {getDayLabel(day.date, index)}
                </span>
                <span className={`text-[10px] font-semibold block ${isSelected ? 'text-blue-300/60' : 'text-white/40'}`}>
                  {getMonthDateLabel(day.date)}
                </span>
              </div>

              {/* Weather Icon in the center */}
              <div className="my-4 flex justify-center">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                    isSelected ? 'bg-blue-500/25 border border-blue-400/30' : 'bg-white/5 border border-white/10'
                  }`}
                >
                  <WeatherIcon
                    name={details.icon}
                    className={`w-6 h-6 ${isSelected ? 'text-blue-300 drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]' : 'text-white/80'}`}
                  />
                </div>
              </div>

              {/* Temp and precip info */}
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-1.5 text-xs">
                  <span className="font-extrabold">{Math.round(day.tempMax)}°</span>
                  <span className={`opacity-30 font-semibold ${isSelected ? 'text-blue-300' : 'text-white/40'}`}>/</span>
                  <span className={`font-medium ${isSelected ? 'text-blue-200/80' : 'text-white/60'}`}>
                    {Math.round(day.tempMin)}°
                  </span>
                </div>

                {/* Rain Probability indicator */}
                <div className="flex items-center justify-center gap-1">
                  <CloudRain className={`w-3 h-3 ${isSelected ? 'text-blue-400' : 'text-blue-400/70'}`} />
                  <span className={`text-[10px] font-bold ${isSelected ? 'text-blue-200' : 'text-white/50'}`}>
                    {day.precipitationProbability}%
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default ForecastSection;
