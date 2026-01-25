import { NextRequest, NextResponse } from 'next/server';
import { DriveConditions, SnowConditions, ResortStatus, RouteComparison } from '@/types';
import {
  getComprehensiveConditions,
  getRouteComparison,
  fetchCDOTCameras,
  fetchCDOTRoadConditions,
  hasValidApiKey,
} from '@/lib/cdot';
import { getSnotelDataForResort } from '@/lib/snotel';

// Generate fallback snow conditions when SNOTEL data is unavailable
function generateFallbackSnowConditions(): SnowConditions {
  return {
    snowfall24h: Math.floor(Math.random() * 12),
    snowfall48h: Math.floor(Math.random() * 18),
    snowfall7d: Math.floor(Math.random() * 36),
    baseDepth: 40 + Math.floor(Math.random() * 40),
    snowInForecast: Math.floor(Math.random() * 15),
    lastUpdated: new Date().toISOString(),
    dataSource: 'mock',
  };
}

// Fetch real snow conditions from SNOTEL
async function getSnowConditions(resortSlug?: string): Promise<SnowConditions> {
  if (!resortSlug) {
    return generateFallbackSnowConditions();
  }

  try {
    const snotelData = await getSnotelDataForResort(resortSlug);

    if (snotelData) {
      return {
        snowfall24h: snotelData.snowfall24h,
        snowfall48h: snotelData.snowfall48h,
        snowfall7d: snotelData.snowfall7d,
        baseDepth: snotelData.baseDepth,
        snowInForecast: 0, // SNOTEL doesn't provide forecasts
        lastUpdated: snotelData.lastUpdated,
        dataSource: 'snotel',
        stationName: snotelData.stationName,
      };
    }
  } catch (error) {
    console.error('SNOTEL fetch error:', error);
  }

  return generateFallbackSnowConditions();
}

// Generate resort status (still mock until we integrate resort APIs)
function generateResortStatus(): ResortStatus {
  const liftsTotal = 15 + Math.floor(Math.random() * 20);
  const runsTotal = 100 + Math.floor(Math.random() * 100);

  return {
    liftsOpen: Math.floor(liftsTotal * (0.7 + Math.random() * 0.3)),
    liftsTotal,
    runsOpen: Math.floor(runsTotal * (0.6 + Math.random() * 0.4)),
    runsTotal,
    terrainParks: Math.floor(Math.random() * 5) + 1,
    lastUpdated: new Date().toISOString(),
  };
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const startLat = parseFloat(searchParams.get('startLat') || '0');
  const startLng = parseFloat(searchParams.get('startLng') || '0');
  const endLat = parseFloat(searchParams.get('endLat') || '0');
  const endLng = parseFloat(searchParams.get('endLng') || '0');
  const resortSlug = searchParams.get('resort') || undefined;
  const includeAlternatives = searchParams.get('includeAlternatives') === 'true';

  console.log('[Conditions API] Request received:', {
    startLat,
    startLng,
    endLat,
    endLng,
    resortSlug,
    includeAlternatives,
  });

  if (!startLat || !startLng || !endLat || !endLng) {
    return NextResponse.json(
      { error: 'Missing coordinate parameters' },
      { status: 400 }
    );
  }

  try {
    // Get CDOT road conditions
    const cdotConditions = await getComprehensiveConditions(
      startLat,
      startLng,
      endLat,
      endLng,
      resortSlug
    );

    // Determine route highways for filtering
    const routeHighways = cdotConditions.route?.highways || [];

    // Fetch cameras and road conditions from authenticated API (if key available)
    const [apiCameras, apiRoadConditions] = await Promise.all([
      fetchCDOTCameras(routeHighways),
      fetchCDOTRoadConditions(routeHighways),
    ]);

    console.log('[Conditions API] API data fetched:', {
      hasApiKey: hasValidApiKey(),
      camerasCount: apiCameras.length,
      roadConditionsCount: apiRoadConditions.length,
    });

    // Calculate approximate distance using Haversine formula
    const R = 3959; // Earth's radius in miles
    const dLat = ((endLat - startLat) * Math.PI) / 180;
    const dLng = ((endLng - startLng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((startLat * Math.PI) / 180) *
        Math.cos((endLat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    // Use route-based duration if available, otherwise estimate
    const duration = cdotConditions.route?.estimatedDuration || Math.round((distance / 45) * 60);

    // Generate waypoints (simplified straight line for now - routing API provides better ones)
    const numPoints = 10;
    const waypoints: [number, number][] = [];
    for (let i = 0; i <= numPoints; i++) {
      const fraction = i / numPoints;
      waypoints.push([
        startLat + (endLat - startLat) * fraction,
        startLng + (endLng - startLng) * fraction,
      ]);
    }

    // Use API cameras if available, otherwise fall back to pass-based cameras
    const cameras = apiCameras.length > 0 ? apiCameras : cdotConditions.cameras;

    const driveConditions: DriveConditions = {
      distance: Math.round(distance * 10) / 10,
      duration,
      routeStatus: cdotConditions.routeStatus,
      chainLaw: cdotConditions.chainLaw,
      incidents: cdotConditions.incidents.length > 0
        ? cdotConditions.incidents
        : [
            // Fallback example if no real incidents
            {
              id: 'info-1',
              type: 'construction',
              description: 'Check cotrip.org for current conditions',
              location: 'Statewide',
              severity: 'low',
            },
          ],
      trafficCameras: cameras,
      alternativeRoutes: cdotConditions.alternatives,
      waypoints,
    };

    const snowConditions = await getSnowConditions(resortSlug);
    const resortStatus = generateResortStatus();

    // Get route comparison if requested
    let routeComparison: RouteComparison | null = null;
    if (includeAlternatives && resortSlug) {
      routeComparison = await getRouteComparison(
        startLat,
        startLng,
        endLat,
        endLng,
        resortSlug
      );
    }

    return NextResponse.json({
      drive: driveConditions,
      snow: snowConditions,
      resort: resortStatus,
      roadConditions: apiRoadConditions,
      meta: {
        dataSource: cdotConditions.dataSource,
        routeName: cdotConditions.route?.name,
        passesOnRoute: cdotConditions.passes?.map(p => p.name) || [],
        hasApiKey: hasValidApiKey(),
        camerasSource: apiCameras.length > 0 ? 'cdot-api' : 'fallback',
      },
      ...(routeComparison && { routeComparison }),
    });
  } catch (error) {
    console.error('Conditions API error:', error);

    // Return fallback data on error
    const fallbackDrive: DriveConditions = {
      distance: 100,
      duration: 120,
      routeStatus: 'caution',
      chainLaw: false,
      incidents: [
        {
          id: 'error-1',
          type: 'weather',
          description: 'Unable to fetch current conditions - check cotrip.org',
          location: 'Statewide',
          severity: 'medium',
        },
      ],
      trafficCameras: [],
      alternativeRoutes: [],
      waypoints: [[startLat, startLng], [endLat, endLng]],
    };

    return NextResponse.json({
      drive: fallbackDrive,
      snow: generateFallbackSnowConditions(),
      resort: generateResortStatus(),
      meta: {
        dataSource: 'error',
        error: 'Failed to fetch CDOT data',
      },
    });
  }
}
