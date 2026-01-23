// CDOT COtrip API integration
//
// Public endpoints available:
// - ArcGIS Feature Services at maps.codot.gov (limited public access)
// - Camera images at i.cotrip.org
//
// For full API access, register at: https://manage-api.cotrip.org/
// Documentation: https://www.cotrip.org/help/section/for-developers.html

import { Incident, TrafficCamera, AlternativeRoute } from '@/types';
import {
  MountainPass,
  SkiRoute,
  determineApplicableRoutes,
  getPassesForRoute,
  getCameraUrlsForPasses,
  mountainPasses,
} from './routes';

const CDOT_ARCGIS_BASE = 'https://maps.codot.gov/server/rest/services/Hosted';

// Types for CDOT API responses
interface CDOTAlert {
  alertid: string;
  type: string;
  typeid: string;
  title: string;
  headline: string;
  description: string;
  locationdescription: string;
  impact: string;
  roadname: string;
  direction: string;
  startlatitude: number;
  startlongitude: number;
  endlocationlatitude: number;
  endlocationlongitude: number;
  startmilemarker: string;
  endmilemarker: string;
  lastupdateddate: number;
  roadwayclosure: string;
}

interface CDOTWeatherStation {
  ws_commonname: string;
  ws_roadname: string;
  ws_latitude: number;
  ws_longitude: number;
  ws_essairtemp: number;
  ws_essvisibilitytext: string;
  surfacesensor_rwissurfacestatus: string;
  ws_rwisprecipstatus: string;
  ws_essavgwindspeed: number;
}

