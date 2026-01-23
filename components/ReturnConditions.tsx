'use client';

import { Car, CloudSnow, Wind, Eye, AlertTriangle, CheckCircle } from 'lucide-react';
import { WeatherForecast } from '@/types';
import { formatShortDate } from '@/lib/utils';

interface ReturnConditionsProps {
  returnDate: string;
  returnWeather: WeatherForecast | null;
  region: string;
}

export default function ReturnConditions({
  returnDate,
  returnWeather,
  region,
}: ReturnConditionsProps) {
  if (!returnWeather) {
    return (
      <div className="bg-white rounded-xl shadow-md p-5">
        <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
          <Car className="w-5 h-5 text-slate-600" />
          Return Drive Conditions
        </h3>
        <p className="text-sm text-gray-500">
          Return forecast not yet available - check closer to your trip
        </p>
      </div>
    );
  }

  const hasSnow = returnWeather.base.condition === 'snow' || returnWeather.base.condition === 'heavy-snow';
  const isHeavySnow = returnWeather.base.condition === 'heavy-snow';
  const hasPrecip = returnWeather.base.precipChance > 40;
  const poorVisibility = returnWeather.visibility === 'poor';
  const hasWind = returnWeather.base.windSpeed > 25;
  const isI70 = region === 'I-70 Corridor';

  // Determine overall status
  let status: 'good' | 'caution' | 'concern' = 'good';
  if (isHeavySnow || poorVisibility) {
    status = 'concern';
  } else if (hasSnow || hasWind || hasPrecip) {
    status = 'caution';
  }

  const statusConfig = {
    good: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      icon: CheckCircle,
      iconColor: 'text-green-500',
      title: 'Clear conditions expected',
      titleColor: 'text-green-800',
    },
    caution: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      icon: AlertTriangle,
      iconColor: 'text-amber-500',
      title: 'Variable conditions expected',
      titleColor: 'text-amber-800',
    },
    concern: {
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      icon: AlertTriangle,
      iconColor: 'text-orange-500',
      title: 'Challenging conditions possible',
      titleColor: 'text-orange-800',
    },
  };

  const config = statusConfig[status];
  const StatusIcon = config.icon;

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'snow':
      case 'heavy-snow':
        return <CloudSnow className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-5">
      <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Car className="w-5 h-5 text-slate-600" />
        Return Drive Conditions
        <span className="text-sm font-normal text-gray-500 ml-auto">
          {formatShortDate(returnDate)}
        </span>
      </h3>

      {/* Status banner */}
      <div className={`${config.bg} ${config.border} border rounded-lg p-3 mb-4`}>
        <div className="flex items-center gap-2">
          <StatusIcon className={`w-5 h-5 ${config.iconColor}`} />
          <span className={`font-medium ${config.titleColor}`}>
            {config.title}
          </span>
        </div>
      </div>

      {/* Conditions grid */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        {/* Temperature */}
        <div className="bg-slate-50 rounded-lg p-3">
          <div className="text-gray-500 text-xs mb-1">Evening Temp</div>
          <div className="font-semibold text-slate-700">
            {returnWeather.base.tempLow}°F - {returnWeather.base.tempHigh}°F
          </div>
        </div>

        {/* Precipitation */}
        <div className="bg-slate-50 rounded-lg p-3">
          <div className="text-gray-500 text-xs mb-1">Precip Chance</div>
          <div className={`font-semibold ${hasPrecip ? 'text-amber-600' : 'text-slate-700'}`}>
            {returnWeather.base.precipChance}%
            {hasSnow && <span className="ml-1 text-xs">(snow)</span>}
          </div>
        </div>

        {/* Wind */}
        <div className="bg-slate-50 rounded-lg p-3">
          <div className="text-gray-500 text-xs mb-1">Wind</div>
          <div className={`font-semibold flex items-center gap-1 ${hasWind ? 'text-amber-600' : 'text-slate-700'}`}>
            {hasWind && <Wind className="w-3 h-3" />}
            {returnWeather.base.windSpeed} mph
          </div>
        </div>

        {/* Visibility */}
        <div className="bg-slate-50 rounded-lg p-3">
          <div className="text-gray-500 text-xs mb-1">Visibility</div>
          <div className={`font-semibold flex items-center gap-1 ${poorVisibility ? 'text-orange-600' : 'text-slate-700'}`}>
            {poorVisibility && <Eye className="w-3 h-3" />}
            {returnWeather.visibility === 'good' ? 'Good' : returnWeather.visibility === 'limited' ? 'Limited' : 'Poor'}
          </div>
        </div>
      </div>

      {/* Tips for return drive */}
      {status !== 'good' && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Tips for your return</p>
          <ul className="text-sm text-slate-600 space-y-1">
            {isHeavySnow && (
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-1">•</span>
                Consider leaving earlier or staying an extra night
              </li>
            )}
            {hasSnow && !isHeavySnow && (
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-1">•</span>
                Allow extra time for snow-covered roads
              </li>
            )}
            {isI70 && (
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-1">•</span>
                I-70 eastbound gets heavy on Sunday evenings - leave by 3 PM
              </li>
            )}
            {hasWind && (
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-1">•</span>
                High winds may cause drifting on mountain passes
              </li>
            )}
            {poorVisibility && (
              <li className="flex items-start gap-2">
                <span className="text-amber-500 mt-1">•</span>
                Poor visibility - drive with caution, use low beams
              </li>
            )}
            <li className="flex items-start gap-2">
              <span className="text-slate-400 mt-1">•</span>
              Check CDOT for real-time updates before leaving
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
