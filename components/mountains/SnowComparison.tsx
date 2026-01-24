'use client';

import { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { Snowflake, ChevronLeft, ChevronRight } from 'lucide-react';
import { ExtendedResort, SnowConditions } from '@/types';

interface SnowComparisonProps {
  resorts: ExtendedResort[];
  snowData: Record<string, SnowConditions>;
  className?: string;
}

export default function SnowComparison({
  resorts,
  snowData,
  className = '',
}: SnowComparisonProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Sort resorts by 7-day snowfall
  const sortedResorts = [...resorts].sort((a, b) => {
    const aSnow = snowData[a.slug]?.snowfall7d ?? 0;
    const bSnow = snowData[b.slug]?.snowfall7d ?? 0;
    return bSnow - aSnow;
  });

  const maxSnowfall = Math.max(
    ...sortedResorts.map(r => snowData[r.slug]?.snowfall7d ?? 0),
    1
  );

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 200;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      setTimeout(checkScroll, 300);
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-cyan-100 rounded-lg flex items-center justify-center">
            <Snowflake className="w-4 h-4 text-cyan-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">7-Day Snowfall</h3>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            className={`p-2 rounded-lg transition-colors ${
              canScrollLeft
                ? 'bg-white hover:bg-gray-50 text-gray-700'
                : 'bg-gray-100 text-gray-300 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            className={`p-2 rounded-lg transition-colors ${
              canScrollRight
                ? 'bg-white hover:bg-gray-50 text-gray-700'
                : 'bg-gray-100 text-gray-300 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Chart */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide"
      >
        {sortedResorts.map((resort, index) => {
          const snow = snowData[resort.slug]?.snowfall7d ?? 0;
          const heightPct = Math.max((snow / maxSnowfall) * 100, 5);
          const isTopThree = index < 3;

          return (
            <Link
              key={resort.slug}
              href={`/mountains/${resort.slug}`}
              className="flex-shrink-0 group"
            >
              <div className="w-20 text-center">
                {/* Bar */}
                <div className="h-32 flex items-end justify-center mb-2">
                  <div
                    className={`w-12 rounded-t-lg transition-all duration-300 ${
                      isTopThree
                        ? 'bg-gradient-to-t from-cyan-500 to-cyan-400'
                        : 'bg-gradient-to-t from-powder-400 to-powder-300'
                    } group-hover:scale-105`}
                    style={{ height: `${heightPct}%` }}
                  >
                    {snow > 0 && (
                      <div className="pt-2 text-xs font-bold text-white">
                        {snow}&quot;
                      </div>
                    )}
                  </div>
                </div>

                {/* Label */}
                <p className="text-xs font-medium text-gray-700 truncate group-hover:text-powder-600">
                  {resort.nickname || resort.name.split(' ')[0]}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Gradient fade edges */}
      {canScrollLeft && (
        <div className="absolute left-0 top-12 bottom-0 w-8 bg-gradient-to-r from-white to-transparent pointer-events-none" />
      )}
      {canScrollRight && (
        <div className="absolute right-0 top-12 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none" />
      )}
    </div>
  );
}
