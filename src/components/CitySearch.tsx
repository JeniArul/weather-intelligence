/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2, Clock } from 'lucide-react';
import { GeocodingResult } from '../types';

interface CitySearchProps {
  onSelectCity: (city: GeocodingResult) => void;
  currentCity?: GeocodingResult;
}

export const CitySearch: React.FC<CitySearchProps> = ({ onSelectCity, currentCity }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<GeocodingResult[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load recent searches on mount
  useEffect(() => {
    const saved = localStorage.getItem('weather_recent_searches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Error parsing recent searches', e);
      }
    }
  }, []);

  // Save recent search helper
  const saveToRecent = (city: GeocodingResult) => {
    const updated = [
      city,
      ...recentSearches.filter((item) => `${item.latitude}-${item.longitude}` !== `${city.latitude}-${city.longitude}`)
    ].slice(0, 5); // Keep last 5

    setRecentSearches(updated);
    localStorage.setItem('weather_recent_searches', JSON.stringify(updated));
  };

  // Debounced geocoding search
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setError(null);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
        if (!res.ok) {
          throw new Error('Failed to fetch city coordinates');
        }
        const data = await res.json();
        setSuggestions(data.results || []);
        if (data.results && data.results.length === 0) {
          setError('City not found. Please try another query.');
        }
      } catch (err: any) {
        setError('Connection error. Please try again.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 450); // 450ms debounce

    return () => clearTimeout(delayDebounce);
  }, [query]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (city: GeocodingResult) => {
    onSelectCity(city);
    saveToRecent(city);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
    setError(null);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setError(null);
  };

  return (
    <div className="relative w-full max-w-xl mx-auto z-50" ref={dropdownRef} id="city-search-container">
      <div className="relative flex items-center w-full">
        <Search className="absolute left-4 text-white/40 w-5 h-5 pointer-events-none" />
        <input
          id="search-input"
          type="text"
          className="w-full pl-12 pr-12 py-3.5 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 text-white placeholder:text-white/30 transition-all text-base"
          placeholder="Search for a city (e.g. Paris, Tokyo, San Francisco)..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
        />
        {loading ? (
          <Loader2 className="absolute right-4 text-blue-400 w-5 h-5 animate-spin" />
        ) : query ? (
          <button
            id="clear-search-btn"
            onClick={handleClear}
            className="absolute right-4 text-white/40 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <div className="absolute right-4 text-xs font-mono text-white/30 border border-white/10 px-1.5 py-0.5 rounded pointer-events-none hidden sm:block bg-white/5">
            ⌘ K
          </div>
        )}
      </div>

      {isOpen && (
        <div
          id="search-dropdown"
          className="absolute w-full mt-2 bg-[#0c1224]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-96 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-150"
        >
          {error && (
            <div id="search-error" className="p-4 text-sm text-amber-200 bg-amber-500/10 border-b border-white/5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              {error}
            </div>
          )}

          {/* Suggestions List */}
          {suggestions.length > 0 && (
            <div id="suggestions-list" className="py-2 border-b border-white/5">
              <div className="px-4 py-1.5 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                Matching Cities
              </div>
              {suggestions.map((city) => (
                <button
                  id={`suggestion-item-${city.id}`}
                  key={city.id}
                  onClick={() => handleSelect(city)}
                  className="w-full px-4 py-3 text-left hover:bg-white/5 flex items-center justify-between transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-500/10 transition-colors">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-white group-hover:text-blue-300 transition-colors">{city.name}</div>
                      <div className="text-xs text-white/50">
                        {[city.admin1, city.country].filter(Boolean).join(', ')}
                      </div>
                    </div>
                  </div>
                  {city.country_code && (
                    <span className="px-2.5 py-1 bg-white/5 border border-white/10 text-white/70 rounded-lg text-xs font-semibold uppercase font-mono">
                      {city.country_code}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Recent Searches List */}
          {recentSearches.length > 0 && query.trim().length === 0 && (
            <div id="recent-searches-list" className="py-2">
              <div className="px-4 py-1.5 text-[10px] font-bold text-white/40 uppercase tracking-widest flex justify-between items-center">
                <span>Recent Searches</span>
                <button
                  id="clear-recents-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setRecentSearches([]);
                    localStorage.removeItem('weather_recent_searches');
                  }}
                  className="text-[10px] text-white/40 hover:text-rose-400 transition-colors normal-case font-bold cursor-pointer"
                >
                  Clear history
                </button>
              </div>
              {recentSearches.map((city, index) => (
                <button
                  id={`recent-item-${index}`}
                  key={`${city.latitude}-${city.longitude}-${index}`}
                  onClick={() => handleSelect(city)}
                  className="w-full px-4 py-2.5 text-left hover:bg-white/5 flex items-center gap-3 transition-colors text-sm text-white/80 font-medium cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-white/30" />
                  <span>
                    {city.name}
                    <span className="text-xs text-white/40 font-normal">
                      {' '}
                      - {[city.admin1, city.country].filter(Boolean).join(', ')}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Prompt/Guide */}
          {suggestions.length === 0 && !error && recentSearches.length === 0 && (
            <div id="search-hint" className="p-5 text-center text-white/40 text-sm">
              Type at least 2 characters to trigger the smart search...
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CitySearch;
