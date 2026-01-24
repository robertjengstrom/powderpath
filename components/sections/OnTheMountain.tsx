'use client';

import {
  Mountain,
  Sun,
  Cloud,
  CloudSnow,
  Wind,
  Snowflake,
  CloudRain,
  CloudSun,
  Eye,
  Thermometer,
  CheckCircle,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import SkiTrailMap from '@/components/SkiTrailMap';
import {
  Resort,
  WeatherForecast,
  SnowConditions as SnowConditionsType,
  ResortStatus,
  TripRecommendation,
} from '@/types';
import { formatDisplayDate, isMultiDayTrip } from '@/lib/utils';

interface OnTheMountainProps {
  resort: Resort;
  skiStartDate: string;
  skiEndDate: string;
  skiWeather: WeatherForecast[];
  snow: SnowConditionsType;
  resortStatus: ResortStatus;
  recommendations: TripRecommendation;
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
      return { label: 'Good', color: 'text-green-600', bgColor: 'bg-green-50' };
    case 'limited':
      return { label: 'Limited', color: 'text-yellow-600', bgColor: 'bg-yellow-50' };
    case 'poor':
      return { label: 'Poor', color: 'text-red-600', bgColor: 'bg-red-50' };
  }
}

function SnowIndicator({ inches, label }: { inches: number; label: string }) {
  const snowflakes = Math.min(Math.ceil(inches / 4), 5);

  return (
    <div className="text-center">
      <div className="flex justify-center gap-1 mb-2">
        {Array.from({ length: snowflakes }).map((_, i) => (
          <Snowflake
            key={i}
            className="w-4 h-4 text-powder-400"
            style={{ opacity: 0.5 + (i / snowflakes) * 0.5 }}
          />
        ))}
        {snowflakes === 0 && (
          <Snowflake className="w-4 h-4 text-gray-300" />
        )}
      </div>
      <div className="text-2xl font-bold text-slate-800">{inches}&quot;</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

// Side-by-side weather day card for comparison
function WeatherDayCard({ forecast }: { forecast: WeatherForecast }) {
  const BaseIcon = getWeatherIcon(forecast.base.condition);
  const SummitIcon = getWeatherIcon(forecast.summit.condition);
  const visibilityInfo = getVisibilityLabel(forecast.visibility);
  const date = new Date(forecast.date + 'T00:00:00');

  return (
    <div className="bg-white rounded-xl shadow-md p-5 flex-1">
      <div className="font-semibold text-slate-800 mb-4 text-center border-b border-gray-100 pb-3">
        {date.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })}
      </div>

      {/* Base and Summit side by side */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* Base */}
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <div className="text-xs text-gray-500 mb-2">Base</div>
          <BaseIcon className="w-8 h-8 text-powder-500 mx-auto mb-2" />
          <div className="text-xl font-bold text-slate-800">
            {forecast.base.tempHigh}°
          </div>
          <div className="text-xs text-gray-500">
            Low {forecast.base.tempLow}°
          </div>
        </div>

        {/* Summit */}
        <div className="bg-powder-50 rounded-lg p-3 text-center">
          <div className="text-xs text-powder-600 mb-2">Summit</div>
          <SummitIcon className="w-8 h-8 text-powder-600 mx-auto mb-2" />
          <div className="text-xl font-bold text-slate-800">
            {forecast.summit.tempHigh}°
          </div>
          <div className="text-xs text-gray-500">
            Low {forecast.summit.tempLow}°
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-600">
            <Thermometer className="w-4 h-4" />
            Feels like
          </div>
          <span className="text-slate-700">{forecast.summit.feelsLike}°F</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-600">
            <Wind className="w-4 h-4" />
            Wind
          </div>
          <span className="text-slate-700">{forecast.summit.windSpeed} mph</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-600">
            <Eye className="w-4 h-4" />
            Visibility
          </div>
          <span className={visibilityInfo.color}>{visibilityInfo.label}</span>
        </div>
        {forecast.base.precipChance > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-600">
              <CloudSnow className="w-4 h-4" />
              Precip
            </div>
            <span className="text-powder-600">{forecast.base.precipChance}%</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OnTheMountain({
  resort,
  skiStartDate,
  skiEndDate,
  skiWeather,
  snow,
  resortStatus,
  recommendations,
}: OnTheMountainProps) {
  const isMultiDay = isMultiDayTrip(skiStartDate, skiEndDate);

  return (
    <section className="mb-10">
      {/* Section Header */}
      <div className="bg-white border-b border-gray-200 -mx-4 px-4 py-4 mb-6 rounded-t-xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-powder-100 rounded-lg">
            <Mountain className="w-6 h-6 text-powder-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">On the Mountain</h2>
            <p className="text-sm text-slate-600">
              {isMultiDay
                ? `${formatDisplayDate(skiStartDate)} - ${formatDisplayDate(skiEndDate)}`
                : formatDisplayDate(skiStartDate)}
            </p>
          </div>
        </div>
      </div>

      {/* Mountain Weather - Side by Side */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Sun className="w-5 h-5 text-powder-500" />
          Mountain Weather
        </h3>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {skiWeather.slice(0, 3).map((forecast) => (
            <WeatherDayCard key={forecast.date} forecast={forecast} />
          ))}
          {skiWeather.length === 0 && (
            <div className="bg-white rounded-xl shadow-md p-6 w-full">
              <p className="text-gray-500">Weather data unavailable</p>
            </div>
          )}
        </div>
      </div>

      {/* Two Column Layout: Snow + Resort Status */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Snow Conditions */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Snowflake className="w-5 h-5 text-powder-500" />
            Snow Conditions
          </h3>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <SnowIndicator inches={snow.snowfall24h} label="24 hours" />
            <SnowIndicator inches={snow.snowfall48h} label="48 hours" />
            <SnowIndicator inches={snow.snowfall7d} label="7 days" />
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Base Depth</span>
              <span className="font-semibold text-slate-800">
                {snow.baseDepth}&quot;
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Snow in Forecast (3 days)</span>
              <span className="font-semibold text-powder-600">
                {snow.snowInForecast}&quot;
              </span>
            </div>
          </div>

          {snow.snowfall24h > 6 && (
            <div className="mt-4 bg-powder-50 rounded-lg p-3 text-center">
              <span className="text-powder-700 font-medium">
                Powder Alert! Fresh snow in the last 24 hours
              </span>
            </div>
          )}

          {/* Data source */}
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center">
              {snow.dataSource === 'snotel' ? (
                <>
                  Snow data from{' '}
                  <a
                    href="https://www.nrcs.usda.gov/wps/portal/wcc/home/snowClimateMonitoring/snowpack/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-powder-500 hover:text-powder-600 underline"
                  >
                    NRCS SNOTEL
                  </a>
                  {snow.stationName && (
                    <span> ({snow.stationName} station)</span>
                  )}
                </>
              ) : (
                'Snow data is estimated'
              )}
            </p>
          </div>
        </div>

        {/* Resort Status */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Mountain className="w-5 h-5 text-powder-500" />
            Resort Status
          </h3>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-amber-800 font-medium">
                  Live data not available
                </p>
                <p className="text-sm text-amber-700 mt-1">
                  Check the resort website for current lift and run status.
                </p>
              </div>
            </div>
          </div>

          <a
            href={resort.snowReportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-powder-600 text-white rounded-lg hover:bg-powder-700 transition-colors font-semibold"
          >
            View {resort.name} Snow Report
            <ExternalLink className="w-4 h-4" />
          </a>

          <a
            href={resort.website}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center justify-center gap-2 w-full py-2 px-4 bg-powder-50 text-powder-700 rounded-lg hover:bg-powder-100 transition-colors font-medium text-sm"
          >
            Resort Website
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Trail Map */}
      <div className="mb-6">
        <SkiTrailMap resort={resort} />
      </div>

      {/* Gear Recommendations */}
      {recommendations.gearRecommendations.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-powder-500" />
            Gear Checklist
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            Based on expected weather conditions
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {recommendations.gearRecommendations.map((gear, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
              >
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-slate-700">{gear}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
