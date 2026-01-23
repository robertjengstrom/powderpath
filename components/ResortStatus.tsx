'use client';

import { ResortStatus as ResortStatusType, Resort } from '@/types';
import { Mountain, ExternalLink, AlertCircle } from 'lucide-react';

interface ResortStatusProps {
  status: ResortStatusType;
  resort: Resort;
}

export default function ResortStatusCard({ status, resort }: ResortStatusProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Mountain className="w-5 h-5 text-powder-500" />
        Resort Status
      </h2>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-amber-800 font-medium">
              Live data not available
            </p>
            <p className="text-sm text-amber-700 mt-1">
              Check the resort website for current lift and run status.
            </p>
          </div>
        </div>
      </div>

      <a
        href={resort.snowReportUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-powder-600 text-white rounded-lg hover:bg-powder-700 transition-colors font-semibold"
      >
        View {resort.name} Snow Report
        <ExternalLink className="w-4 h-4" />
      </a>

      <a
        href={resort.website}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center justify-center gap-2 w-full py-2 px-4 bg-powder-50 text-powder-700 rounded-lg hover:bg-powder-100 transition-colors font-medium text-sm"
      >
        Resort Website
        <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
}
