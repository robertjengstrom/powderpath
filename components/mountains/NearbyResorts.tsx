'use client';

import Link from 'next/link';
import { MapPin, TrendingUp, Snowflake, ArrowRight } from 'lucide-react';
import { PassType } from '@/types';
import PassBadge from './PassBadge';

interface NearbyResort {
  slug: string;
  name: string;
  nickname?: string;
  passType: PassType;
  distance: number;
  vertical: number;
  averageSnowfall: number;
}

interface NearbyResortsProps {
  resorts: NearbyResort[];
  currentResortName: string;
}

export default function NearbyResorts({ resorts, currentResortName }: NearbyResortsProps) {
  if (resorts.length === 0) {
    return null;
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-powder-100 rounded-xl flex items-center justify-center">
            <MapPin className="w-5 h-5 text-powder-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Nearby Mountains</h3>
            <p className="text-sm text-gray-500">
              Other options near {currentResortName}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {resorts.map((resort) => (
          <Link
            key={resort.slug}
            href={`/mountains/${resort.slug}`}
            className="group flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-powder-50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-slate-800 group-hover:text-powder-700 transition-colors">
                    {resort.nickname || resort.name}
                  </h4>
                  <PassBadge passType={resort.passType} size="sm" showIcon={false} />
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {resort.distance} mi
                  </span>
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {resort.vertical.toLocaleString()}&apos;
                  </span>
                  <span className="flex items-center gap-1">
                    <Snowflake className="w-3 h-3" />
                    {resort.averageSnowfall}&quot; avg
                  </span>
                </div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-powder-600 group-hover:translate-x-1 transition-all" />
          </Link>
        ))}
      </div>
    </div>
  );
}
