'use client';

import { Car, AlertTriangle } from 'lucide-react';
import RouteMap from '@/components/RouteMap';
import DriveConditions from '@/components/DriveConditions';
import DriveWeatherCard from '@/components/DriveWeatherCard';
import { formatDuration, formatDistance, formatDisplayDate } from '@/lib/utils';
import {
  WeatherForecast,
  DriveConditions as DriveConditionsType,
} from '@/types';

interface GettingThereProps {
  departureDate: string;
  departureTime: string;
  drive: DriveConditionsType;
  travelWeather: WeatherForecast | null;
  startAddress: string;
  destAddress: string;
}

function getStatusConfig(status: 'clear' | 'caution' | 'hazardous') {
  switch (status) {
    case 'clear':
      return {
        label: 'Clear',
        bgColor: 'bg-green-100',
        textColor: 'text-green-700',
        dotColor: 'bg-green-500',
      };
    case 'caution':
      return {
        label: 'Caution',
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-700',
        dotColor: 'bg-yellow-500',
      };
    case 'hazardous':
      return {
        label: 'Hazardous',
        bgColor: 'bg-red-100',
        textColor: 'text-red-700',
        dotColor: 'bg-red-500',
      };
  }
}

export default function GettingThere({
  departureDate,
  departureTime,
  drive,
  travelWeather,
  startAddress,
  destAddress,
}: GettingThereProps) {
  const statusConfig = getStatusConfig(drive.routeStatus);

  // Parse time for display
  const [hours] = departureTime.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  const formattedTime = `${hour12}:${departureTime.split(':')[1]} ${ampm}`;

  // Check for concerning conditions
  const hasConcerningConditions = drive.routeStatus === 'hazardous' ||
    drive.chainLaw ||
    drive.incidents.some(i => i.severity === 'high') ||
    (travelWeather?.base.condition === 'heavy-snow');

  return (
    <section className="mb-10">
      {/* Section Header */}
      <div className="bg-powder-50 border-b border-powder-100 -mx-4 px-4 py-4 mb-6 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-powder-100 rounded-lg">
            <Car className="w-6 h-6 text-powder-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Getting There</h2>
            <p className="text-sm text-slate-600">
              {formatDisplayDate(departureDate)} • Departing {formattedTime}
            </p>
          </div>
        </div>
      </div>

      {/* Warning Banner */}
      {hasConcerningConditions && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-orange-800">Travel Advisory</div>
            <p className="text-sm text-orange-700 mt-1">
              {drive.routeStatus === 'hazardous' && 'Hazardous road conditions reported. '}
              {drive.chainLaw && 'Chain law is in effect. '}
              {travelWeather?.base.condition === 'heavy-snow' && 'Heavy snow expected during travel. '}
              Allow extra time and check conditions before departing.
            </p>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Route Map */}
        <div className="lg:col-span-2">
          <RouteMap
            waypoints={drive.waypoints}
            startLabel={startAddress}
            endLabel={destAddress}
          />
        </div>

        {/* Right: Drive Summary */}
        <div className="space-y-4">
          {/* Drive Summary Card */}
          <div className="bg-white rounded-xl shadow-md p-5">
            <h3 className="font-semibold text-slate-800 mb-4">Drive Summary</h3>

            <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {formatDuration(drive.duration)}
                </div>
                <div className="text-sm text-gray-500">
                  {formatDistance(drive.distance)}
                </div>
              </div>
              <div
                className={`px-3 py-1 rounded-full ${statusConfig.bgColor} ${statusConfig.textColor} font-medium flex items-center gap-2`}
              >
                <span className={`w-2 h-2 rounded-full ${statusConfig.dotColor}`} />
                {statusConfig.label}
              </div>
            </div>

            {/* Chain Law Status */}
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-600">Chain Law</span>
              <span className={`text-sm font-medium ${drive.chainLaw ? 'text-orange-600' : 'text-green-600'}`}>
                {drive.chainLaw ? 'In Effect' : 'Not in Effect'}
              </span>
            </div>

            {/* Incidents Count */}
            {drive.incidents.length > 0 && (
              <div className="flex justify-between items-center py-2 border-t border-gray-100">
                <span className="text-sm text-gray-600">Road Incidents</span>
                <span className="text-sm font-medium text-amber-600">
                  {drive.incidents.length} reported
                </span>
              </div>
            )}
          </div>

          {/* Travel Weather */}
          <DriveWeatherCard
            forecast={travelWeather}
            departureDate={departureDate}
            departureTime={departureTime}
          />
        </div>
      </div>

      {/* Full-width Drive Conditions (cameras, incidents, etc.) */}
      <div className="mt-6">
        <DriveConditions conditions={drive} />
      </div>
    </section>
  );
}
