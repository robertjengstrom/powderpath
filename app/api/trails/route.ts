import { NextRequest, NextResponse } from 'next/server';
import { getResortBySlug, hasTrailMapData, getTrailMapUrl } from '@/lib/resorts';
import { TrailMapData, SkiRun, SkiLift, TrailDifficulty } from '@/types';

// In-memory cache with 24-hour TTL
const cache = new Map<string, { data: TrailMapData; timestamp: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

function mapOsmDifficulty(osmDifficulty: string | undefined): TrailDifficulty {
  switch (osmDifficulty) {
    case 'novice':
      return 'novice';
    case 'easy':
      return 'easy';
    case 'intermediate':
      return 'intermediate';
    case 'advanced':
      return 'advanced';
    case 'expert':
      return 'expert';
    case 'freeride':
      return 'freeride';
    default:
      return 'unknown';
  }
}

function mapLiftType(aerialway: string | undefined): SkiLift['type'] {
  switch (aerialway) {
    case 'chair_lift':
      return 'chair_lift';
    case 'gondola':
      return 'gondola';
    case 'drag_lift':
    case 't-bar':
    case 'j-bar':
    case 'platter':
      return 'drag_lift';
    case 'cable_car':
      return 'cable_car';
    case 'magic_carpet':
      return 'magic_carpet';
    default:
      return 'other';
  }
}

function parseGeometry(element: OverpassElement): [number, number][] {
  if (element.type === 'way' && element.geometry) {
    return element.geometry.map((g: { lat: number; lon: number }) => [g.lat, g.lon]);
  }
  if (element.type === 'node' && element.lat !== undefined && element.lon !== undefined) {
    return [[element.lat, element.lon]];
  }
  return [];
}

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  geometry?: { lat: number; lon: number }[];
  tags?: {
    name?: string;
    ref?: string;
    'piste:difficulty'?: string;
    'piste:type'?: string;
    aerialway?: string;
  };
}

interface OverpassResponse {
  elements: OverpassElement[];
}

async function fetchFromOverpass(bbox: { north: number; south: number; east: number; west: number }): Promise<OverpassResponse> {
  const query = `
    [out:json][timeout:25];
    (
      way["piste:type"="downhill"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
      way["aerialway"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
    );
    out body;
    >;
    out skel qt;
    out geom;
  `;

  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!response.ok) {
    throw new Error(`Overpass API error: ${response.status}`);
  }

  return response.json();
}

function parseOverpassResponse(data: OverpassResponse): { runs: SkiRun[]; lifts: SkiLift[] } {
  const runs: SkiRun[] = [];
  const lifts: SkiLift[] = [];

  for (const element of data.elements) {
    if (element.type !== 'way' || !element.geometry) continue;

    const tags = element.tags || {};
    const geometry = parseGeometry(element);

    if (geometry.length < 2) continue;

    if (tags['piste:type'] === 'downhill') {
      runs.push({
        id: `run-${element.id}`,
        name: tags.name || tags.ref || 'Unnamed Run',
        difficulty: mapOsmDifficulty(tags['piste:difficulty']),
        geometry,
        ref: tags.ref,
      });
    } else if (tags.aerialway) {
      lifts.push({
        id: `lift-${element.id}`,
        name: tags.name || 'Unnamed Lift',
        type: mapLiftType(tags.aerialway),
        geometry,
      });
    }
  }

  return { runs, lifts };
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const resortSlug = searchParams.get('resort');

  if (!resortSlug) {
    return NextResponse.json(
      { error: 'Resort parameter is required' },
      { status: 400 }
    );
  }

  const resort = getResortBySlug(resortSlug);
  if (!resort) {
    return NextResponse.json(
      { error: 'Resort not found' },
      { status: 404 }
    );
  }

  // Check if resort has bounding box data
  if (!hasTrailMapData(resort)) {
    const fallbackResponse: TrailMapData = {
      runs: [],
      lifts: [],
      bounds: null,
      source: 'fallback',
      trailMapUrl: getTrailMapUrl(resort),
    };
    return NextResponse.json(fallbackResponse);
  }

  const bbox = resort.boundingBox!;
  const cacheKey = resortSlug;

  // Check cache
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return NextResponse.json(cached.data);
  }

  try {
    const overpassData = await fetchFromOverpass(bbox);
    const { runs, lifts } = parseOverpassResponse(overpassData);

    const trailMapData: TrailMapData = {
      runs,
      lifts,
      bounds: bbox,
      source: 'osm',
      trailMapUrl: getTrailMapUrl(resort),
    };

    // Update cache
    cache.set(cacheKey, { data: trailMapData, timestamp: Date.now() });

    return NextResponse.json(trailMapData);
  } catch (error) {
    console.error('Error fetching trail data:', error);

    // Return fallback on error
    const fallbackResponse: TrailMapData = {
      runs: [],
      lifts: [],
      bounds: bbox,
      source: 'fallback',
      trailMapUrl: getTrailMapUrl(resort),
    };
    return NextResponse.json(fallbackResponse);
  }
}
