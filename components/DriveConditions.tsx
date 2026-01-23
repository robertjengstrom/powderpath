'use client';

import { DriveConditions as DriveConditionsType } from '@/types';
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
} from 'lucide-react';

interface DriveConditionsProps {
  conditions: DriveConditionsType;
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

export default function DriveConditionsCard({ conditions }: DriveConditionsProps) {
  const statusConfig = getStatusConfig(conditions.routeStatus);

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Car className="w-5 h-5 text-powder-500" />
        Drive Conditions
      </h2>

      {/* Route summary */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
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
        <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
          <Link2 className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-medium text-orange-800">Chain Law in Effect</div>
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

      {/* Traffic cameras */}
      {conditions.trafficCameras.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Camera className="w-4 h-4" />
            Traffic Cameras
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {conditions.trafficCameras.map((camera) => (
              <div
                key={camera.id}
                className="bg-gray-100 rounded-lg overflow-hidden"
              >
                <div className="h-24 bg-gray-200 flex items-center justify-center text-gray-400 text-xs">
                  Camera preview unavailable
                </div>
                <div className="p-2">
                  <div className="text-xs font-medium text-slate-700 truncate">
                    {camera.name}
                  </div>
                  <div className="text-xs text-gray-500">{camera.location}</div>
                </div>
              </div>
            ))}
          </div>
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
  );
}
