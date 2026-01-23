import { NextRequest, NextResponse } from 'next/server';

interface RouteResponse {
  distance: number;
  duration: number;
  waypoints: [number, number][];
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const startLat = searchParams.get('startLat');
  const startLng = searchParams.get('startLng');
  const endLat = searchParams.get('endLat');
  const endLng = searchParams.get('endLng');

  if (!startLat || !startLng || !endLat || !endLng) {
    return NextResponse.json(
      { error: 'Missing coordinate parameters' },
      { status: 400 }
    );
  }

  try {
    // Try OSRM (free, no API key required)
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;

    const response = await fetch(osrmUrl);

    if (!response.ok) {
      throw new Error('OSRM routing failed');
    }

    const data = await response.json();

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error('No route found');
    }

    const route = data.routes[0];
    const coordinates = route.geometry.coordinates;

    // Convert from [lng, lat] to [lat, lng] format
    const waypoints: [number, number][] = coordinates.map(
      (coord: [number, number]) => [coord[1], coord[0]]
    );

    const result: RouteResponse = {
      distance: Math.round((route.distance / 1609.34) * 10) / 10, // Convert meters to miles
      duration: Math.round(route.duration / 60), // Convert seconds to minutes
      waypoints,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Routing error:', error);

    // Fallback to simple straight-line calculation
    const start = { lat: parseFloat(startLat), lng: parseFloat(startLng) };
    const end = { lat: parseFloat(endLat), lng: parseFloat(endLng) };

    // Haversine distance
    const R = 3959;
    const dLat = ((end.lat - start.lat) * Math.PI) / 180;
    const dLng = ((end.lng - start.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((start.lat * Math.PI) / 180) *
        Math.cos((end.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    // Generate simple waypoints
    const numPoints = 20;
    const waypoints: [number, number][] = [];
    for (let i = 0; i <= numPoints; i++) {
      const fraction = i / numPoints;
      waypoints.push([
        start.lat + (end.lat - start.lat) * fraction,
        start.lng + (end.lng - start.lng) * fraction,
      ]);
    }

    return NextResponse.json({
      distance: Math.round(distance * 10) / 10,
      duration: Math.round((distance / 45) * 60), // Assume 45 mph average
      waypoints,
    });
  }
}
