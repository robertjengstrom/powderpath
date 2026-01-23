// Colorado ski route definitions with highway segments and key passes

export interface MountainPass {
  name: string;
  elevation: number;
  location: { lat: number; lng: number };
  highways: string[];
  cameraIds: string[];
}

export interface RouteSegment {
  highway: string;
  direction: string;
  startMile: number;
  endMile: number;
  description: string;
}

export interface SkiRoute {
  name: string;
  description: string;
  highways: string[];
  segments: RouteSegment[];
  passes: string[];
  estimatedDuration: number; // minutes from Colorado Springs
}

// Key mountain passes with camera locations
export const mountainPasses: Record<string, MountainPass> = {
  'monarch': {
    name: 'Monarch Pass',
    elevation: 11312,
    location: { lat: 38.4997, lng: -106.3256 },
    highways: ['US-50'],
    cameraIds: [
      'CTMCCO-at137_monarch_west',
      'CTMCCO-at138_monarch_east',
    ],
  },
  'hoosier': {
    name: 'Hoosier Pass',
    elevation: 11542,
    location: { lat: 39.3617, lng: -106.0608 },
    highways: ['CO-9'],
    cameraIds: [
      'CTMCCO-at092_hoosier_north',
      'CTMCCO-at091_hoosier_south',
    ],
  },
  'eisenhower': {
    name: 'Eisenhower Tunnel',
    elevation: 11158,
    location: { lat: 39.6783, lng: -105.9133 },
    highways: ['I-70'],
    cameraIds: [
      'CTMCCO-at093_EJMT-EB',
      'CTMCCO-at094_EJMT-WB',
    ],
  },
  'vail': {
    name: 'Vail Pass',
    elevation: 10662,
    location: { lat: 39.5314, lng: -106.2147 },
    highways: ['I-70'],
    cameraIds: [
      'CTMCCO-at163_VailPass',
      'CTMCCO-at164_VailPass_WB',
    ],
  },
  'berthoud': {
    name: 'Berthoud Pass',
    elevation: 11307,
    location: { lat: 39.7981, lng: -105.7775 },
    highways: ['US-40'],
    cameraIds: [
      'CTMCCO-at130_berthoud_east',
      'CTMCCO-at131_berthoud_west',
    ],
  },
  'loveland': {
    name: 'Loveland Pass',
    elevation: 11990,
    location: { lat: 39.6636, lng: -105.8786 },
    highways: ['US-6'],
    cameraIds: [
      'CTMCCO-at089_loveland_east',
      'CTMCCO-at090_loveland_west',
    ],
  },
  'fremont': {
    name: 'Fremont Pass',
    elevation: 11318,
    location: { lat: 39.3808, lng: -106.2022 },
    highways: ['CO-91'],
    cameraIds: [
      'CTMCCO-at095_fremont',
    ],
  },
  'wilkerson': {
    name: 'Wilkerson Pass',
    elevation: 9507,
    location: { lat: 38.9194, lng: -105.4856 },
    highways: ['US-24'],
    cameraIds: [],
  },
  'wolf_creek': {
    name: 'Wolf Creek Pass',
    elevation: 10857,
    location: { lat: 37.4867, lng: -106.8031 },
    highways: ['US-160'],
    cameraIds: [
      'CTMCCO-at145_wolfcreek_east',
      'CTMCCO-at146_wolfcreek_west',
    ],
  },
};

