'use client';

import { useState } from 'react';
import { DriveConditions as DriveConditionsType, TrafficCamera, RoadCondition } from '@/types';
import { formatDuration, formatDistance } from '@/lib/utils';
import {
  Car,
  AlertTriangle,
  Construction,
  CloudSnow,
  XCircle,
  Camera,
  Route,
  Link2,
  X,
  ExternalLink,
  RefreshCw,
  Thermometer,
} from 'lucide-react';

interface DriveConditionsProps {
  conditions: DriveConditionsType;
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

function getIncidentIcon(type: string) {
  switch (type) {
    case 'closure':
      return XCircle;
    case 'accident':
      return AlertTriangle;
    case 'construction':
      return Construction;
    case 'weather':
      return CloudSnow;
    default:
      return AlertTriangle;
  }
}

// Traffic camera image component with error handling
function TrafficCameraImage({
  camera,
  onEnlarge,
}: {
  camera: TrafficCamera;
  onEnlarge: (camera: TrafficCamera) => void;
}) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Add cache-busting timestamp to get fresh images
  const imageUrlWithTimestamp = `${camera.imageUrl}&_t=${Math.floor(Date.now() / 60000)}`;

  const handleRefresh = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHasError(false);
    setIsLoading(true);
  };

  return (
    <div
      className="bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-powder-400 transition-all"
      onClick={() => !hasError && onEnlarge(camera)}
    >
      <div className="relative h-28 bg-gray-200">
        {hasError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 p-2">
            <Camera className="w-6 h-6 mb-1 opacity-50" />
            <span className="text-xs text-center">Camera unavailable</span>
            <button
              onClick={handleRefresh}
              className="mt-1 text-xs text-powder-500 hover:text-powder-600 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          </div>
        ) : (
          <>
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-gray-400 animate-spin" />
              </div>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrlWithTimestamp}
              alt={`${camera.name} traffic camera`}
              className={`w-full h-full object-cover transition-opacity ${isLoading ? 'opacity-0' : 'opacity-100'}`}
              loading="lazy"
              onLoad={() => setIsLoading(false)}
              onError={() => {
                setIsLoading(false);
                setHasError(true);
              }}
            />
          </>
        )}
      </div>
      <div className="p-2">
        <div className="text-xs font-medium text-slate-700 truncate">
          {camera.name}
        </div>
        <div className="text-xs text-gray-500 truncate">{camera.location}</div>
      </div>
    </div>
  );
}

