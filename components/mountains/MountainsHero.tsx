'use client';

import { Mountain, Snowflake, Sparkles } from 'lucide-react';

interface MountainsHeroProps {
  resortCount: number;
}

export default function MountainsHero({ resortCount }: MountainsHeroProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-mountain-600 via-mountain-700 to-cyan-700 rounded-3xl p-8 md:p-12 mb-8">
      {/* Decorative elements */}
      <div className="absolute top-4 right-4 opacity-20">
        <Snowflake className="w-32 h-32 text-white animate-pulse-slow" />
      </div>
      <div className="absolute bottom-4 left-4 opacity-10">
        <Mountain className="w-48 h-48 text-white" />
      </div>

      {/* Floating snow particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-snow-fall opacity-40"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${8 + Math.random() * 7}s`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-cyan-300" />
          <span className="text-cyan-200 text-sm font-medium">
            {resortCount} Colorado Ski Resorts
          </span>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">
          Explore{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-white">
            Mountains
          </span>
        </h1>

        <p className="text-lg text-mountain-100 max-w-2xl">
          Compare snow conditions, terrain, and find your perfect Colorado mountain.
          From steep chutes to family-friendly cruisers, discover every resort.
        </p>

        {/* Pass quick stats */}
        <div className="flex flex-wrap gap-4 mt-6">
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="w-2 h-2 bg-purple-400 rounded-full" />
            <span className="text-sm text-white/90">6 Epic Pass</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="w-2 h-2 bg-orange-400 rounded-full" />
            <span className="text-sm text-white/90">6 Ikon Pass</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="w-2 h-2 bg-emerald-400 rounded-full" />
            <span className="text-sm text-white/90">5 Independent</span>
          </div>
        </div>
      </div>
    </div>
  );
}
