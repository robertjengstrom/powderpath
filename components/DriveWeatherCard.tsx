'use client';

import { WeatherForecast } from '@/types';
import {
  Sun,
  Cloud,
  CloudSnow,
  Wind,
  Snowflake,
  CloudRain,
  CloudSun,
  Thermometer,
  Car,
} from 'lucide-react';

interface DriveWeatherCardProps {
  forecast: WeatherForecast | null;
  departureDate: string;
  departureTime: string;
}

function getWeatherIcon(condition: WeatherForecast['base']['condition']) {
  switch (condition) {
    case 'clear':
      return Sun;
    case 'partly-cloudy':
      return CloudSun;
    case 'cloudy':
      return Cloud;
    case 'snow':
      return CloudSnow;
    case 'heavy-snow':
      return Snowflake;
    case 'rain':
      return CloudRain;
    case 'mixed':
      return CloudRain;
    default:
      return Sun;
  }
}

export default function DriveWeatherCard({
  forecast,
  departureDate,
  departureTime,
}: DriveWeatherCardProps) {
  const date = new Date(departureDate + 'T00:00:00');
  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Parse time for display
  const [hours] = departureTime.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  const formattedTime = `${hour12}:${departureTime.split(':')[1]} ${ampm}`;

  if (!forecast) {
    return (
      <div className="bg-slate-700 rounded-xl p-4 text-white">
        <div className="flex items-center gap-2 mb-3">
          <Car className="w-5 h-5" />
          <h3 className="font-semibold">Travel Weather</h3>
        </div>
        <p className="text-slate-300 text-sm">
          Weather forecast not available for {formattedDate}
        </p>
      </div>
    );
  }

  const Icon = getWeatherIcon(forecast.base.condition);

  // Determine if driving during day or night based on departure time
  const isDaytime = hour >= 6 && hour < 18;
  const temp = isDaytime ? forecast.base.tempHigh : forecast.base.tempLow;

  return (
    <div className="bg-slate-700 rounded-xl p-4 text-white">
      <div className="flex items-center gap-2 mb-3">
        <Car className="w-5 h-5" />
        <h3 className="font-semibold">Travel Weather</h3>
      </div>

      <div className="text-sm text-slate-300 mb-3">
        {formattedDate} at {formattedTime}
      </div>

      <div className="flex items-center gap-4">
        <Icon className="w-12 h-12 text-powder-300" />
        <div>
          <div className="text-3xl font-bold">{temp}°F</div>
          <div className="text-sm text-slate-300">{forecast.base.description}</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2 text-slate-300">
          <Thermometer className="w-4 h-4" />
          <span>Feels like {forecast.base.feelsLike}°F</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <Wind className="w-4 h-4" />
          <span>{forecast.base.windSpeed} mph {forecast.base.windDirection}</span>
        </div>
      </div>

      {forecast.base.precipChance > 20 && (
        <div className="mt-3 flex items-center gap-2 text-yellow-300 text-sm">
          <CloudSnow className="w-4 h-4" />
          <span>{forecast.base.precipChance}% chance of precipitation</span>
        </div>
      )}

      {forecast.base.condition === 'snow' || forecast.base.condition === 'heavy-snow' ? (
        <div className="mt-3 p-2 bg-yellow-500/20 rounded-lg text-yellow-200 text-sm">
          Snow expected during travel - allow extra time
        </div>
      ) : null}
    </div>
  );
}
