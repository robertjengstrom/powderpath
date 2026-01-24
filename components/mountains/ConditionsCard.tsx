'use client';

import { SnowConditions } from '@/types';
import { Snowflake, Mountain, Calendar, RefreshCw } from 'lucide-react';

interface ConditionsCardProps {
  conditions: SnowConditions | null;
  isLoading?: boolean;
}

export default function ConditionsCard({ conditions, isLoading }: ConditionsCardProps) {
  if (isLoading) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-cyan-100 rounded-xl flex items-center justify-center">
            <Snowflake className="w-5 h-5 text-cyan-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Current Conditions</h3>
            <p className="text-sm text-gray-500">Loading...</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-16 mb-2" />
              <div className="h-6 bg-gray-200 rounded w-12" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!conditions) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
            <Snowflake className="w-5 h-5 text-gray-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Current Conditions</h3>
            <p className="text-sm text-gray-500">Data unavailable</p>
          </div>
        </div>
        <p className="text-gray-500 text-sm">
          Snow condition data is temporarily unavailable. Check the resort&apos;s official snow report for current conditions.
        </p>
      </div>
    );
  }

  const snowStats = [
    {
      label: '24hr Snow',
      value: `${conditions.snowfall24h}"`,
      highlight: conditions.snowfall24h >= 6,
    },
    {
      label: '48hr Snow',
      value: `${conditions.snowfall48h}"`,
      highlight: conditions.snowfall48h >= 12,
    },
    {
      label: '7-Day Snow',
      value: `${conditions.snowfall7d}"`,
      highlight: conditions.snowfall7d >= 24,
    },
    {
      label: 'Base Depth',
      value: `${conditions.baseDepth}"`,
      highlight: false,
    },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-100 rounded-xl flex items-center justify-center">
            <Snowflake className="w-5 h-5 text-cyan-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Current Conditions</h3>
            {conditions.stationName && (
              <p className="text-sm text-gray-500">
                via {conditions.stationName} SNOTEL
              </p>
            )}
          </div>
        </div>

        {/* Last updated */}
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <RefreshCw className="w-3 h-3" />
          {new Date(conditions.lastUpdated).toLocaleDateString()}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {snowStats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl p-4 ${
              stat.highlight
                ? 'bg-gradient-to-br from-cyan-50 to-cyan-100 border border-cyan-200'
                : 'bg-gray-50'
            }`}
          >
            <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
            <p
              className={`text-2xl font-bold ${
                stat.highlight ? 'text-cyan-700' : 'text-slate-800'
              }`}
            >
              {stat.value}
            </p>
            {stat.highlight && (
              <span className="text-xs text-cyan-600 font-medium">Fresh snow!</span>
            )}
          </div>
        ))}
      </div>

      {/* Snow alert if significant snowfall */}
      {conditions.snowfall24h >= 6 && (
        <div className="mt-4 bg-gradient-to-r from-cyan-500 to-mountain-500 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2">
            <Snowflake className="w-5 h-5" />
            <span className="font-bold">Powder Alert!</span>
          </div>
          <p className="text-sm text-white/90 mt-1">
            {conditions.snowfall24h}&quot; of fresh snow in the last 24 hours. Get after it!
          </p>
        </div>
      )}
    </div>
  );
}
