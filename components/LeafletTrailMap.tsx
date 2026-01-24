'use client';

import { MapContainer, TileLayer, Polyline, Popup } from 'react-leaflet';
import { LatLngBoundsExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SkiRun, SkiLift, TrailDifficulty } from '@/types';

interface DifficultyFilters {
  novice: boolean;
  easy: boolean;
  intermediate: boolean;
  advanced: boolean;
  expert: boolean;
  freeride: boolean;
  unknown: boolean;
}

interface LeafletTrailMapProps {
  runs: SkiRun[];
  lifts: SkiLift[];
  bounds: { north: number; south: number; east: number; west: number };
  filters: DifficultyFilters;
  onRunSelect: (run: SkiRun | null) => void;
  selectedRun: SkiRun | null;
}

const difficultyColors: Record<TrailDifficulty, string> = {
  novice: '#22c55e', // green-500
  easy: '#22c55e', // green-500
  intermediate: '#3b82f6', // blue-500
  advanced: '#1f2937', // gray-800 (black)
  expert: '#1f2937', // gray-800 (black)
  freeride: '#f97316', // orange-500
  unknown: '#9ca3af', // gray-400
};

const difficultyLabels: Record<TrailDifficulty, string> = {
  novice: 'Novice (Green Circle)',
  easy: 'Easy (Green Circle)',
  intermediate: 'Intermediate (Blue Square)',
  advanced: 'Advanced (Black Diamond)',
  expert: 'Expert (Double Black)',
  freeride: 'Freeride',
  unknown: 'Unknown',
};

function isExpert(difficulty: TrailDifficulty): boolean {
  return difficulty === 'expert';
}

export default function LeafletTrailMap({
  runs,
  lifts,
  bounds,
  filters,
  onRunSelect,
  selectedRun,
}: LeafletTrailMapProps) {
  const mapBounds: LatLngBoundsExpression = [
    [bounds.south, bounds.west],
    [bounds.north, bounds.east],
  ];

  // Filter runs based on difficulty filters
  const filteredRuns = runs.filter((run) => {
    const difficulty = run.difficulty;
    // Map novice to easy filter for UI simplicity
    if (difficulty === 'novice') return filters.easy;
    return filters[difficulty];
  });

  return (
    <MapContainer
      bounds={mapBounds}
      boundsOptions={{ padding: [20, 20] }}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Render lifts first (underneath runs) */}
      {lifts.map((lift) => (
        <Polyline
          key={lift.id}
          positions={lift.geometry}
          pathOptions={{
            color: '#6b7280',
            weight: 2,
            dashArray: '5, 5',
            opacity: 0.7,
          }}
        >
          <Popup>
            <div className="text-sm">
              <strong>{lift.name}</strong>
              <div className="text-gray-500 capitalize">
                {lift.type.replace(/_/g, ' ')}
              </div>
            </div>
          </Popup>
        </Polyline>
      ))}

      {/* Render runs */}
      {filteredRuns.map((run) => {
        const isSelected = selectedRun?.id === run.id;
        const color = difficultyColors[run.difficulty];
        const dashArray = isExpert(run.difficulty) ? '10, 5' : undefined;

        return (
          <Polyline
            key={run.id}
            positions={run.geometry}
            pathOptions={{
              color,
              weight: isSelected ? 5 : 3,
              dashArray,
              opacity: isSelected ? 1 : 0.8,
            }}
            eventHandlers={{
              click: () => onRunSelect(run),
            }}
          >
            <Popup>
              <div className="text-sm">
                <strong>{run.name}</strong>
                {run.ref && run.ref !== run.name && (
                  <span className="text-gray-500 ml-1">({run.ref})</span>
                )}
                <div className="text-gray-500">
                  {difficultyLabels[run.difficulty]}
                </div>
              </div>
            </Popup>
          </Polyline>
        );
      })}
    </MapContainer>
  );
}
