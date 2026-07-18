/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  CloudSun,
  MapPin,
  RefreshCw,
  Sparkles,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  Compass,
  ArrowRight
} from 'lucide-react';
import { GeocodingResult, WeatherData, WeatherInsight, RecommendationPersona } from './types';
import CitySearch from './components/CitySearch';
import CurrentWeatherHero from './components/CurrentWeatherHero';
import ForecastSection from './components/ForecastSection';
import IntelligencePanel from './components/IntelligencePanel';

export default function App() {
  // Application State
  const [selectedCity, setSelectedCity] = useState<GeocodingResult | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [selectedPersona, setSelectedPersona] = useState<RecommendationPersona>('Standard Planner');
  const [recommendation, setRecommendation] = useState<WeatherInsight | null>(null);

  // Loading & Error States
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [recLoading, setRecLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [isAI, setIsAI] = useState(true);
  const [aiWarning, setAiWarning] = useState<string | undefined>(undefined);

  // Initial Boot: Default to "London, GB" to showcase beautiful weather intelligence instantly
  useEffect(() => {
    const defaultCity: GeocodingResult = {
      id: 2643743,
      name: 'London',
      latitude: 51.50853,
      longitude: -0.12574,
      country: 'United Kingdom',
      country_code: 'GB',
      admin1: 'England'
    };
    handleCitySelect(defaultCity);
  }, []);

  // Fetch Weather details whenever a new city is selected
  const handleCitySelect = async (city: GeocodingResult) => {
    setSelectedCity(city);
    setSelectedDayIndex(0); // Reset to today
    setWeatherLoading(true);
    setWeatherError(null);
    setRecommendation(null);

    try {
      const queryParams = new URLSearchParams({
        lat: city.latitude.toString(),
        lon: city.longitude.toString(),
        name: city.name,
        country: city.country || '',
        country_code: city.country_code || '',
        admin1: city.admin1 || ''
      });

      const res = await fetch(`/api/weather?${queryParams.toString()}`);
      if (!res.ok) {
        throw new Error(`Failed to load forecast for ${city.name}.`);
      }

      const data = (await res.json()) as WeatherData;
      setWeatherData(data);
    } catch (err: any) {
      console.error('Error fetching weather:', err);
      setWeatherError(err.message || 'Unable to retrieve weather forecast. Please check your internet connection.');
    } finally {
      setWeatherLoading(false);
    }
  };

  // Fetch planning recommendations whenever selected weather, active day index, or persona shifts!
  useEffect(() => {
    if (!weatherData) return;

    const fetchRecommendations = async () => {
      setRecLoading(true);
      setAiWarning(undefined);
      try {
        // Construct weatherData payload pointing specifically to the active forecast day
        // This makes sure the local recommendation engine or Gemini can analyze any of the 7 days!
        const payloadData: WeatherData = {
          ...weatherData,
          current: selectedDayIndex === 0 ? weatherData.current : {
            ...weatherData.current,
            temperature: (weatherData.daily[selectedDayIndex].tempMax + weatherData.daily[selectedDayIndex].tempMin) / 2,
            apparentTemperature: (weatherData.daily[selectedDayIndex].apparentTempMax + weatherData.daily[selectedDayIndex].apparentTempMin) / 2,
            weatherCode: weatherData.daily[selectedDayIndex].weatherCode,
            precipitation: weatherData.daily[selectedDayIndex].precipitationSum,
            relativeHumidity: 60, // estimate for forecast
            windSpeed: weatherData.daily[selectedDayIndex].windSpeedMax,
            cloudCover: 50
          }
        };

        const res = await fetch('/api/weather/recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            weatherData: payloadData,
            persona: selectedPersona
          })
        });

        if (!res.ok) {
          throw new Error('Recommendations engine returned status error');
        }

        const result = await res.json();
        setRecommendation(result.insight);
        setIsAI(result.isAI);
        setAiWarning(result.warning);
      } catch (err) {
        console.error('Error fetching recommendations:', err);
        // Fallback or notice
      } finally {
        setRecLoading(false);
      }
    };

    fetchRecommendations();
  }, [weatherData, selectedDayIndex, selectedPersona]);

  // Handle reload current city
  const handleRefresh = () => {
    if (selectedCity) {
      handleCitySelect(selectedCity);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white flex flex-col font-sans relative overflow-x-hidden" id="app-root">
      {/* Dynamic Atmospheric Background Blurs */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] via-[#1e1b4b] to-[#020617] -z-10"></div>
      <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[140px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-[-150px] left-[-100px] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[160px] pointer-events-none -z-10"></div>

      {/* Global Header */}
      <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 sticky top-0 z-40" id="header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl flex items-center justify-center text-blue-400">
              <CloudSun className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white leading-none">
                Weather<span className="text-blue-400">Intelligence</span>
              </h1>
              <p className="text-[10px] text-blue-300/40 uppercase tracking-wider font-bold mt-0.5">
                Dynamic Decision Engine v2.4
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {selectedCity && (
              <button
                id="refresh-btn"
                onClick={handleRefresh}
                disabled={weatherLoading}
                className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-xl border border-white/10 transition-all focus:outline-none cursor-pointer"
                title="Refresh current city"
              >
                <RefreshCw className={`w-4 h-4 ${weatherLoading ? 'animate-spin text-blue-400' : ''}`} />
              </button>
            )}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-white/5 backdrop-blur-md border border-white/10 rounded-full text-xs font-semibold text-blue-300">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span>Live: Open-Meteo</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 z-10">
        {/* City Lookup Section */}
        <div className="space-y-2 text-center max-w-2xl mx-auto" id="search-section">
          <h2 className="text-3xl font-black text-white tracking-tight sm:text-4xl">
            Where are you planning today?
          </h2>
          <p className="text-white/60 text-sm font-medium">
            Search any global city to fetch current parameters and customize intelligent recommendations.
          </p>
          <div className="pt-2">
            <CitySearch onSelectCity={handleCitySelect} currentCity={selectedCity || undefined} />
          </div>
        </div>

        {/* Errors Alert Banner */}
        {weatherError && (
          <div
            id="weather-error-banner"
            className="p-4 bg-rose-500/10 border border-rose-500/20 backdrop-blur-md rounded-2xl flex items-start gap-3 text-rose-200 max-w-3xl mx-auto"
          >
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm text-rose-300">Weather Retrievable Issue</h4>
              <p className="text-xs font-medium opacity-90 mt-1">{weatherError}</p>
              <button
                onClick={() => selectedCity && handleCitySelect(selectedCity)}
                className="mt-2.5 px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold transition-all text-white focus:outline-none cursor-pointer"
              >
                Try Re-fetching
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Grid */}
        {weatherLoading ? (
          /* Main Dashboard Loading State */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="dashboard-loading-skeletons">
            {/* Left side Loading */}
            <div className="lg:col-span-7 space-y-6">
              <div className="h-64 bg-white/5 border border-white/10 rounded-[32px] animate-pulse"></div>
              <div className="h-28 bg-white/5 border border-white/10 rounded-[32px] animate-pulse"></div>
            </div>
            {/* Right side Loading */}
            <div className="lg:col-span-5">
              <div className="h-[450px] bg-white/5 border border-white/10 rounded-[32px] animate-pulse"></div>
            </div>
          </div>
        ) : weatherData ? (
          /* Main Weather Display Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="dashboard-layout">
            {/* Left Column: Meteorological stats */}
            <div className="lg:col-span-7 space-y-6">
              {/* Main Weather Metric Showcase Card */}
              <CurrentWeatherHero weatherData={weatherData} selectedDayIndex={selectedDayIndex} />

              {/* 7-Day Forecast Row Card */}
              <ForecastSection
                weatherData={weatherData}
                selectedDayIndex={selectedDayIndex}
                onSelectDayIndex={setSelectedDayIndex}
              />
            </div>

            {/* Right Column: AI recommendations and Planning intelligence */}
            <div className="lg:col-span-5">
              <IntelligencePanel
                insight={recommendation}
                loading={recLoading}
                selectedPersona={selectedPersona}
                onSelectPersona={setSelectedPersona}
                isAI={isAI}
                warning={aiWarning}
              />
            </div>
          </div>
        ) : (
          /* Initial Empty Prompt State */
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-4" id="empty-state">
            <CloudSun className="w-16 h-16 text-white/20 animate-bounce" />
            <div>
              <h3 className="font-extrabold text-xl text-white/80">No Location Selected</h3>
              <p className="text-white/40 text-sm max-w-md mx-auto mt-1">
                Please type a city name in the input bar above to load current weather and strategic travel suggestions.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Global Footer */}
      <footer className="bg-black/25 border-t border-white/5 py-6 mt-12 text-center text-xs text-white/40 font-semibold" id="footer">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Weather Intelligence Core. Powered keylessly by Open-Meteo & Gemini-3.5-flash AI.</p>
          <div className="flex items-center space-x-6 text-[10px] uppercase tracking-wider">
            <span>API Status: Operational</span>
            <span className="text-blue-400">Metric Units</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
