'use client';

import { Resort, TripRecommendation } from '@/types';
import { formatDisplayDate } from '@/lib/utils';
import { Mountain, CheckCircle, AlertTriangle, AlertCircle, XCircle } from 'lucide-react';

interface TripSummaryHeroProps {
  resort: Resort;
  startDate: string;
  endDate: string;
  recommendation: TripRecommendation;
}

export default function TripSummaryHero({
  resort,
  startDate,
  endDate,
  recommendation,
}: TripSummaryHeroProps) {
  const getRatingConfig = () => {
    switch (recommendation.overallRating) {
      case 'green':
        return {
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-700',
          icon: CheckCircle,
          iconColor: 'text-green-500',
        };
      case 'yellow':
        return {
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-700',
          icon: AlertTriangle,
          iconColor: 'text-yellow-500',
        };
      case 'orange':
        return {
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          textColor: 'text-orange-700',
          icon: AlertCircle,
          iconColor: 'text-orange-500',
        };
      case 'red':
        return {
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-700',
          icon: XCircle,
          iconColor: 'text-red-500',
        };
    }
  };

  const config = getRatingConfig();
  const Icon = config.icon;

  const dateDisplay =
    startDate === endDate
      ? formatDisplayDate(startDate)
      : `${formatDisplayDate(startDate)} - ${formatDisplayDate(endDate)}`;

  return (
    <div className="bg-gradient-to-r from-powder-600 to-powder-700 rounded-xl shadow-lg overflow-hidden">
      <div className="px-6 py-8 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Mountain className="w-8 h-8" />
          <h1 className="text-3xl font-bold">{resort.name}</h1>
        </div>
        <p className="text-powder-100 text-lg">{dateDisplay}</p>
      </div>

      <div className={`px-6 py-4 ${config.bgColor} border-t ${config.borderColor}`}>
        <div className="flex items-center gap-3">
          <Icon className={`w-6 h-6 ${config.iconColor}`} />
          <div>
            <span className={`font-semibold ${config.textColor}`}>
              {recommendation.ratingLabel}
            </span>
            <span className={`ml-2 ${config.textColor}`}>
              {recommendation.ratingSummary}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
