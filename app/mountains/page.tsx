'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Mountain, ArrowLeft, Snowflake } from 'lucide-react';
import { extendedResorts } from '@/lib/resorts';
import { PassType, SnowConditions } from '@/types';
import {
  MountainsHero,
  ResortCard,
  ResortFilters,
  SnowComparison,
  SortOption,
} from '@/components/mountains';

export default function MountainsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPasses, setSelectedPasses] = useState<PassType[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [snowData, setSnowData] = useState<Record<string, SnowConditions>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Fetch snow data
  useEffect(() => {
    async function fetchSnowData() {
      try {
        const response = await fetch('/api/mountains/snow');
        if (response.ok) {
          const data = await response.json();
          setSnowData(data);
        }
      } catch (error) {
        console.error('Failed to fetch snow data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSnowData();
  }, []);

  // Filter and sort resorts
  const filteredResorts = useMemo(() => {
    let result = [...extendedResorts];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        r =>
          r.name.toLowerCase().includes(query) ||
          r.nickname?.toLowerCase().includes(query) ||
          r.region.toLowerCase().includes(query) ||
          r.description.toLowerCase().includes(query)
      );
    }

    // Pass filter
    if (selectedPasses.length > 0) {
      result = result.filter(r => selectedPasses.includes(r.passType));
    }

    // Region filter
    if (selectedRegions.length > 0) {
      result = result.filter(r => selectedRegions.includes(r.region));
    }

    // Sort
    switch (sortBy) {
      case 'snowfall':
        result.sort((a, b) => b.averageSnowfall - a.averageSnowfall);
        break;
      case 'vertical':
        result.sort((a, b) => b.vertical - a.vertical);
        break;
      case 'acres':
        result.sort((a, b) => b.acres - a.acres);
        break;
      case 'name':
      default:
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [searchQuery, selectedPasses, selectedRegions, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-powder-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="relative">
                <Mountain className="w-8 h-8 text-powder-600" />
                <Snowflake className="w-4 h-4 text-powder-400 absolute -top-1 -right-1" />
              </div>
              <span className="text-2xl font-bold text-slate-800">
                Powder<span className="text-powder-500">Path</span>
              </span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-powder-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Trip Planner</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero */}
        <MountainsHero resortCount={extendedResorts.length} />

        {/* Snow comparison chart */}
        {!isLoading && Object.keys(snowData).length > 0 && (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 p-6 mb-8">
            <SnowComparison resorts={extendedResorts} snowData={snowData} />
          </div>
        )}

        {/* Filters */}
        <div className="mb-6">
          <ResortFilters
            searchQuery={searchQuery}
            selectedPasses={selectedPasses}
            selectedRegions={selectedRegions}
            sortBy={sortBy}
            onSearchChange={setSearchQuery}
            onPassFilterChange={setSelectedPasses}
            onRegionFilterChange={setSelectedRegions}
            onSortChange={setSortBy}
          />
        </div>

        {/* Results count */}
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Showing <span className="font-semibold">{filteredResorts.length}</span>{' '}
            {filteredResorts.length === 1 ? 'resort' : 'resorts'}
            {searchQuery || selectedPasses.length > 0 || selectedRegions.length > 0
              ? ' matching your filters'
              : ''}
          </p>
        </div>

        {/* Resort grid */}
        {filteredResorts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResorts.map(resort => (
              <ResortCard
                key={resort.slug}
                resort={resort}
                snowConditions={snowData[resort.slug]}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white/50 rounded-2xl">
            <Mountain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No resorts found</h3>
            <p className="text-gray-500">Try adjusting your filters or search query</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-8 text-center text-sm text-gray-500">
        <p>
          Data from National Weather Service, NRCS SNOTEL, and resort websites.
          <br />
          Always verify conditions before traveling.
        </p>
      </footer>
    </div>
  );
}
