import { NextRequest, NextResponse } from 'next/server';
import { WeatherForecast } from '@/types';

interface NWSPeriod {
  number: number;
  name: string;
  startTime: string;
  temperature: number;
  temperatureUnit: string;
  windSpeed: string;
  windDirection: string;
  shortForecast: string;
  detailedForecast: string;
  probabilityOfPrecipitation?: {
    value: number | null;
  };
}

function parseWindSpeed(windSpeed: string): number {
  const match = windSpeed.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

function determineCondition(forecast: string): WeatherForecast['base']['condition'] {
  const lower = forecast.toLowerCase();
  if (lower.includes('heavy snow') || lower.includes('blizzard')) return 'heavy-snow';
  if (lower.includes('snow')) return 'snow';
  if (lower.includes('rain') && lower.includes('snow')) return 'mixed';
  if (lower.includes('rain')) return 'rain';
  if (lower.includes('cloudy') || lower.includes('overcast')) return 'cloudy';
  if (lower.includes('partly')) return 'partly-cloudy';
  return 'clear';
}

function determineVisibility(forecast: string, windSpeed: number): 'good' | 'limited' | 'poor' {
  const lower = forecast.toLowerCase();
  if (lower.includes('fog') || lower.includes('blizzard') || windSpeed > 40) return 'poor';
  if (lower.includes('snow') || lower.includes('rain') || windSpeed > 25) return 'limited';
  return 'good';
}

function calculateFeelsLike(temp: number, windSpeed: number): number {
  // Wind chill formula (valid for temps <= 50°F and wind > 3 mph)
  if (temp <= 50 && windSpeed > 3) {
    return Math.round(
      35.74 +
        0.6215 * temp -
        35.75 * Math.pow(windSpeed, 0.16) +
        0.4275 * temp * Math.pow(windSpeed, 0.16)
    );
  }
  return temp;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const baseElevation = parseInt(searchParams.get('baseElevation') || '9000', 10);
  const summitElevation = parseInt(searchParams.get('summitElevation') || '12000', 10);

  if (!lat || !lng) {
    return NextResponse.json(
      { error: 'Missing lat/lng parameters' },
      { status: 400 }
    );
  }

  try {
    // First, get the grid point from NWS
    const pointResponse = await fetch(
      `https://api.weather.gov/points/${lat},${lng}`,
      {
        headers: {
          'User-Agent': 'PowderPath/1.0 (ski-trip-planner)',
          Accept: 'application/geo+json',
        },
      }
    );

    if (!pointResponse.ok) {
      throw new Error('Failed to get NWS grid point');
    }

    const pointData = await pointResponse.json();
    const forecastUrl = pointData.properties.forecast;

    // Get the forecast
    const forecastResponse = await fetch(forecastUrl, {
      headers: {
        'User-Agent': 'PowderPath/1.0 (ski-trip-planner)',
        Accept: 'application/geo+json',
      },
    });

    if (!forecastResponse.ok) {
      throw new Error('Failed to get NWS forecast');
    }

    const forecastData = await forecastResponse.json();
    const periods: NWSPeriod[] = forecastData.properties.periods;

    // Process forecast into our format
    // Group periods by date and create daily forecasts
    const dailyForecasts: Map<string, { day?: NWSPeriod; night?: NWSPeriod }> =
      new Map();

    periods.forEach((period) => {
      const date = period.startTime.split('T')[0];
      const existing = dailyForecasts.get(date) || {};

      if (period.name.toLowerCase().includes('night')) {
        existing.night = period;
      } else {
        existing.day = period;
      }

      dailyForecasts.set(date, existing);
    });

    // Temperature adjustment per 1000 feet of elevation change
    // Average lapse rate is about 3.5°F per 1000 feet
    const lapseRate = 3.5;
    const elevationDiff = (summitElevation - baseElevation) / 1000;

    const forecasts: WeatherForecast[] = [];

    dailyForecasts.forEach((periods, date) => {
      if (!periods.day) return;

      const dayPeriod = periods.day;
      const nightPeriod = periods.night;

      const baseWindSpeed = parseWindSpeed(dayPeriod.windSpeed);
      const baseCondition = determineCondition(dayPeriod.shortForecast);

      // Summit typically has higher winds
      const summitWindSpeed = Math.round(baseWindSpeed * 1.5);

      const baseTemp = dayPeriod.temperature;
      const baseLowTemp = nightPeriod?.temperature || baseTemp - 15;
      const summitTemp = Math.round(baseTemp - elevationDiff * lapseRate);
      const summitLowTemp = Math.round(baseLowTemp - elevationDiff * lapseRate);

      const forecast: WeatherForecast = {
        date,
        base: {
          tempHigh: baseTemp,
          tempLow: baseLowTemp,
          feelsLike: calculateFeelsLike(baseTemp, baseWindSpeed),
          windSpeed: baseWindSpeed,
          windDirection: dayPeriod.windDirection,
          precipChance: dayPeriod.probabilityOfPrecipitation?.value || 0,
          condition: baseCondition,
          description: dayPeriod.shortForecast,
        },
        summit: {
          tempHigh: summitTemp,
          tempLow: summitLowTemp,
          feelsLike: calculateFeelsLike(summitTemp, summitWindSpeed),
          windSpeed: summitWindSpeed,
          windDirection: dayPeriod.windDirection,
          precipChance: dayPeriod.probabilityOfPrecipitation?.value || 0,
          condition: baseCondition,
          description: dayPeriod.shortForecast,
        },
        visibility: determineVisibility(dayPeriod.shortForecast, summitWindSpeed),
      };

      forecasts.push(forecast);
    });

    // Return up to 7 days of forecasts
    return NextResponse.json({ forecasts: forecasts.slice(0, 7) });
  } catch (error) {
    console.error('Weather API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch weather data' },
      { status: 500 }
    );
  }
}