// Camera modal for enlarged view
function CameraModal({
  camera,
  onClose,
}: {
  camera: TrafficCamera | null;
  onClose: () => void;
}) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  if (!camera) return null;

  const imageUrlWithTimestamp = `${camera.imageUrl}&_t=${Math.floor(Date.now() / 60000)}`;

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div>
            <h3 className="font-semibold text-slate-800">{camera.name}</h3>
            <p className="text-sm text-gray-500">{camera.location}</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={camera.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-500 hover:text-powder-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Open in new tab"
            >
              <ExternalLink className="w-5 h-5" />
            </a>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="relative bg-gray-100 aspect-video">
          {hasError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
              <Camera className="w-12 h-12 mb-2 opacity-50" />
              <span className="text-sm">Camera feed unavailable</span>
              <a
                href={camera.imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 text-sm text-powder-500 hover:text-powder-600"
              >
                Try opening directly
              </a>
            </div>
          ) : (
            <>
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <RefreshCw className="w-8 h-8 text-gray-400 animate-spin" />
                </div>
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrlWithTimestamp}
                alt={`${camera.name} traffic camera`}
                className={`w-full h-full object-contain transition-opacity ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                onLoad={() => setIsLoading(false)}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
              />
            </>
          )}
        </div>
        <div className="p-3 text-xs text-gray-500 text-center border-t border-gray-100">
          Images refresh approximately every minute • Source: CDOT COtrip
        </div>
      </div>
    </div>
  );
}

// Get road condition display config
function getRoadConditionConfig(condition: RoadCondition['condition']) {
  switch (condition) {
    case 'closed':
      return {
        label: 'CLOSED',
        bgColor: 'bg-red-100',
        textColor: 'text-red-700',
        borderColor: 'border-red-200',
        icon: XCircle,
      };
    case 'chains-required':
      return {
        label: 'Chains Required',
        bgColor: 'bg-orange-100',
        textColor: 'text-orange-700',
        borderColor: 'border-orange-200',
        icon: Link2,
      };
    case 'snow-packed':
      return {
        label: 'Snow Packed',
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-700',
        borderColor: 'border-blue-200',
        icon: CloudSnow,
      };
    case 'icy':
      return {
        label: 'Icy',
        bgColor: 'bg-cyan-100',
        textColor: 'text-cyan-700',
        borderColor: 'border-cyan-200',
        icon: Thermometer,
      };
    case 'wet':
      return {
        label: 'Wet',
        bgColor: 'bg-sky-100',
        textColor: 'text-sky-700',
        borderColor: 'border-sky-200',
        icon: CloudSnow,
      };
    case 'dry':
    default:
      return {
        label: 'Dry',
        bgColor: 'bg-green-100',
        textColor: 'text-green-700',
        borderColor: 'border-green-200',
        icon: Route,
      };
  }
}

export default function DriveConditionsCard({ conditions, roadConditions }: DriveConditionsProps) {
  const [selectedCamera, setSelectedCamera] = useState<TrafficCamera | null>(null);
  const statusConfig = getStatusConfig(conditions.routeStatus);

  return (
    <>
      <CameraModal camera={selectedCamera} onClose={() => setSelectedCamera(null)} />
    <div className="frosted-glass rounded-xl shadow-lg border border-white/30 p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Car className="w-5 h-5 text-powder-500" />
        Drive Conditions
      </h2>

      {/* Route summary */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/50">
        <div>
          <div className="text-2xl font-bold text-slate-800">
            {formatDuration(conditions.duration)}
          </div>
          <div className="text-sm text-gray-500">
            {formatDistance(conditions.distance)}
          </div>
        </div>
        <div
          className={`px-3 py-1 rounded-full ${statusConfig.bgColor} ${statusConfig.textColor} font-medium flex items-center gap-2`}
        >
          <span className={`w-2 h-2 rounded-full ${statusConfig.dotColor}`} />
          {statusConfig.label}
        </div>
      </div>

      {/* Chain law warning */}
      {conditions.chainLaw && (
        <div className="mb-4 p-4 bg-gradient-to-r from-orange-100 to-amber-100 border border-orange-200 rounded-lg flex items-start gap-3">
          <Link2 className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-orange-800">Chain Law in Effect</div>
            <div className="text-sm text-orange-700">
              Chains or adequate traction tires required on this route
            </div>
          </div>
        </div>
      )}

      {/* Incidents */}
      {conditions.incidents.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Road Incidents</h3>
          <div className="space-y-2">
            {conditions.incidents.map((incident) => {
              const Icon = getIncidentIcon(incident.type);
              const severityColors = {
                low: 'bg-gray-50 border-gray-200',
                medium: 'bg-yellow-50 border-yellow-200',
                high: 'bg-red-50 border-red-200',
              };

              return (
                <div
                  key={incident.id}
                  className={`p-3 rounded-lg border ${severityColors[incident.severity]} flex items-start gap-3`}
                >
                  <Icon className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-slate-800">
                      {incident.description}
                    </div>
                    <div className="text-xs text-gray-500">{incident.location}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Road Conditions from CDOT API */}
      {roadConditions && roadConditions.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Route className="w-4 h-4" />
            Current Road Conditions
          </h3>
          <div className="space-y-2">
            {roadConditions.map((rc) => {
              const config = getRoadConditionConfig(rc.condition);
              const Icon = config.icon;

              return (
                <div
                  key={rc.id}
                  className={`p-3 rounded-lg border ${config.borderColor} ${config.bgColor} flex items-start gap-3`}
                >
                  <Icon className={`w-4 h-4 ${config.textColor} flex-shrink-0 mt-0.5`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-medium text-slate-800">
                        {rc.highway}
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.bgColor} ${config.textColor}`}>
                        {config.label}
                      </span>
                    </div>
                    <div className="text-sm text-slate-600 mt-0.5">{rc.description}</div>
                    <div className="text-xs text-gray-500 mt-1">{rc.location}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
            <span>Source: CDOT •</span>
            <a
              href="https://www.cotrip.org/roadConditions"
              target="_blank"
              rel="noopener noreferrer"
              className="text-powder-600 hover:text-powder-700 inline-flex items-center gap-1"
            >
              View all conditions
              <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        </div>
      )}

      {/* Traffic cameras */}
      {conditions.trafficCameras.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Camera className="w-4 h-4" />
            Traffic Cameras
          </h3>
          <p className="text-xs text-gray-500 mb-3">
            View current camera images for passes on your route.
          </p>
          {/* Camera cards with COtrip links */}
          <div className="grid sm:grid-cols-2 gap-3">
            {conditions.trafficCameras.map((camera) => (
              <a
                key={camera.id}
                href={`https://maps.cotrip.org/@-105.9,39.5,9?show=normalCameras`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors border border-slate-200"
              >
                <div className="p-2 bg-powder-100 rounded-lg">
                  <Camera className="w-5 h-5 text-powder-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-700 truncate">{camera.name}</div>
                  <div className="text-xs text-slate-500 truncate">{camera.location}</div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 flex-shrink-0" />
              </a>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
            <span>View live cameras on</span>
            <a
              href="https://maps.cotrip.org/@-105.9,39.5,9?show=normalCameras"
              target="_blank"
              rel="noopener noreferrer"
              className="text-powder-600 hover:text-powder-700 inline-flex items-center gap-1"
            >
              COtrip.org
              <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        </div>
      )}

      {/* Alternative routes */}
      {conditions.alternativeRoutes.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Route className="w-4 h-4" />
            Alternative Routes
          </h3>
          <div className="space-y-2">
            {conditions.alternativeRoutes.map((route, index) => {
              const altStatusConfig = getStatusConfig(route.status);

              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-700">
                      {route.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDuration(route.duration)} • {formatDistance(route.distance)}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full ${altStatusConfig.bgColor} ${altStatusConfig.textColor}`}
                  >
                    {altStatusConfig.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
    </>
  );
}