// Fetch alerts from CDOT ArcGIS
export async function fetchCDOTAlerts(): Promise<CDOTAlert[]> {
  try {
    const response = await fetch(
      `${CDOT_ARCGIS_BASE}/CoTrip_Alerts_Points_(Live)_Public_View/FeatureServer/0/query?` +
      new URLSearchParams({
        where: '1=1',
        outFields: '*',
        f: 'json',
        resultRecordCount: '100',
      }),
      {
        headers: {
          'User-Agent': 'PowderPath/1.0',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch CDOT alerts');
    }

    const data = await response.json();
    return data.features?.map((f: { attributes: CDOTAlert }) => f.attributes) || [];
  } catch (error) {
    console.error('CDOT Alerts fetch error:', error);
    return [];
  }
}

// Fetch weather stations data
export async function fetchCDOTWeatherStations(): Promise<CDOTWeatherStation[]> {
  try {
    const response = await fetch(
      `${CDOT_ARCGIS_BASE}/CoTrip_Weather_Stations_(Live)_Public_View/FeatureServer/0/query?` +
      new URLSearchParams({
        where: '1=1',
        outFields: '*',
        f: 'json',
        resultRecordCount: '500',
      }),
      {
        headers: {
          'User-Agent': 'PowderPath/1.0',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch CDOT weather stations');
    }

    const data = await response.json();
    return data.features?.map((f: { attributes: CDOTWeatherStation }) => f.attributes) || [];
  } catch (error) {
    console.error('CDOT Weather Stations fetch error:', error);
    return [];
  }
}

// Convert CDOT alert to our Incident type
function alertToIncident(alert: CDOTAlert): Incident {
  let type: 'closure' | 'accident' | 'construction' | 'weather' = 'construction';
  let severity: 'low' | 'medium' | 'high' = 'medium';

  const typeLower = (alert.type || '').toLowerCase();
  const titleLower = (alert.title || '').toLowerCase();

  if (typeLower.includes('closure') || alert.roadwayclosure === 'Yes') {
    type = 'closure';
    severity = 'high';
  } else if (typeLower.includes('accident') || typeLower.includes('crash') || typeLower.includes('incident')) {
    type = 'accident';
    severity = 'high';
  } else if (typeLower.includes('weather') || typeLower.includes('winter') || titleLower.includes('chain')) {
    type = 'weather';
    severity = 'medium';
  } else if (typeLower.includes('construction') || typeLower.includes('maintenance')) {
    type = 'construction';
    severity = 'low';
  }

  return {
    id: alert.alertid,
    type,
    description: alert.headline || alert.title || 'Road alert',
    location: alert.locationdescription || `${alert.roadname} ${alert.direction || ''}`.trim(),
    severity,
  };
}

// Determine road status based on conditions
export function determineRoadStatus(
  alerts: CDOTAlert[],
  weatherStations: CDOTWeatherStation[],
  routeHighways: string[]
): 'clear' | 'caution' | 'hazardous' {
  // Check for closures on route highways
  const routeAlerts = alerts.filter(alert =>
    routeHighways.some(hwy =>
      (alert.roadname || '').toUpperCase().includes(hwy.replace('-', ''))
    )
  );

  const hasClosures = routeAlerts.some(a => a.roadwayclosure === 'Yes');
  if (hasClosures) return 'hazardous';

  const hasAccidents = routeAlerts.some(a =>
    (a.type || '').toLowerCase().includes('accident') ||
    (a.type || '').toLowerCase().includes('crash')
  );
  if (hasAccidents) return 'hazardous';

  // Check weather station conditions
  const routeStations = weatherStations.filter(ws =>
    routeHighways.some(hwy =>
      (ws.ws_roadname || '').toUpperCase().includes(hwy.replace('-', ''))
    )
  );

  const hasPoorVisibility = routeStations.some(ws =>
    ws.ws_essvisibilitytext?.toLowerCase() === 'other' ||
    ws.ws_essvisibilitytext?.toLowerCase() === 'poor'
  );

  const hasPrecipitation = routeStations.some(ws =>
    ws.ws_rwisprecipstatus &&
    ws.ws_rwisprecipstatus.toLowerCase() !== 'none' &&
    ws.ws_rwisprecipstatus.toLowerCase() !== 'other'
  );

  const hasWetOrIcySurface = routeStations.some(ws =>
    ws.surfacesensor_rwissurfacestatus &&
    !['dry', 'damp'].includes(ws.surfacesensor_rwissurfacestatus.toLowerCase())
  );

  if (hasWetOrIcySurface || hasPoorVisibility) return 'caution';
  if (hasPrecipitation) return 'caution';

  // Check for construction/maintenance (lower severity)
  if (routeAlerts.length > 0) return 'caution';

  return 'clear';
}

// Check for chain law on route
export function checkChainLaw(alerts: CDOTAlert[], routeHighways: string[]): boolean {
  return alerts.some(alert => {
    const isOnRoute = routeHighways.some(hwy =>
      (alert.roadname || '').toUpperCase().includes(hwy.replace('-', ''))
    );
    const isChainLaw =
      (alert.title || '').toLowerCase().includes('chain') ||
      (alert.headline || '').toLowerCase().includes('chain') ||
      (alert.title || '').toLowerCase().includes('traction') ||
      (alert.headline || '').toLowerCase().includes('traction');

    return isOnRoute && isChainLaw;
  });
}

// Get traffic cameras for a route
export function getRouteCameras(
  passes: MountainPass[]
): TrafficCamera[] {
  const cameraUrls = getCameraUrlsForPasses(passes);

  return cameraUrls.map((camera, index) => ({
    id: `cam-${index}`,
    name: camera.name,
    location: camera.location,
    imageUrl: camera.url,
    lastUpdated: new Date().toISOString(),
  }));
}

// Get incidents for a route
export function getRouteIncidents(
  alerts: CDOTAlert[],
  routeHighways: string[]
): Incident[] {
  const routeAlerts = alerts.filter(alert =>
    routeHighways.some(hwy =>
      (alert.roadname || '').toUpperCase().includes(hwy.replace('-', ''))
    )
  );

  return routeAlerts.map(alertToIncident);
}

// Generate alternative routes
export function getAlternativeRoutes(
  primaryRoute: SkiRoute,
  routeStatus: 'clear' | 'caution' | 'hazardous'
): AlternativeRoute[] {
  const alternatives: AlternativeRoute[] = [];

  // Suggest alternatives based on primary route
  if (primaryRoute.highways.includes('CO-9') && primaryRoute.passes.includes('hoosier')) {
    // If going via Hoosier, suggest I-70
    alternatives.push({
      name: 'I-70 via Eisenhower Tunnel',
      distance: primaryRoute.estimatedDuration * 1.2, // Approximate
      duration: Math.round(primaryRoute.estimatedDuration * 1.15),
      status: 'clear', // Would need real data
    });
  }

  if (primaryRoute.highways.includes('I-70')) {
    // If going via I-70, suggest US-6 Loveland Pass (if tunnel closed)
    alternatives.push({
      name: 'US-6 via Loveland Pass',
      distance: primaryRoute.estimatedDuration * 0.9,
      duration: Math.round(primaryRoute.estimatedDuration * 1.3), // Slower due to pass
      status: routeStatus === 'hazardous' ? 'caution' : 'clear',
    });
  }

  if (primaryRoute.highways.includes('US-40')) {
    // If going via Berthoud, suggest I-70
    alternatives.push({
      name: 'I-70 via Eisenhower Tunnel',
      distance: primaryRoute.estimatedDuration * 1.3,
      duration: Math.round(primaryRoute.estimatedDuration * 1.1),
      status: 'clear',
    });
  }

  return alternatives;
}

// Main function to get comprehensive road conditions
export async function getComprehensiveConditions(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  resortSlug?: string
) {
  // Fetch CDOT data
  const [alerts, weatherStations] = await Promise.all([
    fetchCDOTAlerts(),
    fetchCDOTWeatherStations(),
  ]);

  // Determine applicable routes
  const routes = determineApplicableRoutes(startLat, startLng, endLat, endLng, resortSlug);
  const primaryRoute = routes[0];

  if (!primaryRoute) {
    return {
      routeStatus: 'clear' as const,
      chainLaw: false,
      incidents: [],
      cameras: [],
      alternatives: [],
      dataSource: 'fallback',
    };
  }

  const passes = getPassesForRoute(primaryRoute);
  const routeHighways = primaryRoute.highways;

  // Determine conditions
  const routeStatus = determineRoadStatus(alerts, weatherStations, routeHighways);
  const chainLaw = checkChainLaw(alerts, routeHighways);
  const incidents = getRouteIncidents(alerts, routeHighways);
  const cameras = getRouteCameras(passes);
  const alternatives = getAlternativeRoutes(primaryRoute, routeStatus);

  return {
    routeStatus,
    chainLaw,
    incidents,
    cameras,
    alternatives,
    dataSource: alerts.length > 0 || weatherStations.length > 0 ? 'cdot' : 'fallback',
    route: primaryRoute,
    passes,
  };
}
