'use client';

import {
  Home,
  Car,
  CloudSnow,
  Wind,
  Eye,
  AlertTriangle,
  CheckCircle,
  Thermometer,
  Info,
} from 'lucide-react';
import { WeatherForecast } from '@/types';
import { formatDisplayDate } from '@/lib/utils';

interface GettingHomeProps {
  returnDate: string;
  returnWeather: WeatherForecast | null;
  region: string;
}

export default function GettingHome({
  returnDate,
  returnWeather,
  region,
}: GettingHomeProps) {
  if (!returnWeather) {
    return (
      <section className="mb-10">
        {/* Section Header */}
        <div className="bg-slate-100 border-b border-slate-200 -mx-4 px-4 py-4 mb-6 rounded-t-xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-200 rounded-lg">
              <Home className="w-6 h-6 text-slate-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Getting Home</h2>
              <p className="text-sm text-slate-600">{formatDisplayDate(returnDate)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <p className="text-gray-500">
            Return forecast not yet available - check closer to your trip
          </p>
        </div>
      </section>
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

  // Generate tips
  const tips: { text: string; warning: boolean }[] = [];

  if (isHeavySnow) {
    tips.push({
      text: 'Consider leaving earlier or staying an extra night',
      warning: true,
    });
  }
  if (hasSnow && !isHeavySnow) {
    tips.push({
      text: 'Allow extra time for snow-covered roads',
      warning: true,
    });
  }
  if (isI70) {
    tips.push({
      text: 'I-70 eastbound gets heavy on Sunday evenings - leave by 3 PM',
      warning: true,
    });
  }
  if (hasWind) {
    tips.push({
      text: 'High winds may cause drifting on mountain passes',
      warning: true,
    });
  }
  if (poorVisibility) {
    tips.push({
      text: 'Poor visibility - drive with caution, use low beams',
      warning: true,
    });
  }
  tips.push({
    text: 'Check CDOT for real-time updates before leaving',
    warning: false,
  });
  tips.push({
    text: 'Fill up on gas before leaving the resort area',
    warning: false,
  });

  return (
    <section className="mb-10">
      {/* Section Header */}
      <div className="bg-slate-100 border-b border-slate-200 -mx-4 px-4 py-4 mb-6 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-200 rounded-lg">
            <Home className="w-6 h-6 text-slate-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Getting Home</h2>
            <p className="text-sm text-slate-600">{formatDisplayDate(returnDate)}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Return Weather Card */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Car className="w-5 h-5 text-slate-600" />
            Return Drive Conditions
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
          <div className="grid grid-cols-2 gap-3">
            {/* Temperature */}
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                <Thermometer className="w-3 h-3" />
                Evening Temp
              </div>
              <div className="font-semibold text-slate-700">
                {returnWeather.base.tempLow}°F - {returnWeather.base.tempHigh}°F
              </div>
            </div>

            {/* Precipitation */}
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                <CloudSnow className="w-3 h-3" />
                Precip Chance
              </div>
              <div className={`font-semibold ${hasPrecip ? 'text-amber-600' : 'text-slate-700'}`}>
                {returnWeather.base.precipChance}%
                {hasSnow && <span className="ml-1 text-xs">(snow)</span>}
              </div>
            </div>

            {/* Wind */}
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                <Wind className="w-3 h-3" />
                Wind
              </div>
              <div className={`font-semibold ${hasWind ? 'text-amber-600' : 'text-slate-700'}`}>
                {returnWeather.base.windSpeed} mph
              </div>
            </div>

            {/* Visibility */}
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                <Eye className="w-3 h-3" />
                Visibility
              </div>
              <div className={`font-semibold ${poorVisibility ? 'text-orange-600' : 'text-slate-700'}`}>
                {returnWeather.visibility === 'good' ? 'Good' : returnWeather.visibility === 'limited' ? 'Limited' : 'Poor'}
              </div>
            </div>
          </div>
        </div>

        {/* Tips for Return */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-slate-600" />
            Tips for Your Return
          </h3>

          <ul className="space-y-3">
            {tips.map((tip, index) => (
              <li
                key={index}
                className={`flex items-start gap-3 p-3 rounded-lg ${
                  tip.warning ? 'bg-amber-50' : 'bg-slate-50'
                }`}
              >
                <span
                  className={`mt-0.5 ${
                    tip.warning ? 'text-amber-500' : 'text-slate-400'
                  }`}
                >
                  {tip.warning ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                </span>
                <span
                  className={`text-sm ${
                    tip.warning ? 'text-amber-800' : 'text-slate-600'
                  }`}
                >
                  {tip.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
