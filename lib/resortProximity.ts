import { Resort } from '@/types';

export interface ResortWithDistance {
  resort: Resort;
  distanceMiles: number;
  estimatedDriveMinutes: number;
  isClosest: boolean;
}

// Quick lookup table for common Colorado ski towns
// Coordinates for fast proximity calculation without geocoding
const SKI_TOWN_COORDINATES: Record<string, { lat: number; lng: number }> = {
  // Summit County
  'frisco': { lat: 39.5744, lng: -106.0975 },
  'dillon': { lat: 39.6303, lng: -106.0437 },
  'silverthorne': { lat: 39.6336, lng: -106.0742 },
  'breckenridge': { lat: 39.4817, lng: -106.0384 },
  'keystone': { lat: 39.6069, lng: -105.9497 },

  // Eagle County
  'vail': { lat: 39.6403, lng: -106.3742 },
  'avon': { lat: 39.6314, lng: -106.5225 },
  'beaver creek': { lat: 39.6042, lng: -106.5165 },
  'edwards': { lat: 39.6450, lng: -106.5942 },
  'eagle': { lat: 39.6553, lng: -106.8281 },

  // Grand County
  'winter park': { lat: 39.8916, lng: -105.7631 },
  'fraser': { lat: 39.9447, lng: -105.8172 },
  'granby': { lat: 40.0861, lng: -105.9392 },
  'grand lake': { lat: 40.2522, lng: -105.8231 },

  // Routt County
  'steamboat springs': { lat: 40.4850, lng: -106.8317 },
  'steamboat': { lat: 40.4850, lng: -106.8317 },

  // Pitkin County
  'aspen': { lat: 39.1911, lng: -106.8175 },
  'snowmass village': { lat: 39.2131, lng: -106.9378 },
  'snowmass': { lat: 39.2131, lng: -106.9378 },

  // Gunnison County
  'crested butte': { lat: 38.8697, lng: -106.9878 },
  'mt crested butte': { lat: 38.8986, lng: -106.9650 },
  'gunnison': { lat: 38.5458, lng: -106.9253 },

  // San Miguel County
  'telluride': { lat: 37.9375, lng: -107.8123 },
  'mountain village': { lat: 37.9331, lng: -107.8567 },

  // La Plata County
  'durango': { lat: 37.2753, lng: -107.8801 },

  // Archuleta County
  'pagosa springs': { lat: 37.2694, lng: -107.0097 },

  // Chaffee County
  'salida': { lat: 38.5347, lng: -105.9989 },
  'buena vista': { lat: 38.8422, lng: -106.1314 },

  // Lake County
  'leadville': { lat: 39.2508, lng: -106.2925 },

  // Clear Creek County
  'georgetown': { lat: 39.7061, lng: -105.6975 },
  'silver plume': { lat: 39.6933, lng: -105.7281 },
  'idaho springs': { lat: 39.7425, lng: -105.5136 },

  // Boulder County
  'nederland': { lat: 39.9614, lng: -105.5108 },
  'boulder': { lat: 40.0150, lng: -105.2705 },
};

/**
 * Calculate distance between two points using Haversine formula
 * @returns Distance in miles
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Estimate drive time based on distance
 * Uses ~35 mph average for mountain terrain (windy roads, elevation changes)
 * @returns Estimated drive time in minutes
 */
export function estimateDriveTime(distanceMiles: number): number {
  const avgSpeedMph = 35;
  return Math.round((distanceMiles / avgSpeedMph) * 60);
}

/**
 * Try to find coordinates for a known ski town from address string
 * Uses simple string matching for common town names
 */
export function findTownByAddress(address: string): { lat: number; lng: number } | null {
  const lowerAddress = address.toLowerCase();

  // Check each known town
  for (const [townName, coords] of Object.entries(SKI_TOWN_COORDINATES)) {
    if (lowerAddress.includes(townName)) {
      return coords;
    }
  }

  return null;
}

/**
 * Get display name for a town from an address
 */
export function getTownDisplayName(address: string): string | null {
  const lowerAddress = address.toLowerCase();

  // Special cases for display names
  const displayNames: Record<string, string> = {
    'steamboat springs': 'Steamboat Springs',
    'steamboat': 'Steamboat Springs',
    'winter park': 'Winter Park',
    'crested butte': 'Crested Butte',
    'mt crested butte': 'Mt. Crested Butte',
    'beaver creek': 'Beaver Creek',
    'pagosa springs': 'Pagosa Springs',
    'grand lake': 'Grand Lake',
    'silver plume': 'Silver Plume',
    'idaho springs': 'Idaho Springs',
    'snowmass village': 'Snowmass Village',
    'mountain village': 'Mountain Village',
    'buena vista': 'Buena Vista',
  };

  for (const [townName, displayName] of Object.entries(displayNames)) {
    if (lowerAddress.includes(townName)) {
      return displayName;
    }
  }

  // Check regular towns
  for (const townName of Object.keys(SKI_TOWN_COORDINATES)) {
    if (lowerAddress.includes(townName)) {
      // Capitalize first letter of each word
      return townName.split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
  }

  return null;
}

/**
 * Get resorts sorted by distance from a location
 */
export function getResortsNearLocation(
  location: { lat: number; lng: number },
  resorts: Resort[]
): ResortWithDistance[] {
  const resortsWithDistance = resorts.map(resort => {
    const distanceMiles = haversineDistance(
      location.lat,
      location.lng,
      resort.location.lat,
      resort.location.lng
    );

    return {
      resort,
      distanceMiles,
      estimatedDriveMinutes: estimateDriveTime(distanceMiles),
      isClosest: false, // Will be set after sorting
    };
  });

  // Sort by distance
  resortsWithDistance.sort((a, b) => a.distanceMiles - b.distanceMiles);

  // Mark the closest resort
  if (resortsWithDistance.length > 0) {
    resortsWithDistance[0].isClosest = true;
  }

  return resortsWithDistance;
}

/**
 * Format drive time for display
 * @returns Formatted string like "12 min" or "1 hr 15 min"
 */
export function formatDriveTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainingMinutes} min`;
}
