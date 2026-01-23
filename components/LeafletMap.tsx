'use client';

import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import { LatLngBoundsExpression, LatLngExpression, Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Next.js
const startIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const endIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface LeafletMapProps {
  waypoints: [number, number][];
  startLabel?: string;
  endLabel?: string;
}

export default function LeafletMap({ waypoints, startLabel, endLabel }: LeafletMapProps) {
  if (!waypoints || waypoints.length === 0) {
    return (
      <div className="h-full bg-gray-100 flex items-center justify-center text-gray-400">
        No route data available
      </div>
    );
  }

  const positions: LatLngExpression[] = waypoints.map(([lat, lng]) => [lat, lng]);
  const startPoint = positions[0];
  const endPoint = positions[positions.length - 1];

  // Calculate bounds to fit all points
  const boundsData = waypoints.reduce<[[number, number], [number, number]]>(
    (acc, [lat, lng]) => {
      return [
        [Math.min(acc[0][0], lat), Math.min(acc[0][1], lng)],
        [Math.max(acc[1][0], lat), Math.max(acc[1][1], lng)],
      ];
    },
    [
      [waypoints[0][0], waypoints[0][1]],
      [waypoints[0][0], waypoints[0][1]],
    ]
  );
  const bounds: LatLngBoundsExpression = boundsData;

  return (
    <MapContainer
      bounds={bounds}
      boundsOptions={{ padding: [20, 20] }}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline
        positions={positions}
        pathOptions={{ color: '#0ea5e9', weight: 4 }}
      />
      <Marker position={startPoint} icon={startIcon}>
        <Popup>{startLabel || 'Start'}</Popup>
      </Marker>
      <Marker position={endPoint} icon={endIcon}>
        <Popup>{endLabel || 'Destination'}</Popup>
      </Marker>
    </MapContainer>
  );
}
