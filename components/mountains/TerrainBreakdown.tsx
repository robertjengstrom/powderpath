'use client';

import { TerrainBreakdown as TerrainBreakdownType } from '@/types';

interface TerrainBreakdownProps {
  terrain: TerrainBreakdownType;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  showPercentages?: boolean;
  className?: string;
}

export default function TerrainBreakdown({
  terrain,
  size = 'md',
  showLabels = true,
  showPercentages = false,
  className = '',
}: TerrainBreakdownProps) {
  const { green, blue, black, doubleBlack } = terrain;

  const heightClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  const terrainData = [
    { label: 'Green', pct: green, color: 'bg-green-500', textColor: 'text-green-600' },
    { label: 'Blue', pct: blue, color: 'bg-blue-500', textColor: 'text-blue-600' },
    { label: 'Black', pct: black, color: 'bg-gray-800', textColor: 'text-gray-800' },
    { label: 'Expert', pct: doubleBlack, color: 'bg-gray-900', textColor: 'text-gray-900' },
  ].filter(t => t.pct > 0);

  return (
    <div className={className}>
      {/* Bar */}
      <div className={`flex w-full rounded-full overflow-hidden ${heightClasses[size]}`}>
        {terrainData.map((t, i) => (
          <div
            key={t.label}
            className={`${t.color} transition-all duration-300`}
            style={{ width: `${t.pct}%` }}
            title={`${t.label}: ${t.pct}%`}
          />
        ))}
      </div>

      {/* Labels */}
      {showLabels && (
        <div className="flex justify-between mt-1.5 text-xs">
          {terrainData.map(t => (
            <div key={t.label} className="flex items-center gap-1">
              <span
                className={`w-2 h-2 rounded-full ${t.color}`}
              />
              <span className="text-gray-600">
                {showPercentages ? `${t.pct}%` : t.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
