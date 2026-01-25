'use client';

import { Car, AlertTriangle, ExternalLink, Link2 } from 'lucide-react';
import RouteMap from '@/components/RouteMap';
import DriveConditions from '@/components/DriveConditions';
import DriveWeatherCard from '@/components/DriveWeatherCard';
import FrostedCard from '@/components/FrostedCard';
import RouteSelector from '@/components/RouteSelector';
import RouteSegments from '@/components/RouteSegments';
import { formatDuration, formatDistance, formatDisplayDate } from '@/lib/utils';
import {
  WeatherForecast,
  DriveConditions as DriveConditionsType,
  RouteComparison,
  RoadCondition,
} from '@/types';

interface GettingThereProps {
  departureDate: string;
  departureTime: string;
  drive: DriveConditionsType;
  travelWeather: WeatherForecast | null;
  startAddress: string;
  destAddress: string;
  routeComparison?: RouteComparison;
  selectedRouteId?: string | null;
  onRouteSelect?: (routeId: string) => void;
  alternativeWaypoints?: Record<string, [number, number][]>;
  roadConditions?: RoadCondition[];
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
  routeComparison,
  selectedRouteId,
  onRouteSelect,
  alternativeWaypoints,
  roadConditions,
}: GettingThereProps) {
  // Get the selected route if we have route comparison
  const selectedRoute = routeComparison?.routes.find(r => r.id === selectedRouteId);

  // Get waypoints for selected route - use fetched alternative waypoints if available
  const getWaypointsForRoute = () => {
    if (!selectedRouteId) return drive.waypoints;

    // Check if we have fetched waypoints for this route
    if (alternativeWaypoints && alternativeWaypoints[selectedRouteId]) {
      return alternativeWaypoints[selectedRouteId];
    }

    // Fall back to original drive waypoints
    return drive.waypoints;
  };

  // Use selected route data if available, otherwise fall back to drive prop
  const effectiveDrive = selectedRoute ? {
    ...drive,
    routeStatus: selectedRoute.routeStatus,
    chainLaw: selectedRoute.chainLaw,
    incidents: selectedRoute.incidents,
    trafficCameras: selectedRoute.trafficCameras,
    waypoints: getWaypointsForRoute(),
    distance: selectedRoute.distance,
    duration: selectedRoute.duration,
  } : drive;

  const statusConfig = getStatusConfig(effectiveDrive.routeStatus);

  // Parse time for display
  const [hours] = departureTime.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  const formattedTime = `${hour12}:${departureTime.split(':')[1]} ${ampm}`;

  // Check for concerning conditions
  const hasConcerningConditions = effectiveDrive.routeStatus === 'hazardous' ||
    effectiveDrive.chainLaw ||
    effectiveDrive.incidents.some(i => i.severity === 'high') ||
    (travelWeather?.base.condition === 'heavy-snow');

  return (
    <section className="mb-10">
      {/* Section Header */}
      <div className="frosted-glass border-b border-white/30 -mx-4 px-4 py-4 mb-6 rounded-t-xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-orange-400 to-rose-500 rounded-xl shadow-md">
            <Car className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent flex items-center gap-2">
              <span>Getting There</span>
            </h2>
            <p className="text-sm text-slate-600">
              {formatDisplayDate(departureDate)} • Departing {formattedTime}
            </p>
          </div>
        </div>
      </div>

      {/* Route Selector - Show when alternatives are available */}
      {routeComparison && routeComparison.routes.length > 1 && onRouteSelect && (
        <RouteSelector
          routes={routeComparison.routes}
          selectedRouteId={selectedRouteId || null}
          onSelectRoute={onRouteSelect}
        />
      )}

      {/* Chain Law Warning - Prominent placement */}
      {effectiveDrive.chainLaw && (
        <div className="mb-6 p-5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl shadow-lg flex items-start gap-4">
          <Link2 className="w-7 h-7 text-white flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-bold text-white text-lg">Chain Law in Effect</div>
            <p className="text-white/90 mt-1">
              Chains or adequate traction tires required on this route. Passenger vehicles need chains or approved traction devices.
            </p>
            <a
              href="https://www.codot.gov/travel/chain-law"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-3 text-white font-medium hover:underline"
            >
              Learn about Colorado Chain Law
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      {/* Warning Banner - only show if concerning conditions AND not already showing chain law */}
      {hasConcerningConditions && !effectiveDrive.chainLaw && (
        <FrostedCard className="mb-6 p-4 bg-orange-50/80">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-orange-800">Travel Advisory</div>
              <p className="text-sm text-orange-700 mt-1">
                {effectiveDrive.routeStatus === 'hazardous' && 'Hazardous road conditions reported. '}
                {travelWeather?.base.condition === 'heavy-snow' && 'Heavy snow expected during travel. '}
                Allow extra time and check conditions before departing.
              </p>
            </div>
          </div>
        </FrostedCard>
      )}

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Route Map */}
        <div className="lg:col-span-2">
          <RouteMap
            waypoints={effectiveDrive.waypoints}
            startLabel={startAddress}
            endLabel={destAddress}
          />
        </div>

        {/* Right: Drive Summary */}
        <div className="space-y-4">
          {/* Drive Summary Card */}
          <FrostedCard className="p-5">
            <h3 className="font-semibold text-slate-800 mb-4">
              Drive Summary
              {selectedRoute && (
                <span className="text-sm font-normal text-slate-500 ml-2">
                  via {selectedRoute.highways.join(' → ')}
                </span>
              )}
            </h3>

            <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/50">
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {formatDuration(effectiveDrive.duration)}
                </div>
                <div className="text-sm text-gray-500">
                  {formatDistance(effectiveDrive.distance)}
                </div>
              </div>
              <div
                className={`px-3 py-1.5 rounded-full ${statusConfig.bgColor} ${statusConfig.textColor} font-medium flex items-center gap-2 border ${statusConfig.bgColor.replace('bg-', 'border-').replace('-100', '-200')}`}
              >
                <span className={`w-2 h-2 rounded-full ${statusConfig.dotColor}`} />
                {statusConfig.label}
              </div>
            </div>

            {/* Chain Law Status */}
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-600">Chain Law</span>
              <span className={`text-sm font-medium ${effectiveDrive.chainLaw ? 'text-orange-600' : 'text-green-600'}`}>
                {effectiveDrive.chainLaw ? 'In Effect' : 'Not in Effect'}
              </span>
            </div>

            {/* Incidents Count */}
            {effectiveDrive.incidents.length > 0 && (
              <div className="flex justify-between items-center py-2 border-t border-white/50">
                <span className="text-sm text-gray-600">Road Incidents</span>
                <span className="text-sm font-medium text-amber-600">
                  {effectiveDrive.incidents.length} reported
                </span>
              </div>
            )}
          </FrostedCard>

          {/* Travel Weather */}
          <DriveWeatherCard
            forecast={travelWeather}
            departureDate={departureDate}
            departureTime={departureTime}
          />
        </div>
      </div>

      {/* Route Segments - Show when a route is selected */}
      {selectedRoute && selectedRoute.segments.length > 0 && (
        <RouteSegments
          segments={selectedRoute.segments}
          passes={selectedRoute.passes}
        />
      )}

      {/* Full-width Drive Conditions (cameras, incidents, road conditions, etc.) */}
      <div className="mt-6">
        <DriveConditions conditions={effectiveDrive} roadConditions={roadConditions} />
      </div>
    </section>
  );
}
