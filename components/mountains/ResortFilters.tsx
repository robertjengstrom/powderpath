'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import { PassType } from '@/types';
import { getPassLabel, getPassStyle, regionOrder } from '@/lib/passTypes';

export type SortOption = 'name' | 'snowfall' | 'vertical' | 'acres';

interface ResortFiltersProps {
  onSearchChange: (query: string) => void;
  onPassFilterChange: (passes: PassType[]) => void;
  onRegionFilterChange: (regions: string[]) => void;
  onSortChange: (sort: SortOption) => void;
  searchQuery: string;
  selectedPasses: PassType[];
  selectedRegions: string[];
  sortBy: SortOption;
}

export default function ResortFilters({
  onSearchChange,
  onPassFilterChange,
  onRegionFilterChange,
  onSortChange,
  searchQuery,
  selectedPasses,
  selectedRegions,
  sortBy,
}: ResortFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);

  const passTypes: PassType[] = ['epic', 'ikon', 'independent'];
  const regions = regionOrder;

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'name', label: 'Name' },
    { value: 'snowfall', label: 'Avg Snowfall' },
    { value: 'vertical', label: 'Vertical' },
    { value: 'acres', label: 'Acreage' },
  ];

  const togglePass = (pass: PassType) => {
    if (selectedPasses.includes(pass)) {
      onPassFilterChange(selectedPasses.filter(p => p !== pass));
    } else {
      onPassFilterChange([...selectedPasses, pass]);
    }
  };

  const toggleRegion = (region: string) => {
    if (selectedRegions.includes(region)) {
      onRegionFilterChange(selectedRegions.filter(r => r !== region));
    } else {
      onRegionFilterChange([...selectedRegions, region]);
    }
  };

  const clearFilters = () => {
    onSearchChange('');
    onPassFilterChange([]);
    onRegionFilterChange([]);
    onSortChange('name');
  };

  const hasActiveFilters = searchQuery || selectedPasses.length > 0 || selectedRegions.length > 0;

  return (
    <div className="space-y-4">
      {/* Search and filter toggle */}
      <div className="flex gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search resorts..."
            className="w-full pl-10 pr-4 py-3 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter toggle button */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-colors ${
            showFilters || hasActiveFilters
              ? 'bg-powder-50 border-powder-200 text-powder-700'
              : 'bg-white/90 border-gray-200 text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Filter className="w-5 h-5" />
          <span className="hidden sm:inline">Filters</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 bg-powder-500 rounded-full" />
          )}
        </button>

        {/* Sort dropdown */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="appearance-none pl-4 pr-10 py-3 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-powder-500 text-gray-700"
          >
            {sortOptions.map(opt => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-white/90 backdrop-blur-sm rounded-xl border border-gray-200 p-4 space-y-4">
          {/* Pass type filters */}
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-2">Pass Type</h4>
            <div className="flex flex-wrap gap-2">
              {passTypes.map(pass => {
                const style = getPassStyle(pass);
                const isSelected = selectedPasses.includes(pass);
                return (
                  <button
                    key={pass}
                    onClick={() => togglePass(pass)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      isSelected
                        ? `${style.bg} ${style.text} border ${style.border}`
                        : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
                    }`}
                  >
                    {getPassLabel(pass)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Region filters */}
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-2">Region</h4>
            <div className="flex flex-wrap gap-2">
              {regions.map(region => {
                const isSelected = selectedRegions.includes(region);
                return (
                  <button
                    key={region}
                    onClick={() => toggleRegion(region)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      isSelected
                        ? 'bg-mountain-100 text-mountain-700 border border-mountain-200'
                        : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
                    }`}
                  >
                    {region}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-powder-600 hover:text-powder-700 font-medium"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
