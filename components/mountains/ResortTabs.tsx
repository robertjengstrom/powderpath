'use client';

import { useState } from 'react';
import { ExtendedResort } from '@/types';
import {
  Mountain,
  Map,
  GraduationCap,
  Users,
  Star,
  ExternalLink,
} from 'lucide-react';
import TerrainBreakdown from './TerrainBreakdown';

interface ResortTabsProps {
  resort: ExtendedResort;
}

type TabId = 'overview' | 'terrain' | 'learning';

export default function ResortTabs({ resort }: ResortTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const tabs = [
    { id: 'overview' as TabId, label: 'Overview', icon: Star },
    { id: 'terrain' as TabId, label: 'Terrain', icon: Mountain },
    { id: 'learning' as TabId, label: 'Learning', icon: GraduationCap },
  ];

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 overflow-hidden">
      {/* Tab headers */}
      <div className="flex border-b border-gray-100">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-powder-700 border-b-2 border-powder-500 bg-powder-50/50'
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-6">
        {activeTab === 'overview' && <OverviewTab resort={resort} />}
        {activeTab === 'terrain' && <TerrainTab resort={resort} />}
        {activeTab === 'learning' && <LearningTab resort={resort} />}
      </div>
    </div>
  );
}

function OverviewTab({ resort }: { resort: ExtendedResort }) {
  return (
    <div className="space-y-6">
      {/* Known for */}
      <div>
        <h4 className="font-semibold text-slate-800 mb-2">Known For</h4>
        <p className="text-gray-600">{resort.knownFor}</p>
      </div>

      {/* Features */}
      <div>
        <h4 className="font-semibold text-slate-800 mb-3">Features</h4>
        <div className="flex flex-wrap gap-2">
          {resort.features.map((feature) => (
            <span
              key={feature}
              className="px-3 py-1.5 bg-powder-50 text-powder-700 rounded-full text-sm"
            >
              {feature}
            </span>
          ))}
        </div>
      </div>

      {/* Best for */}
      <div>
        <h4 className="font-semibold text-slate-800 mb-3">Best For</h4>
        <div className="flex flex-wrap gap-2">
          {resort.bestFor.map((item) => (
            <span
              key={item}
              className="px-3 py-1.5 bg-mountain-50 text-mountain-700 rounded-full text-sm"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Quick links */}
      <div>
        <h4 className="font-semibold text-slate-800 mb-3">Quick Links</h4>
        <div className="flex flex-wrap gap-3">
          {resort.liftTicketUrl && (
            <a
              href={resort.liftTicketUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-powder-600 hover:text-powder-800"
            >
              Lift Tickets <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {resort.webcamUrl && (
            <a
              href={resort.webcamUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-powder-600 hover:text-powder-800"
            >
              Webcams <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {resort.trailMapUrl && (
            <a
              href={resort.trailMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-powder-600 hover:text-powder-800"
            >
              Trail Map <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function TerrainTab({ resort }: { resort: ExtendedResort }) {
  return (
    <div className="space-y-6">
      {/* Terrain breakdown */}
      {resort.terrain && (
        <div>
          <h4 className="font-semibold text-slate-800 mb-3">Terrain Breakdown</h4>
          <TerrainBreakdown
            terrain={resort.terrain}
            size="lg"
            showLabels={true}
            showPercentages={true}
          />
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{resort.runs}</p>
          <p className="text-sm text-gray-600">Total Runs</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{resort.lifts}</p>
          <p className="text-sm text-gray-600">Lifts</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{resort.acres.toLocaleString()}</p>
          <p className="text-sm text-gray-600">Skiable Acres</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{resort.vertical.toLocaleString()}&apos;</p>
          <p className="text-sm text-gray-600">Vertical</p>
        </div>
      </div>

      {/* Longest run */}
      {resort.longestRun && (
        <div>
          <h4 className="font-semibold text-slate-800 mb-2">Longest Run</h4>
          <p className="text-gray-600">{resort.longestRun}</p>
        </div>
      )}

      {/* Trail map link */}
      {resort.trailMapUrl && (
        <a
          href={resort.trailMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-3 bg-mountain-50 text-mountain-700 rounded-xl hover:bg-mountain-100 transition-colors"
        >
          <Map className="w-5 h-5" />
          <span className="font-medium">View Official Trail Map</span>
          <ExternalLink className="w-4 h-4 ml-auto" />
        </a>
      )}
    </div>
  );
}

function LearningTab({ resort }: { resort: ExtendedResort }) {
  const terrain = resort.terrain;

  return (
    <div className="space-y-6">
      {/* Beginner area */}
      {terrain?.beginnerArea && (
        <div>
          <h4 className="font-semibold text-slate-800 mb-2">Beginner Area</h4>
          <p className="text-gray-600">{terrain.beginnerArea}</p>
        </div>
      )}

      {/* Family amenities */}
      {terrain?.familyAmenities && terrain.familyAmenities.length > 0 && (
        <div>
          <h4 className="font-semibold text-slate-800 mb-3">Family Amenities</h4>
          <ul className="space-y-2">
            {terrain.familyAmenities.map((amenity) => (
              <li key={amenity} className="flex items-center gap-2 text-gray-600">
                <Users className="w-4 h-4 text-powder-500" />
                {amenity}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Green terrain percentage */}
      {terrain && (
        <div className="bg-green-50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
              <Mountain className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-700">{terrain.green}%</p>
              <p className="text-sm text-green-600">Beginner Terrain</p>
            </div>
          </div>
        </div>
      )}

      {/* Ski school link */}
      {terrain?.skiSchoolUrl && (
        <a
          href={terrain.skiSchoolUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-3 bg-powder-50 text-powder-700 rounded-xl hover:bg-powder-100 transition-colors"
        >
          <GraduationCap className="w-5 h-5" />
          <span className="font-medium">Book Ski School / Lessons</span>
          <ExternalLink className="w-4 h-4 ml-auto" />
        </a>
      )}
    </div>
  );
}
