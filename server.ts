/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { GeocodingResult, WeatherData, WeatherInsight, CurrentWeather, DailyForecastDay } from './src/types';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// API Routes

/**
 * Geocode Search API
 * Endpoint: /api/geocode?q=London
 */
app.get('/api/geocode', async (req: Request, res: Response) => {
  const query = req.query.q as string;
  if (!query || query.trim().length < 2) {
    res.json({ results: [] });
    return;
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Open-Meteo Geocoding API returned status ${response.status}`);
    }
    const data = await response.json();
    res.json({ results: data.results || [] });
  } catch (error: any) {
    console.error('Error fetching geocoding data:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch location data' });
  }
});

/**
 * Weather Forecast API
 * Endpoint: /api/weather?lat=51.50&lon=-0.12&name=London&country_code=GB
 */
app.get('/api/weather', async (req: Request, res: Response) => {
  const lat = req.query.lat as string;
  const lon = req.query.lon as string;
  const name = req.query.name as string || 'Unknown City';
  const country = req.query.country as string || '';
  const country_code = req.query.country_code as string || '';
  const admin1 = req.query.admin1 as string || '';

  if (!lat || !lon) {
    res.status(400).json({ error: 'Latitude and Longitude parameters are required' });
    return;
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,shortwave_radiation_sum,uv_index_max&timezone=auto`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Open-Meteo Forecast API returned status ${response.status}`);
    }
    const rawData = await response.json();

    const currentRaw = rawData.current;
    const dailyRaw = rawData.daily;

    if (!currentRaw || !dailyRaw) {
      throw new Error('Incomplete weather forecast data returned from Open-Meteo API');
    }

    // Map current weather details
    const current: CurrentWeather = {
      time: currentRaw.time,
      temperature: currentRaw.temperature_2m,
      apparentTemperature: currentRaw.apparent_temperature,
      isDay: currentRaw.is_day === 1,
      precipitation: currentRaw.precipitation,
      rain: currentRaw.rain,
      showers: currentRaw.showers,
      snowfall: currentRaw.snowfall,
      weatherCode: currentRaw.weather_code,
      cloudCover: currentRaw.cloud_cover,
      windSpeed: currentRaw.wind_speed_10m,
      windDirection: currentRaw.wind_direction_10m,
      relativeHumidity: currentRaw.relative_humidity_2m,
    };

    // Map daily forecast details
    const daily: DailyForecastDay[] = [];
    const length = dailyRaw.time.length;
    for (let i = 0; i < length; i++) {
      daily.push({
        date: dailyRaw.time[i],
        weatherCode: dailyRaw.weather_code[i],
        tempMax: dailyRaw.temperature_2m_max[i],
        tempMin: dailyRaw.temperature_2m_min[i],
        apparentTempMax: dailyRaw.apparent_temperature_max[i],
        apparentTempMin: dailyRaw.apparent_temperature_min[i],
        sunrise: dailyRaw.sunrise[i],
        sunset: dailyRaw.sunset[i],
        precipitationSum: dailyRaw.precipitation_sum[i],
        precipitationProbability: dailyRaw.precipitation_probability_max[i] ?? 0,
        windSpeedMax: dailyRaw.wind_speed_10m_max[i],
        windGustsMax: dailyRaw.wind_gusts_10m_max[i] ?? dailyRaw.wind_speed_10m_max[i],
        uvIndexMax: dailyRaw.uv_index_max[i] ?? 0,
      });
    }

    const city: GeocodingResult = {
      id: Math.random(), // fallback
      name,
      latitude: parseFloat(lat),
      longitude: parseFloat(lon),
      country,
      country_code,
      admin1,
    };

    const weatherData: WeatherData = {
      city,
      current,
      daily,
      timezone: rawData.timezone,
      elevation: rawData.elevation,
    };

    res.json(weatherData);
  } catch (error: any) {
    console.error('Error fetching weather data:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch weather data' });
  }
});

/**
 * Intelligent Weather Recommendations (Gemini)
 * Endpoint: /api/weather/recommendations
 */
app.post('/api/weather/recommendations', async (req: Request, res: Response) => {
  const { weatherData, persona } = req.body as { weatherData: WeatherData; persona: string };

  if (!weatherData || !weatherData.current || !weatherData.daily) {
    res.status(400).json({ error: 'Missing weather data payload' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    console.log('Gemini API key is not set. Generating high-quality rule-based local recommendations.');
    const fallback = generateLocalRecommendations(weatherData, persona);
    res.json({ insight: fallback, isAI: false });
    return;
  }

  try {
    // Lazy initialisation of GoogleGenAI
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const current = weatherData.current;
    const today = weatherData.daily[0];

    const prompt = `
Analyze this weather data for the city of ${weatherData.city.name}, ${weatherData.city.country || ''} (Timezone: ${weatherData.timezone}):
Current Conditions:
- Temperature: ${current.temperature}°C (Feels like: ${current.apparentTemperature}°C)
- Weather Code: ${current.weatherCode}
- Relative Humidity: ${current.relativeHumidity}%
- Wind Speed: ${current.windSpeed} km/h
- Cloud Cover: ${current.cloudCover}%
- Precipitation: ${current.precipitation} mm

Today's Forecast Summary:
- Max Temp: ${today.tempMax}°C, Min Temp: ${today.tempMin}°C
- Precipitation Probability: ${today.precipitationProbability}%
- UV Index Max: ${today.uvIndexMax}
- Wind Gusts Max: ${today.windGustsMax} km/h

You must act as a highly specialized weather planner with the persona: "${persona}".
Tailor all your narrative summaries, activities suitability, commuting tips, clothing suggestions, and health advices strictly to this persona.

Persona expectations:
- "Standard Planner": General-purpose balanced day planning. Practical clothing, general tasks.
- "Athletic/Runner": Focused on sports, running, jogging, optimal times to exercise, cycling, wind impacts, hydration, clothing that handles perspiration/rain.
- "Family Outing": Highly focused on activities safe for children, strollers, outdoor picnic vs. indoor museums, packing list (wipes, extra socks, toys), and kid-friendly travel notes.
- "Fashion/Style Guide": Elegant, trend-conscious wardrobe suggestions based on wind chill, humidity, rain factor, solar glare. Tips on styling (shoes, layering, umbrella/shades coordination).
- "Elderly & Sensitive": Highly focused on temperature swings, bone-chilling humidity, high UV protection, joint health, heavy wind warnings, easy flat walking trails, indoor air quality, comfort.

Generate a JSON object containing the exact properties matching the schema defined. Be detailed, highly human, informative, and customized.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an elite Weather Intelligence Agent. You analyze meteorological values and offer outstandingly creative, helpful, and highly targeted life-planning advice across travel, clothing, safety, and activities matching a requested user persona.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'A 2-3 sentence engaging meteorological narrative summary of today\'s weather patterns customized for this persona.'
            },
            persona: {
              type: Type.STRING,
              description: 'The requested planning persona.'
            },
            outdoorSuitability: {
              type: Type.INTEGER,
              description: 'Score from 0 (completely unsuitable) to 100 (absolutely pristine conditions) for outdoor tasks.'
            },
            indoorSuitability: {
              type: Type.INTEGER,
              description: 'Score from 0 to 100 for indoor tasks.'
            },
            travelStatus: {
              type: Type.STRING,
              description: 'Must be strictly one of: "Clear", "Cautious", or "Alert".'
            },
            travelStatusReason: {
              type: Type.STRING,
              description: 'A punchy reason justifying the travel status for this persona.'
            },
            outdoorActivities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3-4 highly specific outdoor activities matched to this weather and persona.'
            },
            indoorActivities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3-4 highly specific indoor activities matched to this weather and persona.'
            },
            clothingSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3-4 apparel, layering, and accessories items to wear today.'
            },
            healthSafetyTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3-4 protective tips (sunscreen, joint warmers, wind barriers, hydration levels, etc.) matching this persona and weather.'
            }
          },
          required: [
            'summary', 'persona', 'outdoorSuitability', 'indoorSuitability',
            'travelStatus', 'travelStatusReason', 'outdoorActivities',
            'indoorActivities', 'clothingSuggestions', 'healthSafetyTips'
          ]
        }
      }
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error('Received empty response text from Gemini');
    }

    const parsedInsight = JSON.parse(rawText.trim()) as WeatherInsight;
    res.json({ insight: parsedInsight, isAI: true });

  } catch (error: any) {
    console.error('Gemini processing failed. Swapping to local fallback recommendations:', error);
    const fallback = generateLocalRecommendations(weatherData, persona);
    res.json({ insight: fallback, isAI: false, warning: 'AI service currently busy. Showing local intelligent fallback recommendations.' });
  }
});

