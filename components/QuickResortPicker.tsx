'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Mountain, ChevronDown, Search, MapPin, Sparkles, Star, Flame, Snowflake, Car, Trophy } from 'lucide-react';
import { Resort } from '@/types';
import { resorts } from '@/lib/resorts';
import {
  getResortsNearLocation,
  getTownDisplayName,
  formatDriveTime,
  ResortWithDistance,
} from '@/lib/resortProximity';

interface QuickResortPickerProps {
  value: Resort | null;
  onChange: (resort: Resort | null) => void;
  lodgingAddress?: string;
  lodgingLocation?: { lat: number; lng: number } | null;
}

// Popular resorts to show as quick picks
const POPULAR_RESORTS = ['breckenridge', 'vail', 'keystone', 'winter-park', 'copper-mountain', 'arapahoe-basin'];

// Simulated "hot" resorts with fresh powder
const HOT_RESORTS = ['breckenridge', 'winter-park', 'arapahoe-basin'];

// Simulated current conditions (in production, fetch from API)
const RESORT_CONDITIONS: Record<string, { temp: number; snow24h: number }> = {
  'breckenridge': { temp: 28, snow24h: 8 },
  'vail': { temp: 32, snow24h: 4 },
  'keystone': { temp: 26, snow24h: 6 },
  'winter-park': { temp: 24, snow24h: 10 },
  'copper-mountain': { temp: 30, snow24h: 5 },
  'arapahoe-basin': { temp: 22, snow24h: 12 },
};

