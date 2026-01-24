'use client';

import Link from 'next/link';
import { ExtendedResort, SnowConditions } from '@/types';
import { Mountain, Snowflake, ArrowUpRight, MapPin, TrendingUp } from 'lucide-react';
import PassBadge from './PassBadge';
import TerrainBreakdown from './TerrainBreakdown';

interface ResortCardProps {
  resort: ExtendedResort;
  snowConditions?: SnowConditions;
  className?: string;
}

export default function ResortCard({
  resort,
  snowConditions,
  className = '',
}: ResortCardProps) {
  const verticalFeet = resort.vertical.toLocaleString();

  return (
    <Link
      href={`/mountains/${resort.slug}`}
      className={`group block ${className}`}
    >
      <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-white/50 overflow-hidden h-full">
        {/* Header with gradient */}
        <div className="relative h-28 bg-gradient-to-br from-mountain-500 via-mountain-600 to-cyan-600 p-4">
          {/* Pass badge - top right */}
          <div className="absolute top-3 right-3">
            <PassBadge passType={resort.passType} size="sm" />
          </div>

          {/* Resort name and region */}
          <div className="absolute bottom-3 left-4 right-4">
            <h3 className="text-lg font-bold text-white truncate pr-8 group-hover:text-cyan-100 transition-colors">
              {resort.name}
            </h3>
            <div className="flex items-center gap-1 text-white/80 text-xs">
              <MapPin className="w-3 h-3" />
              <span>{resort.region}</span>
            </div>
          </div>

          {/* Decorative mountain icon */}
          <Mountain className="absolute right-4 bottom-3 w-16 h-16 text-white/10" />

          {/* Arrow indicator on hover */}
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity translate-x-8 group-hover:translate-x-0 duration-300">
            <ArrowUpRight className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Snow conditions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-50 flex items-center justify-center">
                <Snowflake className="w-4 h-4 text-cyan-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">24hr Snow</p>
                <p className="text-sm font-bold text-slate-800">
                  {snowConditions ? `${snowConditions.snowfall24h}"` : '--'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-powder-50 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-powder-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Vertical</p>
                <p className="text-sm font-bold text-slate-800">{verticalFeet}&apos;</p>
              </div>
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-gray-50 rounded-lg py-2">
              <p className="text-sm font-bold text-slate-800">{resort.runs}</p>
              <p className="text-xs text-gray-500">Runs</p>
            </div>
            <div className="bg-gray-50 rounded-lg py-2">
              <p className="text-sm font-bold text-slate-800">{resort.lifts}</p>
              <p className="text-xs text-gray-500">Lifts</p>
            </div>
            <div className="bg-gray-50 rounded-lg py-2">
              <p className="text-sm font-bold text-slate-800">{resort.acres.toLocaleString()}</p>
              <p className="text-xs text-gray-500">Acres</p>
            </div>
          </div>

          {/* Terrain breakdown */}
          {resort.terrain && (
            <TerrainBreakdown terrain={resort.terrain} size="sm" showLabels={false} />
          )}

          {/* Known for */}
          <p className="text-xs text-gray-600 line-clamp-2">
            {resort.knownFor}
          </p>

          {/* Best for tags */}
          <div className="flex flex-wrap gap-1">
            {resort.bestFor.slice(0, 3).map(tag => (
              <span
                key={tag}
                className="text-xs px-2 py-0.5 bg-powder-50 text-powder-700 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
