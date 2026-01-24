'use client';

import { useEffect, useState, useCallback } from 'react';
import { ChevronDown, ChevronUp, Map, ExternalLink, Mountain } from 'lucide-react';
import { Resort, TrailMapData, SkiRun, TrailDifficulty } from '@/types';

interface DifficultyFilters {
  novice: boolean;
  easy: boolean;
  intermediate: boolean;
  advanced: boolean;
  expert: boolean;
  freeride: boolean;
  unknown: boolean;
}

interface SkiTrailMapProps {
  resort: Resort;
}

type LeafletTrailMapComponent = React.ComponentType<{
  runs: SkiRun[];
  lifts: TrailMapData['lifts'];
  bounds: NonNullable<TrailMapData['bounds']>;
  filters: DifficultyFilters;
  onRunSelect: (run: SkiRun | null) => void;
  selectedRun: SkiRun | null;
}>;

const defaultFilters: DifficultyFilters = {
  novice: true,
  easy: true,
  intermediate: true,
  advanced: true,
  expert: true,
  freeride: true,
  unknown: true,
};

const difficultyConfig: { key: keyof DifficultyFilters; label: string; color: string; symbol: string }[] = [
  { key: 'easy', label: 'Green', color: 'bg-green-500', symbol: 'circle' },
  { key: 'intermediate', label: 'Blue', color: 'bg-blue-500', symbol: 'square' },
  { key: 'advanced', label: 'Black', color: 'bg-gray-800', symbol: 'diamond' },
  { key: 'expert', label: 'Double Black', color: 'bg-gray-800', symbol: 'double-diamond' },
];

function DifficultySymbol({ type }: { type: string }) {
  switch (type) {
    case 'circle':
      return <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />;
    case 'square':
      return <span className="w-3 h-3 bg-blue-500 inline-block" />;
    case 'diamond':
      return <span className="w-3 h-3 bg-gray-800 inline-block rotate-45" />;
    case 'double-diamond':
      return (
        <span className="inline-flex gap-0.5">
          <span className="w-2.5 h-2.5 bg-gray-800 inline-block rotate-45" />
          <span className="w-2.5 h-2.5 bg-gray-800 inline-block rotate-45" />
        </span>
      );
    default:
      return null;
  }
}

