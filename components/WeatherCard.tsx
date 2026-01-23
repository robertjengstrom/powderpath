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
  Eye,
  Thermometer,
} from 'lucide-react';

interface WeatherCardProps {
  forecasts: WeatherForecast[];
  title?: string;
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

function getVisibilityLabel(visibility: 'good' | 'limited' | 'poor') {
  switch (visibility) {
    case 'good':
      return { label: 'Good', color: 'text-green-600' };
    case 'limited':
      return { label: 'Limited', color: 'text-yellow-600' };
    case 'poor':
      return { label: 'Poor', color: 'text-red-600' };
  }
}

export default function WeatherCard({ forecasts, title = 'Mountain Weather' }: WeatherCardProps) {
  if (!forecasts || forecasts.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Sun className="w-5 h-5 text-powder-500" />
          {title}
        </h2>
        <p className="text-gray-500">Weather data unavailable</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Sun className="w-5 h-5 text-powder-500" />
        {title}
      </h2>

      <div className="space-y-6">
        {forecasts.slice(0, 3).map((forecast) => {
          const BaseIcon = getWeatherIcon(forecast.base.condition);
          const SummitIcon = getWeatherIcon(forecast.summit.condition);
          const visibilityInfo = getVisibilityLabel(forecast.visibility);
          const date = new Date(forecast.date + 'T00:00:00');

          return (
            <div key={forecast.date} className="border-b border-gray-100 pb-4 last:border-b-0 last:pb-0">
              <div className="font-medium text-slate-700 mb-3">
                {date.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Base conditions */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-500 mb-2">Base</div>
                  <div className="flex items-center gap-3 mb-2">
                    <BaseIcon className="w-8 h-8 text-powder-500" />
                    <div>
                      <div className="text-2xl font-bold text-slate-800">
                        {forecast.base.tempHigh}°F
                      </div>
                      <div className="text-sm text-gray-500">
                        Low: {forecast.base.tempLow}°F
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Thermometer className="w-4 h-4" />
                      Feels like {forecast.base.feelsLike}°F
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Wind className="w-4 h-4" />
                      {forecast.base.windSpeed} mph {forecast.base.windDirection}
                    </div>
                  </div>
                </div>

                {/* Summit conditions */}
                <div className="bg-powder-50 rounded-lg p-4">
                  <div className="text-sm text-powder-600 mb-2">Summit</div>
                  <div className="flex items-center gap-3 mb-2">
                    <SummitIcon className="w-8 h-8 text-powder-600" />
                    <div>
                      <div className="text-2xl font-bold text-slate-800">
                        {forecast.summit.tempHigh}°F
                      </div>
                      <div className="text-sm text-gray-500">
                        Low: {forecast.summit.tempLow}°F
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Thermometer className="w-4 h-4" />
                      Feels like {forecast.summit.feelsLike}°F
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Wind className="w-4 h-4" />
                      {forecast.summit.windSpeed} mph {forecast.summit.windDirection}
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional info */}
              <div className="flex items-center justify-between mt-3 text-sm">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Visibility:</span>
                  <span className={visibilityInfo.color}>{visibilityInfo.label}</span>
                </div>
                {forecast.base.precipChance > 0 && (
                  <div className="flex items-center gap-2">
                    <CloudSnow className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">
                      {forecast.base.precipChance}% chance of precipitation
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
