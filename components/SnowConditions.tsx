'use client';

import { SnowConditions as SnowConditionsType } from '@/types';
import { Snowflake } from 'lucide-react';

interface SnowConditionsProps {
  conditions: SnowConditionsType;
}

function SnowIndicator({ inches, label }: { inches: number; label: string }) {
  const snowflakes = Math.min(Math.ceil(inches / 4), 5);

  return (
    <div className="text-center">
      <div className="flex justify-center gap-1 mb-2">
        {Array.from({ length: snowflakes }).map((_, i) => (
          <Snowflake
            key={i}
            className="w-4 h-4 text-powder-400"
            style={{ opacity: 0.5 + (i / snowflakes) * 0.5 }}
          />
        ))}
        {snowflakes === 0 && (
          <Snowflake className="w-4 h-4 text-gray-300" />
        )}
      </div>
      <div className="text-2xl font-bold text-slate-800">{inches}&quot;</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

export default function SnowConditionsCard({ conditions }: SnowConditionsProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Snowflake className="w-5 h-5 text-powder-500" />
        Snow Conditions
      </h2>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <SnowIndicator inches={conditions.snowfall24h} label="24 hours" />
        <SnowIndicator inches={conditions.snowfall48h} label="48 hours" />
        <SnowIndicator inches={conditions.snowfall7d} label="7 days" />
      </div>

      <div className="border-t border-gray-100 pt-4 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Base Depth</span>
          <span className="font-semibold text-slate-800">
            {conditions.baseDepth}&quot;
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Snow in Forecast (3 days)</span>
          <span className="font-semibold text-powder-600">
            {conditions.snowInForecast}&quot;
          </span>
        </div>
      </div>

      {conditions.snowfall24h > 6 && (
        <div className="mt-4 bg-powder-50 rounded-lg p-3 text-center">
          <span className="text-powder-700 font-medium">
            Powder Alert! Fresh snow in the last 24 hours
          </span>
        </div>
      )}

      {/* Data source attribution */}
      <div className="mt-4 pt-3 border-t border-gray-100">
        <p className="text-xs text-gray-400 text-center">
          {conditions.dataSource === 'snotel' ? (
            <>
              Snow data from{' '}
              <a
                href="https://www.nrcs.usda.gov/wps/portal/wcc/home/snowClimateMonitoring/snowpack/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-powder-500 hover:text-powder-600 underline"
              >
                NRCS SNOTEL
              </a>
              {conditions.stationName && (
                <span> ({conditions.stationName} station)</span>
              )}
            </>
          ) : (
            'Snow data is estimated'
          )}
        </p>
      </div>
    </div>
  );
}