/**
 * Core Rule-Based Local Recommendations Engine
 * Mimics Persona behaviors dynamically
 */
function generateLocalRecommendations(weatherData: WeatherData, persona: string): WeatherInsight {
  const current = weatherData.current;
  const today = weatherData.daily[0];

  const temp = current.temperature;
  const humidity = current.relativeHumidity;
  const wind = current.windSpeed;
  const isRainy = current.precipitation > 0 || today.precipitationProbability > 50;
  const isSnowy = current.snowfall > 0;
  const uv = today.uvIndexMax;

  let outdoorSuitability = 80;
  let indoorSuitability = 50;
  let travelStatus: 'Clear' | 'Cautious' | 'Alert' = 'Clear';
  let travelStatusReason = 'Pleasant weather and clear visibilities.';
  let summary = `The weather in ${weatherData.city.name} today features ${temp}°C, moderate wind speeds of ${wind} km/h, and a ${today.precipitationProbability}% chance of rain.`;

  // Base climate classification
  if (isSnowy) {
    outdoorSuitability = 20;
    indoorSuitability = 90;
    travelStatus = 'Alert';
    travelStatusReason = 'Icy patches, snow accumulations, and winter driving alerts are active.';
    summary = `A snowy day ahead in ${weatherData.city.name} with temperatures hovering around ${temp}°C. Freezing winds of ${wind} km/h are making it feel colder. Excellent for hot beverages and indoor pastimes.`;
  } else if (isRainy) {
    outdoorSuitability = 30;
    indoorSuitability = 85;
    travelStatus = 'Cautious';
    travelStatusReason = 'Slick roads, reduced visibilities, and light ponding likely. Keep umbrellas ready.';
    summary = `Rainy conditions dominate in ${weatherData.city.name}. Expect up to ${today.precipitationSum}mm of moisture with maximum temperatures peaking around ${today.tempMax}°C. Best to schedule indoor routines.`;
  } else if (temp > 30) {
    outdoorSuitability = 60;
    indoorSuitability = 80;
    travelStatus = 'Clear';
    travelStatusReason = 'Heat advisory might be present during peak midday hours. Travel in air-conditioned vehicles.';
    summary = `Warm and intense heat waves in ${weatherData.city.name} reaching ${today.tempMax}°C. High UV radiation Index of ${uv} mandates strong protection from direct afternoon sun.`;
  } else if (temp < 10) {
    outdoorSuitability = 50;
    indoorSuitability = 75;
    travelStatus = 'Clear';
    travelStatusReason = 'Cold atmosphere. Roads are dry, but dress heavily before travelling.';
    summary = `Bracing cold day in ${weatherData.city.name} with lows dropping to ${today.tempMin}°C. The crisp, clean air is great for active walking if fully bundled, but indoor heating is highly comforting.`;
  } else {
    // Beautiful weather
    outdoorSuitability = 95;
    indoorSuitability = 40;
    travelStatus = 'Clear';
    travelStatusReason = 'Absolute pristine atmospheric conditions. Ideal for standard commute and travel.';
    summary = `Gorgeously temperate weather today in ${weatherData.city.name} with gentle breezes. Temperatures average ${temp}°C, which is ideal for almost any outdoor task or pleasant leisure walk.`;
  }

  // Persona adjustments
  let outdoorActivities: string[] = [];
  let indoorActivities: string[] = [];
  let clothingSuggestions: string[] = [];
  let healthSafetyTips: string[] = [];

  switch (persona) {
    case 'Athletic/Runner':
      outdoorSuitability = isRainy ? 15 : isSnowy ? 10 : temp > 32 ? 40 : outdoorSuitability;
      outdoorActivities = isRainy
        ? ['Light dynamic stretching on porch', 'Short interval jog in light gear']
        : temp > 30
        ? ['Early morning trail run (before 8 AM)', 'Shaded forest cycling sprint', 'Shaded agility drills']
        : ['10k road running cycle', 'Outdoor road cycling loop', 'High-intensity field intervals'];
      indoorActivities = ['Gym treadmill cardio session', 'Strength training & core pilates', 'Static resistance band training', 'Stationary exercise bike'];
      clothingSuggestions = temp > 25
        ? ['Ultra-light moisture-wicking singlet', 'Breathable athletic shorts', 'Sweatband and running sunglasses']
        : isRainy
        ? ['Water-resistant windbreaker', 'Thermal running tights', 'Grip-enhanced technical running shoes']
        : ['Fleece running half-zip sweater', 'Compression under-layers', 'Thermal running gloves'];
      healthSafetyTips = temp > 30
        ? ['Carry electrolytes, double hydration volumes', 'Apply heavy broad-spectrum SPF 50 sunscreen']
        : isSnowy
        ? ['Watch out for invisible black ice patches', 'Stay close to well-traveled, gritted paths']
        : ['Warm up joints longer in cold air', 'Monitor wind directions to avoid drafting fatigue'];
      break;

    case 'Family Outing':
      outdoorSuitability = isRainy ? 10 : isSnowy ? 25 : temp > 30 ? 50 : outdoorSuitability;
      outdoorActivities = isSnowy
        ? ['Building a family snow castle', 'Safe backyard sledding', 'Snow photography in the yard']
        : isRainy
        ? ['Puddle splashing in full rainboots', 'Quick backyard leaf hunt']
        : ['Family picnic in the neighborhood park', 'Botanical gardens walking tour', 'Playground visit'];
      indoorActivities = ['Local science museum trip', 'Interactive kids library reading hour', 'Baking easy cookies together', 'Cozy family board game afternoon'];
      clothingSuggestions = isRainy
        ? ['Kids bright waterproof ponchos', 'Thermal rubber boots', 'Compact travel umbrellas']
        : temp > 28
        ? ['Light cotton t-shirts and sun hats', 'Sunglasses with strap hooks', 'Open sandals or breathable sneakers']
        : ['Layered hoodies with easy zippers', 'Comfy denim and canvas shoes', 'Packable windcheaters'];
      healthSafetyTips = isRainy
        ? ['Pack extra change of socks for toddlers', 'Keep warm dry wipes in the diaper bag']
        : uv > 6
        ? ['Apply mineral sunscreen to kids every 2 hours', 'Stay under deep tree shade during 12-3 PM']
        : ['Stay hydrated, offer regular sips of warm/cool water', 'Keep stroller rain/wind guards attached'];
      break;

    case 'Fashion/Style Guide':
      outdoorActivities = ['Chic outdoor sidewalk café brunch', 'High-street window shopping stroll', 'Scenic park photography'];
      indoorActivities = ['Art gallery modern exhibition tour', 'Chamber music or theatre show', 'Cozy aesthetic tea room chatting'];
      clothingSuggestions = isRainy
        ? ['Tailored trench coat with structured belt', 'Waterproof leather Chelsea boots', 'Designer transparent dome umbrella', 'Silken hair scarf']
        : temp > 28
        ? ['Breathable linen button-down or flowing dress', 'Premium acetate cat-eye sunglasses', 'Leather woven mules', 'Light canvas tote']
        : ['Merino wool mock-neck sweater', 'Tailored camel overcoat', 'Slim trousers paired with suede loafers', 'Cashmere drape shawl'];
      healthSafetyTips = isRainy
        ? ['Use water-repellent spray on premium leather goods', 'Opt for humidity-resistant hair/makeup products']
        : uv > 5
        ? ['Wear stylish wide-brim straw hat for photogenic shade', 'Invest in elegant SPF formulations as makeup bases']
        : ['Opt for thermal silk undergarments for invisible warmth', 'Carry a stylish moisturizing lip butter'];
      break;

    case 'Elderly & Sensitive':
      outdoorSuitability = isRainy ? 5 : isSnowy ? 5 : temp > 29 || temp < 12 ? 30 : outdoorSuitability;
      outdoorActivities = (outdoorSuitability < 40)
        ? ['Extremely brief morning porch breathing', 'Short backyard garden walk']
        : ['Gentle morning stroll in the level park', 'Bench sitting in mild morning sunshine', 'Light botanical path walking'];
      indoorActivities = ['Gentle chair yoga and joint rotations', 'Reading near a double-glazed sunroom window', 'Art gallery visit with elevator access', 'Knitting or audio-book session'];
      clothingSuggestions = temp < 15
        ? ['Plush down-vest with easy magnetic buttons', 'Soft wool scarf and insulated thermal gloves', 'Orthopedic anti-slip walking shoes']
        : temp > 28
        ? ['Ultra-light linen loose cardigan', 'Wide sun hat with ventilation', 'Polarized UV400 protective sunglasses']
        : ['Breathable light knit cardigan', 'Wind-breaking lightweight coat', 'Comfortable support sneakers'];
      healthSafetyTips = temp < 10
        ? ['Warm up indoor spaces before step-out', 'Breathe through a scarf to humidify icy air']
        : uv > 5
        ? ['Apply sensitive-skin moisturizing sunscreen', 'Carry a small water bottle for frequent small sips']
        : ['Always ensure a companion is present on damp paths', 'Rest on park benches periodically to monitor stamina'];
      break;

    case 'Standard Planner':
    default:
      outdoorActivities = isRainy
        ? ['Quick essential errands near home', 'Brief neighborhood stroll with umbrella']
        : ['Casual park jogging', 'Bicycle commuting', 'Washing the car', 'Light yard weeding'];
      indoorActivities = ['House cleaning and organizing', 'Home workout session', 'Reading local newspapers', 'Catching up on cinema releases'];
      clothingSuggestions = isRainy
        ? ['Waterproof rain jacket', 'Sturdy closed shoes', 'Windproof umbrella']
        : temp > 28
        ? ['Light-colored breathable shorts', 'Polo or tee', 'A basic baseball cap']
        : ['Multi-layered knit sweater', 'Light utility windbreaker', 'Casual sneakers'];
      healthSafetyTips = isRainy
        ? ['Walk wide of heavy gutter puddles', 'Mind slow vehicle braking distances']
        : uv > 6
        ? ['Wear SPF 30 sunscreen and keep a bottle handy', 'Hydrate regularly throughout active hours']
        : ['Carry a pocket windbreaker just in case of gusts', 'Stay updated with local hour-by-hour forecast shifts'];
      break;
  }

  return {
    summary,
    persona,
    outdoorSuitability,
    indoorSuitability,
    travelStatus,
    travelStatusReason,
    outdoorActivities,
    indoorActivities,
    clothingSuggestions,
    healthSafetyTips
  };
}

// Vite Server Setup

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Mount Vite's middleware
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weather Intelligence server started and running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
