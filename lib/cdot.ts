// CDOT COtrip API integration
//
// Full API access requires registration at: https://manage-api.cotrip.org/
// Set CDOT_API_KEY in .env.local for cameras, road conditions, and incidents
//
// Fallback: ArcGIS Feature Services at maps.codot.gov (limited public access)

import {
  Incident,
  TrafficCamera,
  AlternativeRoute,
  RouteOption,
  RouteComparison,
  RoutePassInfo,
  RouteSegmentCondition,
  RoadCondition,
} from '@/types';
import {
  MountainPass,
  SkiRoute,
  determineApplicableRoutes,
  getPassesForRoute,
  getCameraUrlsForPasses,
  mountainPasses,
  skiRoutes,
  getRoutesForTrip,
} from './routes';

const CDOT_ARCGIS_BASE = 'https://maps.codot.gov/server/rest/services/Hosted';
const CDOT_API_BASE = 'https://data.cotrip.org/api/v1';

// Get API key from environment (optional - falls back to public endpoints)
const CDOT_API_KEY = process.env.CDOT_API_KEY;

// Check if we have a valid API key configured
export function hasValidApiKey(): boolean {
  return !!CDOT_API_KEY && CDOT_API_KEY !== 'your_api_key_here';
}

// Build headers for CDOT API requests
function getCDOTHeaders(): HeadersInit {
  return {
    'User-Agent': 'PowderPath/1.0',
    'Accept': 'application/json',
  };
}

// Build URL with API key as query parameter (CDOT API uses query param auth)
function buildCDOTUrl(endpoint: string): string {
  const url = `${CDOT_API_BASE}/${endpoint}`;
  if (hasValidApiKey()) {
    return `${url}?apiKey=${CDOT_API_KEY}`;
  }
  return url;
}

// Helper to fetch with timeout
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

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

// Types for CDOT Incidents API response
interface CDOTIncident {
  id: string;
  type: string;
  category: string;
  status: string;
  severity: string;
  startTime: string;
  lastUpdated: string;
  isOversizedLoadsProhibited: boolean;
  routeName: string;
  direction?: string;
  startMarker: number;
  endMarker: number;
  travelerInformationMessage: string;
  jurisdictions?: string[];
  region?: string;
  responseLevel?: string;
}

