/**
 * SNOTEL (Snow Telemetry) Integration
 * Data source: NRCS (Natural Resources Conservation Service)
 * Free government API - no key required
 */

export interface SnotelStation {
  triplet: string; // Station ID in format "XXX:CO:SNTL"
  name: string;
  elevation: number;
}

export interface SnotelData {
  stationName: string;
  stationTriplet: string;
  snowDepth: number | null; // inches
  snowWaterEquivalent: number | null; // inches
  changeIn24h: number | null;
  changeIn48h: number | null;
  changeIn7d: number | null;
  lastUpdated: string;
}

// SNOTEL stations mapped to nearby ski resorts
// Triplet format: stationNumber:state:network (e.g., "531:CO:SNTL")
export const resortSnotelStations: Record<string, SnotelStation[]> = {
  'arapahoe-basin': [
    { triplet: '970:CO:SNTL', name: 'Grizzly Peak', elevation: 11100 },
    { triplet: '485:CO:SNTL', name: 'Fremont Pass', elevation: 11400 },
  ],
  'aspen-snowmass': [
    { triplet: '542:CO:SNTL', name: 'Independence Pass', elevation: 10600 },
    { triplet: '737:CO:SNTL', name: 'Schofield Pass', elevation: 10700 },
  ],
  'beaver-creek': [
    { triplet: '842:CO:SNTL', name: 'Vail Mountain', elevation: 10300 },
  ],
  'breckenridge': [
    { triplet: '485:CO:SNTL', name: 'Fremont Pass', elevation: 11400 },
    { triplet: '505:CO:SNTL', name: 'Hoosier Pass', elevation: 11400 },
  ],
  'copper-mountain': [
    { triplet: '485:CO:SNTL', name: 'Fremont Pass', elevation: 11400 },
  ],
  'crested-butte': [
    { triplet: '737:CO:SNTL', name: 'Schofield Pass', elevation: 10700 },
    { triplet: '657:CO:SNTL', name: 'Park Cone', elevation: 9600 },
  ],
  'eldora': [
    { triplet: '663:CO:SNTL', name: 'Niwot', elevation: 11300 },
    { triplet: '838:CO:SNTL', name: 'University Camp', elevation: 10300 },
  ],
  'keystone': [
    { triplet: '485:CO:SNTL', name: 'Fremont Pass', elevation: 11400 },
    { triplet: '970:CO:SNTL', name: 'Grizzly Peak', elevation: 11100 },
  ],
  'loveland': [
    { triplet: '970:CO:SNTL', name: 'Grizzly Peak', elevation: 11100 },
    { triplet: '505:CO:SNTL', name: 'Hoosier Pass', elevation: 11400 },
  ],
  'monarch-mountain': [
    { triplet: '531:CO:SNTL', name: 'Monarch Pass', elevation: 11400 },
  ],
  'purgatory': [
    { triplet: '381:CO:SNTL', name: 'Cascade #2', elevation: 8880 },
    { triplet: '586:CO:SNTL', name: 'Lizard Head Pass', elevation: 10200 },
  ],
  'ski-cooper': [
    { triplet: '415:CO:SNTL', name: 'Climax', elevation: 11300 },
    { triplet: '485:CO:SNTL', name: 'Fremont Pass', elevation: 11400 },
  ],
  'steamboat': [
    { triplet: '709:CO:SNTL', name: 'Rabbit Ears', elevation: 9400 },
    { triplet: '588:CO:SNTL', name: 'Lynx Pass', elevation: 9000 },
  ],
  'telluride': [
    { triplet: '586:CO:SNTL', name: 'Lizard Head Pass', elevation: 10200 },
    { triplet: '797:CO:SNTL', name: 'Scotch Creek', elevation: 10200 },
  ],
  'vail': [
    { triplet: '842:CO:SNTL', name: 'Vail Mountain', elevation: 10300 },
  ],
  'winter-park': [
    { triplet: '335:CO:SNTL', name: 'Berthoud Summit', elevation: 11300 },
    { triplet: '438:CO:SNTL', name: 'Deadman Hill', elevation: 10220 },
  ],
  'wolf-creek': [
    { triplet: '874:CO:SNTL', name: 'Wolf Creek Summit', elevation: 10300 },
  ],
};

/**
 * Fetches SNOTEL data for a specific station using NRCS Report Generator
 */
