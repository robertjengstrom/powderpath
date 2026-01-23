'use client';

import { Calendar, Car, Moon, MapPin, ArrowRight } from 'lucide-react';
import { Resort, WeatherForecast } from '@/types';
import {
  formatDisplayDate,
  formatTime,
  formatShortDate,
  calculateSkiDays,
  isMultiDayTrip,
  getReturnDayOfWeek,
} from '@/lib/utils';

interface TripOverviewProps {
  resort: Resort;
  startAddress: string;
  destAddress: string;
  departureDate: string;
  departureTime: string;
  skiStartDate: string;
  skiEndDate: string;
  returnWeather?: WeatherForecast | null;
}

export default function TripOverview({
  resort,
  startAddress,
  destAddress,
  departureDate,
  departureTime,
  skiStartDate,
  skiEndDate,
  returnWeather,
}: TripOverviewProps) {
  const multiDay = isMultiDayTrip(skiStartDate, skiEndDate);
  const skiDays = calculateSkiDays(skiStartDate, skiEndDate);
  const returnDayOfWeek = getReturnDayOfWeek(skiEndDate);

  // Format destination display - show nearby town if different from resort address
  const showNearbyTown = resort.nearbyTown && !destAddress.toLowerCase().includes(resort.nearbyTown.toLowerCase().split('/')[0]);

  return (
    <div className="bg-white rounded-xl shadow-md p-5">
      {/* Trip type badge for multi-day */}
      {multiDay && (
        <div className="flex items-center gap-2 mb-4">
          <div className="inline-flex items-center gap-1.5 bg-powder-100 text-powder-700 px-3 py-1 rounded-full text-sm font-medium">
            <Moon className="w-4 h-4" />
            Overnight trip - {skiDays} ski day{skiDays > 1 ? 's' : ''}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4 text-sm">
        {/* Departure info */}
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
            <Car className="w-4 h-4 text-slate-600" />
          </div>
          <div>
            <span className="text-gray-500 text-xs uppercase tracking-wide">Driving to mountains</span>
            <p className="text-slate-700 font-medium">
              {formatDisplayDate(departureDate)}
            </p>
            <p className="text-slate-600">
              Leaving at {formatTime(departureTime)}
            </p>
          </div>
        </div>

        {/* Staying info */}
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
            <MapPin className="w-4 h-4 text-slate-600" />
          </div>
          <div>
            <span className="text-gray-500 text-xs uppercase tracking-wide">
              {multiDay ? 'Staying near' : 'Destination'}
            </span>
            <p className="text-slate-700 font-medium">
              {resort.nearbyTown || resort.name}
            </p>
            <p className="text-slate-600 text-xs truncate max-w-[200px]" title={destAddress}>
              {destAddress}
            </p>
          </div>
        </div>

        {/* Ski dates */}
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-powder-100 rounded-lg flex items-center justify-center">
            <Calendar className="w-4 h-4 text-powder-600" />
          </div>
          <div>
            <span className="text-gray-500 text-xs uppercase tracking-wide">Skiing</span>
            {multiDay ? (
              <p className="text-slate-700 font-medium">
                {formatShortDate(skiStartDate)} <ArrowRight className="w-3 h-3 inline mx-1" /> {formatShortDate(skiEndDate)}
              </p>
            ) : (
              <p className="text-slate-700 font-medium">
                {formatDisplayDate(skiStartDate)}
              </p>
            )}
          </div>
        </div>

        {/* Return drive for multi-day */}
        {multiDay && (
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
              <Car className="w-4 h-4 text-slate-600 transform rotate-180" />
            </div>
            <div>
              <span className="text-gray-500 text-xs uppercase tracking-wide">Return drive</span>
              <p className="text-slate-700 font-medium">
                {returnDayOfWeek} evening
              </p>
              <p className="text-slate-600 text-xs">
                After your last ski day
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Return weather alert for multi-day trips */}
      {multiDay && returnWeather && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <ReturnWeatherPreview weather={returnWeather} returnDate={skiEndDate} />
        </div>
      )}
    </div>
  );
}

function ReturnWeatherPreview({ weather, returnDate }: { weather: WeatherForecast; returnDate: string }) {
  const hasSnow = weather.base.condition === 'snow' || weather.base.condition === 'heavy-snow';
  const hasPrecip = weather.base.precipChance > 40;
  const hasWind = weather.base.windSpeed > 25;

  const hasAlert = hasSnow || weather.base.condition === 'heavy-snow';

  if (!hasAlert && !hasPrecip && !hasWind) {
    return (
      <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
        <span className="text-green-500">&#10003;</span>
        <span>Return drive forecast looks clear</span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 text-sm text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
      <span className="text-amber-500 mt-0.5">&#9888;</span>
      <div>
        <span className="font-medium">Heads up for your return drive:</span>
        <ul className="mt-1 space-y-0.5 text-amber-600">
          {hasSnow && (
            <li>Snow expected - allow extra travel time</li>
          )}
          {hasPrecip && !hasSnow && (
            <li>{weather.base.precipChance}% chance of precipitation</li>
          )}
          {hasWind && (
            <li>High winds ({weather.base.windSpeed} mph) may affect mountain passes</li>
          )}
        </ul>
      </div>
    </div>
  );
}
