'use client';

import { useEffect, useState } from 'react';
import { Map } from 'lucide-react';

interface RouteMapProps {
  waypoints: [number, number][];
  startLabel?: string;
  endLabel?: string;
}

export default function RouteMap({ waypoints, startLabel, endLabel }: RouteMapProps) {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [MapComponent, setMapComponent] = useState<React.ComponentType<{
    waypoints: [number, number][];
    startLabel?: string;
    endLabel?: string;
  }> | null>(null);

  useEffect(() => {
    // Dynamically import Leaflet components on client side only
    import('./LeafletMap').then((module) => {
      setMapComponent(() => module.default);
      setMapLoaded(true);
    });
  }, []);

  if (!mapLoaded || !MapComponent) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Map className="w-5 h-5 text-powder-500" />
          Route Map
        </h2>
        <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
          Loading map...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Map className="w-5 h-5 text-powder-500" />
        Route Map
      </h2>
      <div className="h-64 rounded-lg overflow-hidden">
        <MapComponent
          waypoints={waypoints}
          startLabel={startLabel}
          endLabel={endLabel}
        />
      </div>
    </div>
  );
}