// Fetch incidents from CDOT API (with API key) or fallback to ArcGIS
export async function fetchCDOTAlerts(): Promise<CDOTAlert[]> {
  try {
    // Try the authenticated API first if we have a key
    if (hasValidApiKey()) {
      try {
        const response = await fetchWithTimeout(
          buildCDOTUrl('incidents'),
          {
            headers: getCDOTHeaders(),
          },
          8000
        );

        if (response.ok) {
          const data = await response.json();
          console.log('[CDOT] Incidents API response:', {
            type: data.type,
            featuresCount: data.features?.length || 0,
            isGeoJSON: data.type === 'FeatureCollection',
          });

          // The CDOT API returns GeoJSON FeatureCollection format
          // Extract properties from each feature
          let incidents: CDOTIncident[] = [];
          if (data.type === 'FeatureCollection' && Array.isArray(data.features)) {
            incidents = data.features.map((f: { properties: CDOTIncident }) => f.properties);
          } else if (Array.isArray(data)) {
            incidents = data;
          }

          // Map API response to our CDOTAlert format
          return incidents.map(inc => {
            // Build description from available fields
            const description = inc.travelerInformationMessage || inc.type || inc.category || 'Road Alert';
            const title = inc.type || inc.category || 'Road Alert';

            // Determine if this is a closure
            const isChainLaw = inc.type?.toLowerCase().includes('chain') ||
                              inc.category?.toLowerCase().includes('chain') ||
                              inc.type?.toLowerCase().includes('traction');
            const isClosure = inc.type?.toLowerCase().includes('closure') ||
                             inc.category?.toLowerCase().includes('closure');

            return {
              alertid: inc.id,
              type: inc.category || inc.type,
              typeid: inc.type,
              title: title,
              headline: description,
              description: description,
              locationdescription: `${inc.routeName} MP ${inc.startMarker} - ${inc.endMarker} ${inc.direction || ''}`.trim(),
              impact: inc.status,
              roadname: inc.routeName,
              direction: inc.direction || '',
              startlatitude: 0, // Not in properties, would need geometry
              startlongitude: 0,
              endlocationlatitude: 0,
              endlocationlongitude: 0,
              startmilemarker: String(inc.startMarker),
              endmilemarker: String(inc.endMarker),
              lastupdateddate: inc.lastUpdated ? new Date(inc.lastUpdated).getTime() : Date.now(),
              roadwayclosure: isClosure ? 'Yes' : 'No',
            };
          });
        }
      } catch (apiError) {
        console.warn('CDOT Incidents API fetch failed, falling back to ArcGIS:', apiError);
      }
    }

    // Fallback to public ArcGIS endpoint
    const response = await fetchWithTimeout(
      `${CDOT_ARCGIS_BASE}/CoTrip_Alerts_Points_(Live)_Public_View/FeatureServer/0/query?` +
      new URLSearchParams({
        where: '1=1',
        outFields: '*',
        f: 'json',
        resultRecordCount: '100',
      }),
      {
        headers: getCDOTHeaders(),
      },
      8000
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
    // Try the authenticated API first if we have a key
    if (hasValidApiKey()) {
      try {
        const response = await fetchWithTimeout(
          buildCDOTUrl('weatherStations'),
          {
            headers: getCDOTHeaders(),
          },
          8000
        );

        if (response.ok) {
          const data = await response.json();
          return data.features?.map((f: { properties: CDOTWeatherStation }) => f.properties) || [];
        }
      } catch (apiError) {
        console.warn('CDOT Weather API fetch failed, falling back to ArcGIS:', apiError);
      }
    }

    // Fallback to public ArcGIS endpoint
    const response = await fetchWithTimeout(
      `${CDOT_ARCGIS_BASE}/CoTrip_Weather_Stations_(Live)_Public_View/FeatureServer/0/query?` +
      new URLSearchParams({
        where: '1=1',
        outFields: '*',
        f: 'json',
        resultRecordCount: '500',
      }),
      {
        headers: getCDOTHeaders(),
      },
      8000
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

// Types for camera API response
interface CDOTCamera {
  cameraId: string;
  cameraName: string;
  roadway: string;
  mileMarker: number;
  direction: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  videoUrl?: string;
  lastUpdated: string;
}

// Types for road condition API response (actual CDOT API structure)
interface CDOTCurrentCondition {
  id: number;
  conditionId: number;
  conditionDescription: string;
  startTime: number;
  endTime: number;
  updateTime: number;
  sourceType: string;
  additionalData?: string | null;
}

interface CDOTRoadConditionFeature {
  id: string;
  name: string;
  nameId: string;
  routeName: string;
  primaryMP: number;
  secondaryMP: number;
  primaryLatitude: number;
  primaryLongitude: number;
  secondaryLatitude: number;
  secondaryLongitude: number;
  currentConditions: CDOTCurrentCondition[];
}

// Fetch cameras from CDOT API
// Note: The CDOT API doesn't have a public cameras endpoint.
// Cameras are available via the COtrip website but not the data API.
// This function returns pass-based cameras as fallback.
export async function fetchCDOTCameras(
  routeHighways?: string[],
  boundingBox?: { minLat: number; maxLat: number; minLng: number; maxLng: number }
): Promise<TrafficCamera[]> {
  // The CDOT data API doesn't expose a cameras endpoint
  // Return empty array - pass-based cameras are used as fallback
  console.log('[CDOT] Camera API not available - using pass-based camera fallback');
  return [];
}

// Parse condition description (e.g., "4 - wet", "6 - snow") to get condition type
function parseConditionDescription(desc: string): RoadCondition['condition'] {
  const descLower = desc.toLowerCase();

  if (descLower.includes('closed')) return 'closed';
  if (descLower.includes('chain')) return 'chains-required';
  if (descLower.includes('snow') || descLower.includes('packed')) return 'snow-packed';
  if (descLower.includes('icy') || descLower.includes('ice')) return 'icy';
  if (descLower.includes('wet')) return 'wet';
  if (descLower.includes('dry')) return 'dry';

  return 'dry';
}

// Get the most severe condition from a list
function getMostSevereCondition(conditions: CDOTCurrentCondition[]): {
  condition: RoadCondition['condition'];
  description: string;
  lastUpdated: string;
} {
  const severityOrder: RoadCondition['condition'][] = [
    'closed', 'chains-required', 'snow-packed', 'icy', 'wet', 'dry'
  ];

  let mostSevere: RoadCondition['condition'] = 'dry';
  let descriptions: string[] = [];
  let latestUpdate = 0;

  for (const cond of conditions) {
    const parsed = parseConditionDescription(cond.conditionDescription);
    const severityIndex = severityOrder.indexOf(parsed);
    const currentSeverityIndex = severityOrder.indexOf(mostSevere);

    if (severityIndex < currentSeverityIndex) {
      mostSevere = parsed;
    }

    // Extract just the condition text (after the "X - " prefix if present)
    const condText = cond.conditionDescription.replace(/^\d+\s*-\s*/, '').trim();
    if (condText && !descriptions.includes(condText)) {
      descriptions.push(condText);
    }

    if (cond.updateTime > latestUpdate) {
      latestUpdate = cond.updateTime;
    }
  }

  return {
    condition: mostSevere,
    description: descriptions.join(', ') || 'Unknown condition',
    lastUpdated: latestUpdate ? new Date(latestUpdate).toISOString() : new Date().toISOString(),
  };
}

// Fetch road conditions from CDOT API
export async function fetchCDOTRoadConditions(
  routeHighways?: string[]
): Promise<RoadCondition[]> {
  if (!hasValidApiKey()) {
    console.warn('CDOT API key not configured. Road conditions require API access.');
    return [];
  }

  try {
    const response = await fetchWithTimeout(
      buildCDOTUrl('roadConditions'),
      {
        headers: getCDOTHeaders(),
      },
      10000
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('CDOT Road Conditions API error:', response.status, errorText);
      return [];
    }

    const data = await response.json();
    console.log('[CDOT] Road conditions raw response:', {
      type: data.type,
      featuresCount: data.features?.length || 0,
      isGeoJSON: data.type === 'FeatureCollection',
    });

    // The CDOT API returns GeoJSON FeatureCollection format
    // Extract properties from each feature
    let conditions: CDOTRoadConditionFeature[] = [];
    if (data.type === 'FeatureCollection' && Array.isArray(data.features)) {
      conditions = data.features.map((f: { properties: CDOTRoadConditionFeature }) => f.properties);
    } else if (Array.isArray(data)) {
      conditions = data;
    }

    // Filter by route highways if specified
    if (routeHighways && routeHighways.length > 0) {
      conditions = conditions.filter(cond => {
        const routeName = cond.routeName?.toUpperCase() || '';
        return routeHighways.some(hwy => {
          const hwyUpper = hwy.toUpperCase();
          // Match formats like "I-70" to "I 70" or "I70", "CO-9" to "CO 9" or "SH 9"
          const normalized = hwyUpper.replace('-', ' ').replace('-', '');
          return routeName.includes(normalized) ||
                 routeName.includes(hwyUpper.replace('-', '')) ||
                 routeName.includes(hwyUpper.replace(/^CO-?/, 'SH '));
        });
      });
    }

    const totalCount = data.type === 'FeatureCollection' ? data.features?.length : (Array.isArray(data) ? data.length : 0);
    console.log('[CDOT] Filtered road conditions:', {
      totalCount,
      filteredCount: conditions.length,
      routeHighways,
    });

    return conditions.map(cond => {
      const { condition, description, lastUpdated } = getMostSevereCondition(cond.currentConditions || []);

      return {
        id: cond.id || cond.nameId || `rc-${cond.primaryMP}-${cond.secondaryMP}`,
        highway: cond.routeName,
        description: description,
        location: `MP ${cond.primaryMP.toFixed(1)} - ${cond.secondaryMP.toFixed(1)}`,
        startMile: cond.primaryMP,
        endMile: cond.secondaryMP,
        condition,
        lastUpdated,
      };
    });
  } catch (error) {
    console.error('CDOT Road Conditions fetch error:', error);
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
  const routeAlerts = alerts.filter(alert => {
    const roadname = (alert.roadname || '').toUpperCase().replace(/-/g, '');
    return routeHighways.some(hwy => {
      const hwyNormalized = hwy.toUpperCase().replace(/-/g, '');
      return roadname.includes(hwyNormalized) || roadname.startsWith(hwyNormalized);
    });
  });

  const hasClosures = routeAlerts.some(a => a.roadwayclosure === 'Yes');
  if (hasClosures) return 'hazardous';

  const hasAccidents = routeAlerts.some(a =>
    (a.type || '').toLowerCase().includes('accident') ||
    (a.type || '').toLowerCase().includes('crash')
  );
  if (hasAccidents) return 'hazardous';

  // Check weather station conditions
  const routeStations = weatherStations.filter(ws => {
    const roadname = (ws.ws_roadname || '').toUpperCase().replace(/-/g, '');
    return routeHighways.some(hwy => {
      const hwyNormalized = hwy.toUpperCase().replace(/-/g, '');
      return roadname.includes(hwyNormalized) || roadname.startsWith(hwyNormalized);
    });
  });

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
    const roadname = (alert.roadname || '').toUpperCase().replace(/-/g, '');
    const isOnRoute = routeHighways.some(hwy => {
      const hwyNormalized = hwy.toUpperCase().replace(/-/g, '');
      return roadname.includes(hwyNormalized) || roadname.startsWith(hwyNormalized);
    });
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
  const routeAlerts = alerts.filter(alert => {
    const roadname = (alert.roadname || '').toUpperCase().replace(/-/g, '');
    return routeHighways.some(hwy => {
      const hwyNormalized = hwy.toUpperCase().replace(/-/g, '');
      // Match base highway name (handles "I70E" matching "I70")
      return roadname.includes(hwyNormalized) || roadname.startsWith(hwyNormalized);
    });
  });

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
  // Debug logging
  console.log('[CDOT] getComprehensiveConditions called with:', {
    startLat,
    startLng,
    endLat,
    endLng,
    resortSlug,
    hasApiKey: !!CDOT_API_KEY,
  });

  // Fetch CDOT data
  const [alerts, weatherStations] = await Promise.all([
    fetchCDOTAlerts(),
    fetchCDOTWeatherStations(),
  ]);

  console.log('[CDOT] Fetched data:', {
    alertsCount: alerts.length,
    weatherStationsCount: weatherStations.length,
  });

  // Determine applicable routes
  const routes = determineApplicableRoutes(startLat, startLng, endLat, endLng, resortSlug);
  const primaryRoute = routes[0];

  console.log('[CDOT] Route determination:', {
    routesFound: routes.length,
    primaryRouteName: primaryRoute?.name || 'none',
    primaryRouteHighways: primaryRoute?.highways || [],
  });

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

  console.log('[CDOT] Processing route:', {
    passesCount: passes.length,
    passNames: passes.map(p => p.name),
    highways: routeHighways,
  });

  // Determine conditions
  const routeStatus = determineRoadStatus(alerts, weatherStations, routeHighways);
  const chainLaw = checkChainLaw(alerts, routeHighways);
  const incidents = getRouteIncidents(alerts, routeHighways);
  const cameras = getRouteCameras(passes);
  const alternatives = getAlternativeRoutes(primaryRoute, routeStatus);

  console.log('[CDOT] Final conditions:', {
    routeStatus,
    chainLaw,
    incidentsCount: incidents.length,
    camerasCount: cameras.length,
    alternativesCount: alternatives.length,
  });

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

// Types for internal use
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

interface CDOTWeatherStationInternal {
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

// Get conditions for a specific route
export function getConditionsForRoute(
  route: SkiRoute,
  alerts: CDOTAlert[],
  weatherStations: CDOTWeatherStationInternal[]
): {
  routeStatus: 'clear' | 'caution' | 'hazardous';
  chainLaw: boolean;
  incidents: Incident[];
  cameras: TrafficCamera[];
  segmentConditions: RouteSegmentCondition[];
  passInfo: RoutePassInfo[];
} {
  const passes = getPassesForRoute(route);
  const routeHighways = route.highways;

  const routeStatus = determineRoadStatus(alerts, weatherStations, routeHighways);
  const chainLaw = checkChainLaw(alerts, routeHighways);
  const incidents = getRouteIncidents(alerts, routeHighways);
  const cameras = getRouteCameras(passes);

  // Build segment conditions
  const segmentConditions: RouteSegmentCondition[] = route.segments.map(segment => {
    const segmentHighways = [segment.highway];
    const segmentAlerts = alerts.filter(alert =>
      segmentHighways.some(hwy =>
        (alert.roadname || '').toUpperCase().includes(hwy.replace('-', ''))
      )
    );
    const segmentStatus = determineRoadStatus(alerts, weatherStations, segmentHighways);
    const segmentChainLaw = checkChainLaw(alerts, segmentHighways);

    return {
      highway: segment.highway,
      description: segment.description,
      status: segmentStatus,
      chainLaw: segmentChainLaw,
      incidentCount: segmentAlerts.length,
    };
  });

  // Build pass info
  const passInfo: RoutePassInfo[] = passes.map(pass => {
    const passHighways = pass.highways;
    const passStatus = determineRoadStatus(alerts, weatherStations, passHighways);
    const passChainLaw = checkChainLaw(alerts, passHighways);

    return {
      name: pass.name,
      elevation: pass.elevation,
      status: passStatus,
      chainLaw: passChainLaw,
      cameraCount: pass.cameraIds.length,
    };
  });

  return {
    routeStatus,
    chainLaw,
    incidents,
    cameras,
    segmentConditions,
    passInfo,
  };
}

// Calculate route recommendation score (0-100)
export function calculateRouteScore(routeData: {
  routeStatus: 'clear' | 'caution' | 'hazardous';
  chainLaw: boolean;
  incidents: Incident[];
  duration: number;
  shortestDuration: number;
}): { score: number; reasons: string[] } {
  let score = 100;
  const reasons: string[] = [];

  // Road conditions: 40% weight
  if (routeData.routeStatus === 'hazardous') {
    score -= 40;
    reasons.push('Hazardous road conditions');
  } else if (routeData.routeStatus === 'caution') {
    score -= 15;
    reasons.push('Road conditions require caution');
  } else {
    reasons.push('Clear road conditions');
  }

  // Chain law: 20% weight
  if (routeData.chainLaw) {
    score -= 20;
    reasons.push('Chain law in effect');
  }

  // High severity incidents: 15% each (max 30%)
  const highSeverityIncidents = routeData.incidents.filter(i => i.severity === 'high');
  if (highSeverityIncidents.length > 0) {
    const penalty = Math.min(highSeverityIncidents.length * 15, 30);
    score -= penalty;
    reasons.push(`${highSeverityIncidents.length} high-severity incident${highSeverityIncidents.length > 1 ? 's' : ''}`);
  }

  // Duration: 10% weight (relative to shortest option)
  if (routeData.duration > routeData.shortestDuration) {
    const extraTime = routeData.duration - routeData.shortestDuration;
    const durationPenalty = Math.min(Math.round((extraTime / routeData.shortestDuration) * 10), 10);
    score -= durationPenalty;
    if (extraTime > 15) {
      reasons.push(`${extraTime} minutes longer than fastest route`);
    }
  } else {
    reasons.push('Fastest route option');
  }

  return { score: Math.max(0, score), reasons };
}

// Main function to get route comparison
export async function getRouteComparison(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  resortSlug?: string
): Promise<RouteComparison | null> {
  console.log('[CDOT] getRouteComparison called:', { startLat, startLng, endLat, endLng, resortSlug });

  if (!resortSlug) {
    return null;
  }

  // Get applicable routes
  const routes = getRoutesForTrip(startLat, startLng, resortSlug);

  if (routes.length < 2) {
    console.log('[CDOT] Only one route available, no comparison needed');
    return null;
  }

  // Fetch CDOT data
  const [alerts, weatherStations] = await Promise.all([
    fetchCDOTAlerts(),
    fetchCDOTWeatherStations(),
  ]);

  // Calculate conditions for each route
  const shortestDuration = Math.min(...routes.map(r => r.estimatedDuration));

  const routeOptions: RouteOption[] = routes.map((route, index) => {
    const conditions = getConditionsForRoute(route, alerts, weatherStations as CDOTWeatherStationInternal[]);
    const { score, reasons } = calculateRouteScore({
      routeStatus: conditions.routeStatus,
      chainLaw: conditions.chainLaw,
      incidents: conditions.incidents,
      duration: route.estimatedDuration,
      shortestDuration,
    });

    // Generate simple waypoints for map display
    const numPoints = 10;
    const waypoints: [number, number][] = [];
    for (let i = 0; i <= numPoints; i++) {
      const fraction = i / numPoints;
      waypoints.push([
        startLat + (endLat - startLat) * fraction,
        startLng + (endLng - startLng) * fraction,
      ]);
    }

    // Estimate distance from duration (rough: 40mph average for mountain driving)
    const estimatedDistance = Math.round((route.estimatedDuration / 60) * 40);

    return {
      id: Object.keys(skiRoutes).find(key => skiRoutes[key] === route) || `route-${index}`,
      name: route.name,
      description: route.description,
      isRecommended: false, // Will be set after scoring all routes
      recommendationReasons: reasons,
      distance: estimatedDistance,
      duration: route.estimatedDuration,
      routeStatus: conditions.routeStatus,
      chainLaw: conditions.chainLaw,
      incidents: conditions.incidents,
      trafficCameras: conditions.cameras,
      highways: route.highways,
      passes: conditions.passInfo,
      segments: conditions.segmentConditions,
      waypoints,
      _score: score, // Internal for sorting
    } as RouteOption & { _score: number };
  });

  // Sort by score (highest first) and mark the best as recommended
  routeOptions.sort((a, b) => (b as RouteOption & { _score: number })._score - (a as RouteOption & { _score: number })._score);

  if (routeOptions.length > 0) {
    routeOptions[0].isRecommended = true;
  }

  // Clean up internal score property
  const cleanedOptions = routeOptions.map(opt => {
    const { _score, ...rest } = opt as RouteOption & { _score?: number };
    return rest;
  });

  console.log('[CDOT] Route comparison complete:', {
    routeCount: cleanedOptions.length,
    recommendedRoute: cleanedOptions[0]?.name,
  });

  return {
    routes: cleanedOptions,
    selectedRouteId: cleanedOptions[0]?.id || null,
    comparisonGenerated: new Date().toISOString(),
  };
}