// Predefined routes from Colorado Springs to ski areas
export const skiRoutes: Record<string, SkiRoute> = {
  'monarch': {
    name: 'Colorado Springs to Monarch Mountain',
    description: 'Via US-24 West, US-285 South, US-50 West over Monarch Pass',
    highways: ['US-24', 'US-285', 'US-50'],
    segments: [
      { highway: 'US-24', direction: 'W', startMile: 299, endMile: 211, description: 'Colorado Springs to Johnson Village' },
      { highway: 'US-285', direction: 'S', startMile: 211, endMile: 129, description: 'Johnson Village to Poncha Springs' },
      { highway: 'US-50', direction: 'W', startMile: 220, endMile: 199, description: 'Poncha Springs to Monarch' },
    ],
    passes: ['monarch'],
    estimatedDuration: 150,
  },
  'frisco': {
    name: 'Colorado Springs to Frisco/Summit County',
    description: 'Via US-24 West, CO-9 North over Hoosier Pass',
    highways: ['US-24', 'CO-9'],
    segments: [
      { highway: 'US-24', direction: 'W', startMile: 299, endMile: 211, description: 'Colorado Springs to Hartsel' },
      { highway: 'CO-9', direction: 'N', startMile: 56, endMile: 100, description: 'Hartsel to Frisco via Hoosier Pass' },
    ],
    passes: ['hoosier'],
    estimatedDuration: 165,
  },
  'i70-corridor': {
    name: 'Denver to I-70 Ski Resorts',
    description: 'Via I-70 West through Eisenhower Tunnel',
    highways: ['I-70'],
    segments: [
      { highway: 'I-70', direction: 'W', startMile: 260, endMile: 176, description: 'Denver to Vail' },
    ],
    passes: ['eisenhower', 'vail'],
    estimatedDuration: 120,
  },
  'winter-park': {
    name: 'Denver to Winter Park',
    description: 'Via I-70 and US-40 over Berthoud Pass',
    highways: ['I-70', 'US-40'],
    segments: [
      { highway: 'I-70', direction: 'W', startMile: 260, endMile: 232, description: 'Denver to Empire Junction' },
      { highway: 'US-40', direction: 'W', startMile: 232, endMile: 215, description: 'Empire to Winter Park via Berthoud Pass' },
    ],
    passes: ['berthoud'],
    estimatedDuration: 90,
  },
  'leadville': {
    name: 'Denver to Ski Cooper/Leadville',
    description: 'Via I-70 and CO-91 over Fremont Pass',
    highways: ['I-70', 'CO-91'],
    segments: [
      { highway: 'I-70', direction: 'W', startMile: 260, endMile: 195, description: 'Denver to Copper Mountain' },
      { highway: 'CO-91', direction: 'S', startMile: 0, endMile: 22, description: 'Copper to Leadville via Fremont Pass' },
    ],
    passes: ['fremont'],
    estimatedDuration: 120,
  },
  'wolf-creek': {
    name: 'Colorado Springs to Wolf Creek',
    description: 'Via I-25 South, US-160 West over Wolf Creek Pass',
    highways: ['I-25', 'US-160'],
    segments: [
      { highway: 'I-25', direction: 'S', startMile: 140, endMile: 0, description: 'Colorado Springs to Walsenburg' },
      { highway: 'US-160', direction: 'W', startMile: 305, endMile: 164, description: 'Walsenburg to Wolf Creek via Wolf Creek Pass' },
    ],
    passes: ['wolf_creek'],
    estimatedDuration: 240,
  },
};

// Map resorts to their primary routes
export const resortRoutes: Record<string, string[]> = {
  'monarch-mountain': ['monarch'],
  'ski-cooper': ['leadville', 'monarch'],
  'breckenridge': ['frisco', 'i70-corridor'],
  'keystone': ['frisco', 'i70-corridor'],
  'copper-mountain': ['frisco', 'i70-corridor'],
  'arapahoe-basin': ['frisco', 'i70-corridor'],
  'loveland': ['i70-corridor'],
  'vail': ['i70-corridor'],
  'beaver-creek': ['i70-corridor'],
  'winter-park': ['winter-park', 'i70-corridor'],
  'eldora': ['i70-corridor'],
  'steamboat': ['i70-corridor'],
  'wolf-creek': ['wolf-creek'],
  'telluride': ['wolf-creek'],
  'purgatory': ['wolf-creek'],
  'crested-butte': ['monarch'],
  'aspen-snowmass': ['i70-corridor'],
};

// Determine which routes apply based on start/end coordinates
export function determineApplicableRoutes(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  resortSlug?: string
): SkiRoute[] {
  // If we have a resort, use known routes
  if (resortSlug && resortRoutes[resortSlug]) {
    return resortRoutes[resortSlug]
      .map(routeId => skiRoutes[routeId])
      .filter(Boolean);
  }

  // Otherwise, determine based on geography
  const routes: SkiRoute[] = [];

  // Colorado Springs area (lat ~38.8, lng ~-104.8)
  const isFromColoradoSprings = startLat > 38.5 && startLat < 39.2 && startLng > -105.2 && startLng < -104.5;

  // Denver area (lat ~39.7, lng ~-105.0)
  const isFromDenver = startLat > 39.4 && startLat < 40.0 && startLng > -105.3 && startLng < -104.7;

  // Summit County destinations
  const isSummitCounty = endLat > 39.3 && endLat < 39.8 && endLng > -106.3 && endLng < -105.8;

  // Salida/Monarch area
  const isMonarchArea = endLat > 38.3 && endLat < 38.7 && endLng > -106.5 && endLng < -106.0;

  if (isFromColoradoSprings) {
    if (isSummitCounty) {
      routes.push(skiRoutes['frisco']);
    }
    if (isMonarchArea) {
      routes.push(skiRoutes['monarch']);
    }
  }

  if (isFromDenver) {
    if (isSummitCounty) {
      routes.push(skiRoutes['i70-corridor']);
    }
  }

  return routes;
}

// Get relevant passes for a route
export function getPassesForRoute(route: SkiRoute): MountainPass[] {
  return route.passes
    .map(passId => mountainPasses[passId])
    .filter(Boolean);
}

// Get camera URLs for passes
export function getCameraUrlsForPasses(passes: MountainPass[]): { name: string; url: string; location: string }[] {
  const cameras: { name: string; url: string; location: string }[] = [];

  for (const pass of passes) {
    for (const cameraId of pass.cameraIds) {
      cameras.push({
        name: `${pass.name}`,
        url: `https://i.cotrip.org/dimages/camera?imageURL=remote/${cameraId}.jpg`,
        location: `${pass.highways.join('/')} at ${pass.elevation.toLocaleString()}' elevation`,
      });
    }
  }

  return cameras;
}