export default function QuickResortPicker({ value, onChange, lodgingAddress, lodgingLocation }: QuickResortPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllResorts, setShowAllResorts] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isMobile, setIsMobile] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Compute resorts sorted by proximity when lodging location is available
  const proximityResorts = useMemo<ResortWithDistance[]>(() => {
    if (!lodgingLocation) return [];
    return getResortsNearLocation(lodgingLocation, resorts);
  }, [lodgingLocation]);

  // Get nearby resorts for quick picks (top 6 by distance)
  const nearbyResorts = useMemo(() => {
    if (proximityResorts.length === 0) return [];
    return proximityResorts.slice(0, 6);
  }, [proximityResorts]);

  // Create a map for quick distance lookup
  const distanceMap = useMemo(() => {
    const map = new Map<string, ResortWithDistance>();
    for (const item of proximityResorts) {
      map.set(item.resort.slug, item);
    }
    return map;
  }, [proximityResorts]);

  // Determine if we should use proximity mode
  const useProximityMode = lodgingLocation !== null && lodgingLocation !== undefined && proximityResorts.length > 0;

  // Get display name for the lodging town
  const lodgingTownName = useMemo(() => {
    if (!lodgingAddress) return null;
    return getTownDisplayName(lodgingAddress);
  }, [lodgingAddress]);

  const popularResorts = resorts.filter((r) => POPULAR_RESORTS.includes(r.slug));

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const filteredResorts = resorts.filter(
    (resort) =>
      resort.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resort.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedResorts = filteredResorts.reduce(
    (groups, resort) => {
      const region = resort.region;
      if (!groups[region]) {
        groups[region] = [];
      }
      groups[region].push(resort);
      return groups;
    },
    {} as Record<string, Resort[]>
  );

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchQuery]);

  useEffect(() => {
    if (highlightedIndex >= 0 && listRef.current) {
      const highlightedEl = listRef.current.querySelector(`[data-index="${highlightedIndex}"]`);
      if (highlightedEl) {
        highlightedEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredResorts.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev < filteredResorts.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filteredResorts.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filteredResorts.length) {
          onChange(filteredResorts[highlightedIndex]);
          setIsOpen(false);
          setSearchQuery('');
          setHighlightedIndex(-1);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSearchQuery('');
        setHighlightedIndex(-1);
        break;
    }
  };

  const handleSelectResort = (resort: Resort) => {
    onChange(resort);
    setIsOpen(false);
    setSearchQuery('');
    setHighlightedIndex(-1);
    setShowAllResorts(false);
  };

  // 3D tilt effect handler
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (isMobile) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
  }, [isMobile]);

  const handleMouseLeave = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
  }, []);

  const getResortCondition = (slug: string) => {
    return RESORT_CONDITIONS[slug] || { temp: 28, snow24h: 0 };
  };

  const isHotResort = (slug: string) => HOT_RESORTS.includes(slug);

  // If no resort selected, show quick pick cards
  if (!value && !showAllResorts) {
    // Use nearby resorts if lodging is set, otherwise use popular resorts
    const displayResorts = useProximityMode ? nearbyResorts : popularResorts.map(r => ({ resort: r, distanceMiles: 0, estimatedDriveMinutes: 0, isClosest: false }));
    const headerText = useProximityMode && lodgingTownName
      ? `Ski resorts near ${lodgingTownName}`
      : 'Which mountain is calling?';

    return (
      <div className="space-y-4">
        {/* Header showing proximity context */}
        {useProximityMode && lodgingTownName && (
          <div className="flex items-center gap-2 text-sm text-mountain-600 font-medium">
            <MapPin className="w-4 h-4" />
            <span>{headerText}</span>
          </div>
        )}

        {/* Mobile: horizontal swipe, Desktop: grid */}
        <div
          ref={scrollContainerRef}
          className={`
            ${isMobile ? 'resort-swipe-container -mx-4 px-4' : 'grid grid-cols-2 md:grid-cols-3 gap-3'}
          `}
        >
          {displayResorts.map((item) => {
            const resort = 'resort' in item ? item.resort : item as unknown as Resort;
            const resortItem = item as ResortWithDistance;
            const conditions = getResortCondition(resort.slug);
            const isHot = isHotResort(resort.slug);
            const isClosest = useProximityMode && resortItem.isClosest;
            const driveTime = useProximityMode ? resortItem.estimatedDriveMinutes : 0;

            return (
              <button
                key={resort.slug}
                type="button"
                onClick={() => handleSelectResort(resort)}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className={`
                  group relative bg-gradient-to-br from-white to-powder-50 border-2 rounded-xl p-4 text-left transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-powder-500
                  ${isMobile ? 'w-[160px] min-h-[140px]' : 'min-h-[120px]'}
                  ${isClosest ? 'border-emerald-300 hover:border-emerald-400' : isHot ? 'border-sunset-300 hover:border-sunset-400' : 'border-powder-100 hover:border-powder-400'}
                  hover:shadow-xl
                `}
                style={{
                  transformStyle: 'preserve-3d',
                  willChange: 'transform',
                }}
              >
                {/* Closest badge */}
                {isClosest && (
                  <div className="absolute -top-2 -right-2 bg-gradient-to-r from-emerald-400 to-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md z-10">
                    <Trophy className="w-3 h-3" />
                    Closest
                  </div>
                )}

                {/* Hot badge (only show if not closest in proximity mode) */}
                {isHot && !isClosest && (
                  <div className="absolute -top-2 -right-2 bg-gradient-to-r from-sunset-400 to-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md z-10">
                    <Flame className="w-3 h-3" />
                    Hot
                  </div>
                )}

                {/* Glow effect on hover */}
                <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  style={{
                    background: isClosest
                      ? 'radial-gradient(circle at center, rgba(52, 211, 153, 0.15) 0%, transparent 70%)'
                      : isHot
                        ? 'radial-gradient(circle at center, rgba(251, 146, 60, 0.15) 0%, transparent 70%)'
                        : 'radial-gradient(circle at center, rgba(56, 189, 248, 0.15) 0%, transparent 70%)',
                  }}
                />

                <div className="relative" style={{ transform: 'translateZ(20px)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors shadow-sm ${
                      isClosest
                        ? 'bg-gradient-to-br from-emerald-400 to-emerald-600'
                        : isHot
                          ? 'bg-gradient-to-br from-sunset-400 to-sunset-600'
                          : 'bg-gradient-to-br from-mountain-500 to-mountain-700 group-hover:from-cyan-500 group-hover:to-cyan-600'
                    }`}>
                      <Mountain className="w-4 h-4 text-white" />
                    </div>
                    {resort.slug === 'breckenridge' && !useProximityMode && (
                      <Star className="w-4 h-4 text-sunset-500 fill-sunset-500" />
                    )}
                  </div>

                  <h3 className="font-semibold text-slate-800 text-sm leading-tight mb-1 group-hover:text-mountain-700 transition-colors">
                    {resort.name}
                  </h3>

                  <p className="text-xs text-gray-500 mb-2">
                    {resort.elevation.summit.toLocaleString()}&apos; summit
                  </p>

                  {/* Drive time badge when in proximity mode */}
                  {useProximityMode && driveTime > 0 ? (
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="flex items-center gap-1 text-mountain-600 font-medium">
                        <Car className="w-3 h-3" />
                        {formatDriveTime(driveTime)}
                      </span>
                    </div>
                  ) : (
                    /* Mini weather info when not in proximity mode */
                    <div className="flex items-center gap-2 text-xs">
                      <span className="flex items-center gap-1 text-powder-600">
                        <Snowflake className="w-3 h-3" />
                        {conditions.snow24h}&quot;
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500">{conditions.temp}°F</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowAllResorts(true)}
          className="w-full py-3 px-4 border-2 border-dashed border-powder-200 rounded-xl text-powder-600 font-medium hover:border-powder-400 hover:bg-powder-50 transition-all flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          More resorts
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Resort dropdown (when clicked "more resorts" or when a resort is selected)
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-4 bg-gradient-to-r from-white to-powder-50 border-2 border-powder-200 rounded-xl shadow-sm hover:border-powder-400 focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent transition-all min-h-[56px]"
      >
        {value ? (
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-sm ${
              isHotResort(value.slug)
                ? 'bg-gradient-to-br from-sunset-400 to-sunset-600'
                : 'bg-gradient-to-br from-mountain-500 to-mountain-700'
            }`}>
              <Mountain className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">{value.name}</span>
                {isHotResort(value.slug) && (
                  <span className="bg-sunset-100 text-sunset-600 text-xs font-medium px-1.5 py-0.5 rounded flex items-center gap-0.5">
                    <Flame className="w-3 h-3" />
                    Hot
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-500 block">{value.region}</span>
            </div>
          </div>
        ) : (
          <span className="text-gray-500 flex items-center gap-2">
            <Mountain className="w-5 h-5 text-powder-400" />
            Which mountain is calling?
          </span>
        )}
        <ChevronDown
          className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {value && (
        <button
          type="button"
          onClick={() => {
            onChange(null);
            setShowAllResorts(false);
          }}
          className="mt-2 text-sm text-powder-600 hover:text-powder-700 underline underline-offset-2"
        >
          Change resort
        </button>
      )}

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-xl max-h-80 overflow-hidden">
          <div className="p-3 border-b border-gray-100 bg-powder-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-powder-500" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search by name or region..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                role="combobox"
                aria-expanded={isOpen}
                aria-autocomplete="list"
                aria-haspopup="listbox"
                className="w-full pl-10 pr-4 py-3 text-sm border-2 border-powder-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="overflow-y-auto max-h-60" ref={listRef} role="listbox">
            {(() => {
              let flatIndex = 0;
              return Object.entries(groupedResorts).map(([region, regionResorts]) => (
                <div key={region}>
                  <div className="px-4 py-2 text-xs font-bold text-mountain-700 bg-mountain-50 uppercase tracking-wider flex items-center gap-2 sticky top-0">
                    <MapPin className="w-3 h-3" />
                    {region}
                  </div>
                  {regionResorts.map((resort) => {
                    const currentIndex = flatIndex++;
                    const isHighlighted = currentIndex === highlightedIndex;
                    const isSelected = value?.slug === resort.slug;
                    const isHot = isHotResort(resort.slug);
                    const conditions = getResortCondition(resort.slug);

                    return (
                      <button
                        key={resort.slug}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        data-index={currentIndex}
                        onClick={() => handleSelectResort(resort)}
                        onMouseEnter={() => setHighlightedIndex(currentIndex)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all ${
                          isHighlighted
                            ? 'bg-powder-100'
                            : isSelected
                              ? 'bg-powder-50'
                              : 'hover:bg-powder-50'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-sm ${
                            isHighlighted
                              ? 'bg-gradient-to-br from-cyan-400 to-cyan-600'
                              : isHot
                                ? 'bg-gradient-to-br from-sunset-400 to-sunset-600'
                                : 'bg-gradient-to-br from-powder-400 to-powder-600'
                          }`}
                        >
                          <Mountain className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-slate-800 truncate">{resort.name}</span>
                            {isHot && (
                              <Flame className="w-3 h-3 text-sunset-500 flex-shrink-0" />
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>
                              {resort.elevation.base.toLocaleString()}&apos; -{' '}
                              {resort.elevation.summit.toLocaleString()}&apos;
                            </span>
                            {conditions.snow24h > 0 && (
                              <>
                                <span className="text-gray-300">•</span>
                                <span className="text-powder-600 font-medium">
                                  {conditions.snow24h}&quot; new
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-2 h-2 rounded-full bg-sunset-500 flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ));
            })()}

            {filteredResorts.length === 0 && (
              <div className="px-4 py-8 text-center text-gray-500">
                No resorts found matching &quot;{searchQuery}&quot;
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
