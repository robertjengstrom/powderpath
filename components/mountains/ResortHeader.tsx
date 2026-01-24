'use client';

import Link from 'next/link';
import { ExtendedResort } from '@/types';
import {
  Mountain,
  MapPin,
  ExternalLink,
  TrendingUp,
  Ruler,
  Snowflake,
} from 'lucide-react';
import PassBadge from './PassBadge';

interface ResortHeaderProps {
  resort: ExtendedResort;
}

export default function ResortHeader({ resort }: ResortHeaderProps) {
  const stats = [
    {
      icon: TrendingUp,
      label: 'Vertical',
      value: `${resort.vertical.toLocaleString()}'`,
    },
    {
      icon: Ruler,
      label: 'Acres',
      value: resort.acres.toLocaleString(),
    },
    {
      icon: Mountain,
      label: 'Runs',
      value: resort.runs.toString(),
    },
    {
      icon: Snowflake,
      label: 'Avg Snow',
      value: `${resort.averageSnowfall}"`,
    },
  ];

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-mountain-600 via-mountain-700 to-cyan-700 rounded-3xl mb-8">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Mountain className="absolute -right-20 -bottom-20 w-80 h-80 text-white/5" />
        <div className="absolute top-10 right-10 w-32 h-32 bg-white/5 rounded-full blur-3xl" />

        {/* Floating snow particles */}
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-snow-fall opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${8 + Math.random() * 7}s`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 p-6 md:p-10">
        {/* Top row with badge and links */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <PassBadge passType={resort.passType} size="lg" />
          <div className="flex items-center gap-3">
            <a
              href={resort.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-white/80 hover:text-white transition-colors"
            >
              Website
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href={resort.snowReportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-white/80 hover:text-white transition-colors"
            >
              Snow Report
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Resort name */}
        <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-2">
          {resort.name}
        </h1>

        {/* Nickname and location */}
        <div className="flex flex-wrap items-center gap-4 text-white/80 mb-4">
          {resort.nickname && resort.nickname !== resort.name && (
            <span className="text-lg text-cyan-200">&quot;{resort.nickname}&quot;</span>
          )}
          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {resort.region}
            {resort.nearbyTown && ` • Near ${resort.nearbyTown}`}
          </span>
        </div>

        {/* Description */}
        <p className="text-lg text-white/90 max-w-3xl mb-8">
          {resort.description}
        </p>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center"
            >
              <stat.icon className="w-5 h-5 text-cyan-300 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-white/70">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Elevation range */}
        <div className="mt-6 flex items-center gap-4 text-white/80 text-sm">
          <span>
            Base: <span className="font-semibold text-white">{resort.elevation.base.toLocaleString()}&apos;</span>
          </span>
          <span className="text-white/40">→</span>
          <span>
            Summit: <span className="font-semibold text-white">{resort.elevation.summit.toLocaleString()}&apos;</span>
          </span>
        </div>
      </div>
    </div>
  );
}