async function fetchStationData(triplet: string): Promise<SnotelData | null> {
  try {
    // Get data for the last 7 days
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const formatDate = (d: Date) => d.toISOString().split('T')[0];

    // NRCS Report Generator URL for snow data
    // Elements: SNWD (snow depth), WTEQ (snow water equivalent)
    const url = `https://wcc.sc.egov.usda.gov/reportGenerator/view_csv/customSingleStationReport/daily/${triplet}|id=%22%22|name/-7,0/SNWD::value,WTEQ::value?fitToScreen=false`;

    const response = await fetch(url, {
      headers: {
        'Accept': 'text/csv',
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      console.error(`SNOTEL fetch failed for ${triplet}: ${response.status}`);
      return null;
    }

    const csvText = await response.text();
    const data = parseSnotelCsv(csvText, triplet);
    return data;
  } catch (error) {
    console.error(`SNOTEL error for ${triplet}:`, error);
    return null;
  }
}

/**
 * Parses SNOTEL CSV response
 */
function parseSnotelCsv(csv: string, triplet: string): SnotelData | null {
  const lines = csv.split('\n').filter(line => !line.startsWith('#') && line.trim());

  if (lines.length < 2) {
    return null;
  }

  // Parse data rows (skip header)
  const dataRows: { date: string; snowDepth: number | null; swe: number | null }[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',');
    if (cols.length >= 3) {
      dataRows.push({
        date: cols[0],
        snowDepth: cols[1] && cols[1] !== '' ? parseFloat(cols[1]) : null,
        swe: cols[2] && cols[2] !== '' ? parseFloat(cols[2]) : null,
      });
    }
  }

  if (dataRows.length === 0) {
    return null;
  }

  // Get the most recent valid reading
  const latest = dataRows[dataRows.length - 1];
  const currentDepth = latest.snowDepth;

  // Calculate changes
  let changeIn24h: number | null = null;
  let changeIn48h: number | null = null;
  let changeIn7d: number | null = null;

  if (currentDepth !== null) {
    // 24h change (compare to yesterday)
    if (dataRows.length >= 2) {
      const yesterday = dataRows[dataRows.length - 2].snowDepth;
      if (yesterday !== null) {
        changeIn24h = Math.max(0, currentDepth - yesterday);
      }
    }

    // 48h change
    if (dataRows.length >= 3) {
      const twoDaysAgo = dataRows[dataRows.length - 3].snowDepth;
      if (twoDaysAgo !== null) {
        changeIn48h = Math.max(0, currentDepth - twoDaysAgo);
      }
    }

    // 7d change
    if (dataRows.length >= 7) {
      const sevenDaysAgo = dataRows[0].snowDepth;
      if (sevenDaysAgo !== null) {
        changeIn7d = Math.max(0, currentDepth - sevenDaysAgo);
      }
    }
  }

  // Extract station name from triplet
  const stationNumber = triplet.split(':')[0];
  const stationInfo = Object.values(resortSnotelStations)
    .flat()
    .find(s => s.triplet === triplet);

  return {
    stationName: stationInfo?.name || `Station ${stationNumber}`,
    stationTriplet: triplet,
    snowDepth: currentDepth,
    snowWaterEquivalent: latest.swe,
    changeIn24h,
    changeIn48h,
    changeIn7d,
    lastUpdated: latest.date || new Date().toISOString(),
  };
}

/**
 * Fetches snow conditions for a resort using nearby SNOTEL stations
 */
export async function getSnotelDataForResort(resortSlug: string): Promise<{
  snowfall24h: number;
  snowfall48h: number;
  snowfall7d: number;
  baseDepth: number;
  stationName: string;
  lastUpdated: string;
  dataSource: 'snotel';
} | null> {
  const stations = resortSnotelStations[resortSlug];

  if (!stations || stations.length === 0) {
    console.warn(`No SNOTEL stations configured for resort: ${resortSlug}`);
    return null;
  }

  // Try each station until we get valid data
  for (const station of stations) {
    const data = await fetchStationData(station.triplet);

    if (data && data.snowDepth !== null) {
      return {
        snowfall24h: data.changeIn24h ?? 0,
        snowfall48h: data.changeIn48h ?? 0,
        snowfall7d: data.changeIn7d ?? 0,
        baseDepth: Math.round(data.snowDepth),
        stationName: data.stationName,
        lastUpdated: data.lastUpdated,
        dataSource: 'snotel',
      };
    }
  }

  return null;
}

/**
 * Gets all available SNOTEL stations for Colorado
 */
export function getAllStationsForResort(resortSlug: string): SnotelStation[] {
  return resortSnotelStations[resortSlug] || [];
}
