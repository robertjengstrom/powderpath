'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Mountain, Snowflake, ArrowLeft, Loader2 } from 'lucide-react';
import { ExtendedResort, SnowConditions, PassType } from '@/types';
import {
  ResortHeader,
  ConditionsCard,
  ResortTabs,
  NearbyResorts,
} from '@/components/mountains';

interface NearbyResort {
  slug: string;
  name: string;
  nickname?: string;
  passType: PassType;
  distance: number;
  vertical: number;
  averageSnowfall: number;
}

interface ResortData {
  resort: ExtendedResort;
  snowConditions: SnowConditions | null;
  nearbyResorts: NearbyResort[];
}

export default function ResortDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [data, setData] = useState<ResortData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchResortData() {
      if (!slug) return;

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/mountains/${slug}`);
        if (!response.ok) {
          if (response.status === 404) {
            setError('Resort not found');
          } else {
            setError('Failed to load resort data');
          }
          return;
        }
        const resortData = await response.json();
        setData(resortData);
      } catch (err) {
        setError('Failed to load resort data');
        console.error('Error fetching resort:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchResortData();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-powder-50 to-white">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-powder-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading resort...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-powder-50 to-white">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="text-center">
            <Mountain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-700 mb-2">
              {error || 'Resort not found'}
            </h1>
            <p className="text-gray-500 mb-6">
              We couldn&apos;t find the resort you&apos;re looking for.
            </p>
            <Link
              href="/mountains"
              className="inline-flex items-center gap-2 px-4 py-2 bg-powder-500 text-white rounded-lg hover:bg-powder-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to All Mountains
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { resort, snowConditions, nearbyResorts } = data;

  return (
    <div className="min-h-screen bg-gradient-to-b from-powder-50 to-white">
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Back link */}
        <Link
          href="/mountains"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-powder-600 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          All Mountains
        </Link>

        {/* Resort header */}
        <ResortHeader resort={resort} />

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Conditions */}
            <ConditionsCard conditions={snowConditions} />

            {/* Tabbed content */}
            <ResortTabs resort={resort} />
          </div>

          {/* Right column - sidebar */}
          <div className="space-y-6">
            {/* Nearby resorts */}
            <NearbyResorts
              resorts={nearbyResorts}
              currentResortName={resort.nickname || resort.name}
            />

            {/* Plan a trip CTA */}
            <div className="bg-gradient-to-br from-mountain-500 to-cyan-600 rounded-2xl p-6 text-white">
              <h3 className="text-lg font-bold mb-2">Plan Your Trip</h3>
              <p className="text-white/80 text-sm mb-4">
                Get real-time road conditions, weather forecasts, and driving directions
                to {resort.nickname || resort.name}.
              </p>
              <Link
                href={`/?resort=${resort.slug}`}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white text-mountain-700 rounded-lg font-medium hover:bg-white/90 transition-colors"
              >
                Start Planning
              </Link>
            </div>

            {/* Quick stats card */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 p-6">
              <h3 className="font-bold text-slate-800 mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Base Elevation</span>
                  <span className="font-medium text-slate-800">
                    {resort.elevation.base.toLocaleString()}&apos;
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Summit Elevation</span>
                  <span className="font-medium text-slate-800">
                    {resort.elevation.summit.toLocaleString()}&apos;
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Vertical Drop</span>
                  <span className="font-medium text-slate-800">
                    {resort.vertical.toLocaleString()}&apos;
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Annual Snow</span>
                  <span className="font-medium text-slate-800">
                    {resort.averageSnowfall}&quot;
                  </span>
                </div>
                {resort.longestRun && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Longest Run</span>
                    <span className="font-medium text-slate-800 text-right">
                      {resort.longestRun}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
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

function Header() {
  return (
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
            href="/mountains"
            className="text-sm text-gray-600 hover:text-powder-600 transition-colors"
          >
            Explore Mountains
          </Link>
        </div>
      </div>
    </header>
  );
}
