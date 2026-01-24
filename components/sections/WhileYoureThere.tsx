'use client';

import { PartyPopper, MapPin, Sparkles } from 'lucide-react';
import LocalEvents from '@/components/LocalEvents';
import QuickLinks from '@/components/QuickLinks';
import { LocalEvent, ResortTown } from '@/types';

interface WhileYoureThereProps {
  events: LocalEvent[];
  towns: ResortTown[];
  primaryTownName: string;
  tourismUrl?: string;
}

export default function WhileYoureThere({
  events,
  towns,
  primaryTownName,
  tourismUrl,
}: WhileYoureThereProps) {
  const hasQuickLinks = towns.some(t => t.quickLinks.length > 0);

  return (
    <section className="mb-10">
      {/* Section Header */}
      <div className="bg-white border-b border-gray-200 -mx-4 px-4 py-4 mb-6 rounded-t-xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 rounded-lg">
            <PartyPopper className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">While You&apos;re There</h2>
            <p className="text-sm text-slate-600">
              Events and things to do near {primaryTownName}
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Local Events */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Local Events
          </h3>
          <LocalEvents
            events={events}
            townName={primaryTownName}
            tourismUrl={tourismUrl}
          />
        </div>

        {/* Quick Links */}
        {hasQuickLinks && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-500" />
              Explore the Area
            </h3>
            <QuickLinks towns={towns} />

            {/* Tourism website link */}
            {tourismUrl && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <a
                  href={tourismUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-powder-600 hover:text-powder-700 flex items-center gap-1"
                >
                  Visit {primaryTownName} tourism website
                  <span className="text-xs">↗</span>
                </a>
              </div>
            )}
          </div>
        )}

        {/* If no quick links, make events full width */}
        {!hasQuickLinks && (
          <div className="bg-gray-50 rounded-xl p-6 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">
                Explore {primaryTownName} during your trip!
              </p>
              {tourismUrl && (
                <a
                  href={tourismUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm text-powder-600 hover:text-powder-700"
                >
                  Visit tourism website →
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
