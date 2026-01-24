'use client';

import { useState, useRef, useEffect } from 'react';
import { Mountain, ChevronDown, Search, MapPin, Sparkles, Star } from 'lucide-react';
import { Resort } from '@/types';
import { resorts } from '@/lib/resorts';

interface QuickResortPickerProps {
  value: Resort | null;
  onChange: (resort: Resort | null) => void;
}

// Popular resorts to show as quick picks
const POPULAR_RESORTS = ['breckenridge', 'vail', 'keystone', 'winter-park', 'copper-mountain', 'arapahoe-basin'];

const REGION_ICONS: Record<string, string> = {
  'I-70 Corridor': '/images/i70.svg',
  'Front Range': '/images/front-range.svg',
  'Central': '/images/central.svg',
  'Southwest': '/images/southwest.svg',
  'North': '/images/north.svg',
};

export default function QuickResortPicker({ value, onChange }: QuickResortPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllResorts, setShowAllResorts] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const popularResorts = resorts.filter((r) => POPULAR_RESORTS.includes(r.slug));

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

  // If no resort selected, show quick pick cards
  if (!value && !showAllResorts) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {popularResorts.map((resort) => (
            <button
              key={resort.slug}
              type="button"
              onClick={() => handleSelectResort(resort)}
              className="group relative bg-gradient-to-br from-white to-powder-50 border-2 border-powder-100 rounded-xl p-4 text-left transition-all hover:border-powder-400 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-powder-500"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-mountain-600 rounded-lg flex items-center justify-center group-hover:bg-sunset-500 transition-colors">
                  <Mountain className="w-4 h-4 text-white" />
                </div>
                {resort.slug === 'breckenridge' && (
                  <Star className="w-4 h-4 text-sunset-500 fill-sunset-500" />
                )}
              </div>
              <h3 className="font-semibold text-slate-800 text-sm leading-tight mb-1">
                {resort.name}
              </h3>
              <p className="text-xs text-gray-500">
                {resort.elevation.summit.toLocaleString()}&apos; summit
              </p>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAllResorts(true)}
          className="w-full py-3 px-4 border-2 border-dashed border-powder-200 rounded-xl text-powder-600 font-medium hover:border-powder-400 hover:bg-powder-50 transition-colors flex items-center justify-center gap-2"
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
            <div className="w-10 h-10 bg-mountain-600 rounded-lg flex items-center justify-center">
              <Mountain className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <span className="font-semibold text-slate-800">{value.name}</span>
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
          className="mt-2 text-sm text-powder-600 hover:text-powder-700 underline"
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
                  <div className="px-4 py-2 text-xs font-bold text-mountain-700 bg-mountain-50 uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-3 h-3" />
                    {region}
                  </div>
                  {regionResorts.map((resort) => {
                    const currentIndex = flatIndex++;
                    const isHighlighted = currentIndex === highlightedIndex;
                    const isSelected = value?.slug === resort.slug;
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
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            isHighlighted ? 'bg-sunset-500' : 'bg-powder-500'
                          }`}
                        >
                          <Mountain className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-800">{resort.name}</div>
                          <div className="text-xs text-gray-500">
                            {resort.elevation.base.toLocaleString()}&apos; -{' '}
                            {resort.elevation.summit.toLocaleString()}&apos;
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-2 h-2 rounded-full bg-sunset-500" />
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
