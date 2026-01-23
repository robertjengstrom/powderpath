'use client';

import { ResortStatus as ResortStatusType, Resort } from '@/types';
import { Mountain, ExternalLink } from 'lucide-react';

interface ResortStatusProps {
  status: ResortStatusType;
  resort: Resort;
}

function ProgressBar({
  current,
  total,
  label,
}: {
  current: number;
  total: number;
  label: string;
}) {
  const percentage = (current / total) * 100;

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-semibold text-slate-800">
          {current} / {total}
        </span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-powder-500 rounded-full transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default function ResortStatusCard({ status, resort }: ResortStatusProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Mountain className="w-5 h-5 text-powder-500" />
        Resort Status
      </h2>

      <div className="space-y-4 mb-6">
        <ProgressBar
          current={status.liftsOpen}
          total={status.liftsTotal}
          label="Lifts Open"
        />
        <ProgressBar
          current={status.runsOpen}
          total={status.runsTotal}
          label="Runs Open"
        />
      </div>

      <div className="flex justify-between items-center text-sm border-t border-gray-100 pt-4">
        <span className="text-gray-600">Terrain Parks</span>
        <span className="font-semibold text-slate-800">{status.terrainParks} open</span>
      </div>

      <a
        href={resort.website}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex items-center justify-center gap-2 w-full py-2 px-4 bg-powder-50 text-powder-700 rounded-lg hover:bg-powder-100 transition-colors font-medium"
      >
        View Official Conditions
        <ExternalLink className="w-4 h-4" />
      </a>

      <p className="mt-3 text-xs text-gray-400 text-center">
        Note: Status data is placeholder. Check resort website for real-time information.
      </p>
    </div>
  );
}