function DifficultyFilterBar({
  filters,
  onFilterChange,
}: {
  filters: DifficultyFilters;
  onFilterChange: (key: keyof DifficultyFilters) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3 mb-4">
      {difficultyConfig.map(({ key, label, symbol }) => (
        <label
          key={key}
          className="flex items-center gap-2 cursor-pointer select-none"
        >
          <input
            type="checkbox"
            checked={filters[key]}
            onChange={() => onFilterChange(key)}
            className="sr-only"
          />
          <span
            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
              filters[key]
                ? 'bg-powder-500 border-powder-500'
                : 'bg-white border-gray-300'
            }`}
          >
            {filters[key] && (
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 12 12">
                <path d="M10.28 2.28L3.989 8.575 1.695 6.28A1 1 0 00.28 7.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 2.28z" />
              </svg>
            )}
          </span>
          <DifficultySymbol type={symbol} />
          <span className="text-sm text-gray-700">{label}</span>
        </label>
      ))}
    </div>
  );
}

function RunDetailPanel({ run, onClose }: { run: SkiRun; onClose: () => void }) {
  const difficultyLabels: Record<TrailDifficulty, string> = {
    novice: 'Novice (Green Circle)',
    easy: 'Easy (Green Circle)',
    intermediate: 'Intermediate (Blue Square)',
    advanced: 'Advanced (Black Diamond)',
    expert: 'Expert (Double Black Diamond)',
    freeride: 'Freeride',
    unknown: 'Unknown',
  };

  return (
    <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-semibold text-slate-800">{run.name}</h4>
          {run.ref && run.ref !== run.name && (
            <p className="text-sm text-slate-500">Trail #{run.ref}</p>
          )}
          <p className="text-sm text-slate-600 mt-1">
            {difficultyLabels[run.difficulty]}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Close"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function FallbackTrailMap({ trailMapUrl, message }: { trailMapUrl?: string; message: string }) {
  return (
    <div className="h-64 bg-slate-100 rounded-lg flex flex-col items-center justify-center text-slate-500 p-6">
      <Mountain className="w-12 h-12 text-slate-400 mb-3" />
      <p className="text-center mb-4">{message}</p>
      {trailMapUrl && (
        <a
          href={trailMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-powder-500 text-white rounded-lg hover:bg-powder-600 transition-colors"
        >
          View Official Trail Map
          <ExternalLink className="w-4 h-4" />
        </a>
      )}
    </div>
  );
}

export default function SkiTrailMap({ resort }: SkiTrailMapProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [trailData, setTrailData] = useState<TrailMapData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DifficultyFilters>(defaultFilters);
  const [selectedRun, setSelectedRun] = useState<SkiRun | null>(null);
  const [MapComponent, setMapComponent] = useState<LeafletTrailMapComponent | null>(null);

  const fetchTrailData = useCallback(async () => {
    if (trailData) return; // Already loaded

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/trails?resort=${resort.slug}`);
      if (!response.ok) {
        throw new Error('Failed to fetch trail data');
      }
      const data: TrailMapData = await response.json();
      setTrailData(data);
    } catch (err) {
      console.error('Error fetching trail data:', err);
      setError('Unable to load trail map data');
    } finally {
      setLoading(false);
    }
  }, [resort.slug, trailData]);

  // Lazy load Leaflet component when expanded
  useEffect(() => {
    if (isExpanded && !MapComponent) {
      import('./LeafletTrailMap').then((module) => {
        setMapComponent(() => module.default);
      });
    }
  }, [isExpanded, MapComponent]);

  // Fetch trail data when expanded
  useEffect(() => {
    if (isExpanded) {
      fetchTrailData();
    }
  }, [isExpanded, fetchTrailData]);

  const handleFilterChange = (key: keyof DifficultyFilters) => {
    setFilters((prev) => ({
      ...prev,
      [key]: !prev[key],
      // Also toggle novice when easy is toggled
      ...(key === 'easy' ? { novice: !prev[key] } : {}),
    }));
  };

  const handleRunSelect = (run: SkiRun | null) => {
    setSelectedRun(run);
  };

  const showFallback =
    trailData?.source === 'fallback' ||
    (trailData && trailData.runs.length === 0);

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      {/* Header - always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
      >
        <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
          <Map className="w-5 h-5 text-powder-500" />
          Trail Map
        </h2>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-slate-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400" />
        )}
      </button>

      {/* Expandable content */}
      {isExpanded && (
        <div className="px-6 pb-6">
          {loading && (
            <div className="h-64 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
              <div className="flex flex-col items-center gap-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-powder-500" />
                <span>Loading trail map...</span>
              </div>
            </div>
          )}

          {error && (
            <FallbackTrailMap
              trailMapUrl={resort.trailMapUrl || `${resort.website}/trail-map`}
              message={error}
            />
          )}

          {!loading && !error && showFallback && (
            <FallbackTrailMap
              trailMapUrl={trailData?.trailMapUrl}
              message="Interactive trail map data is not available for this resort."
            />
          )}

          {!loading && !error && trailData && !showFallback && trailData.bounds && MapComponent && (
            <>
              <DifficultyFilterBar
                filters={filters}
                onFilterChange={handleFilterChange}
              />

              <div className="h-80 rounded-lg overflow-hidden border border-slate-200">
                <MapComponent
                  runs={trailData.runs}
                  lifts={trailData.lifts}
                  bounds={trailData.bounds}
                  filters={filters}
                  onRunSelect={handleRunSelect}
                  selectedRun={selectedRun}
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
                <span>
                  {trailData.runs.length} runs, {trailData.lifts.length} lifts
                </span>
                {trailData.trailMapUrl && (
                  <a
                    href={trailData.trailMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-powder-600 hover:text-powder-700"
                  >
                    Official Trail Map
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {selectedRun && (
                <RunDetailPanel
                  run={selectedRun}
                  onClose={() => setSelectedRun(null)}
                />
              )}
            </>
          )}

          {/* Show loading state while map component is loading */}
          {!loading && !error && trailData && !showFallback && trailData.bounds && !MapComponent && (
            <div className="h-64 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
              <div className="flex flex-col items-center gap-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-powder-500" />
                <span>Loading map...</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
