'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, MapPin } from 'lucide-react';
import { Resort } from '@/types';
import { resorts } from '@/lib/resorts';

interface ResortSelectorProps {
  value: Resort | null;
  onChange: (resort: Resort | null) => void;
}

export default function ResortSelector({ value, onChange }: ResortSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  const filteredResorts = resorts.filter((resort) =>
    resort.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resort.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedResorts = filteredResorts.reduce((groups, resort) => {
    const region = resort.region;
    if (!groups[region]) {
      groups[region] = [];
    }
    groups[region].push(resort);
    return groups;
  }, {} as Record<string, Resort[]>);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:border-powder-400 focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent transition-colors"
      >
        <span className={value ? 'text-slate-800' : 'text-gray-400'}>
          {value ? value.name : 'Select a ski resort'}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-gray-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-hidden">
          <div className="p-2 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search resorts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="overflow-y-auto max-h-60">
            {Object.entries(groupedResorts).map(([region, regionResorts]) => (
              <div key={region}>
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 uppercase tracking-wider">
                  {region}
                </div>
                {regionResorts.map((resort) => (
                  <button
                    key={resort.slug}
                    type="button"
                    onClick={() => {
                      onChange(resort);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-powder-50 transition-colors ${
                      value?.slug === resort.slug ? 'bg-powder-100' : ''
                    }`}
                  >
                    <MapPin className="w-4 h-4 text-powder-500 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-800">
                        {resort.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {resort.elevation.base.toLocaleString()}&apos; -{' '}
                        {resort.elevation.summit.toLocaleString()}&apos;
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ))}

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
